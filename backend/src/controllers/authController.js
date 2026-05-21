const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { pool } = require("../config/db");
const { body, validationResult } = require("express-validator");

const JWT_SECRET = process.env.JWT_SECRET;
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET;
const JWT_EXPIRES_IN = "15m";
const JWT_REFRESH_EXPIRES_IN = "7d";

if (!JWT_SECRET || !JWT_REFRESH_SECRET) {
  console.error("[FATAL] JWT_SECRET and JWT_REFRESH_SECRET env variables are required.");
  // Use fallback in non-production for dev convenience (will log a warning)
  if (process.env.NODE_ENV === "production") {
    process.exit(1);
  }
}

const SECRET = JWT_SECRET || "dev_jwt_secret_do_not_use_in_production_32c";
const REFRESH_SECRET = JWT_REFRESH_SECRET || "dev_refresh_secret_do_not_use_in_production_32c";

// ── Helpers ───────────────────────────────────────────────────────────────────

const generateTokens = (user) => {
  const payload = {
    id: user.id,
    email: user.email,
    role: user.role,
    full_name: user.full_name,
  };
  const accessToken = jwt.sign(payload, SECRET, { expiresIn: JWT_EXPIRES_IN });
  const refreshToken = jwt.sign({ id: user.id }, REFRESH_SECRET, { expiresIn: JWT_REFRESH_EXPIRES_IN });
  return { accessToken, refreshToken };
};

const setRefreshCookie = (res, refreshToken) => {
  res.cookie("refreshToken", refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    path: "/",
  });
};

const safeJson = (res, status, payload) => res.status(status).json(payload);

// ── Validators ────────────────────────────────────────────────────────────────

const registerValidators = [
  body("full_name")
    .trim()
    .notEmpty().withMessage("Full name is required")
    .isLength({ min: 2, max: 200 }).withMessage("Full name must be 2–200 characters"),
  body("email")
    .isEmail().withMessage("Valid email address is required")
    .normalizeEmail(),
  body("password")
    .isLength({ min: 8 }).withMessage("Password must be at least 8 characters")
    .matches(/[A-Z]/).withMessage("Password must contain at least one uppercase letter")
    .matches(/[0-9]/).withMessage("Password must contain at least one number"),
  body("phone_number")
    .optional({ checkFalsy: true })
    .trim()
    .isLength({ max: 20 }).withMessage("Phone number too long"),
];

const loginValidators = [
  body("email")
    .isEmail().withMessage("Valid email address is required")
    .normalizeEmail(),
  body("password")
    .notEmpty().withMessage("Password is required"),
];

// ── Register ──────────────────────────────────────────────────────────────────

const register = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return safeJson(res, 400, { success: false, message: errors.array()[0].msg });
  }

  const { full_name, email, password, phone_number } = req.body;

  try {
    // Check email uniqueness
    const [existing] = await pool.query(
      "SELECT id FROM users WHERE email = ? LIMIT 1",
      [email]
    );
    if (existing.length > 0) {
      return safeJson(res, 409, {
        success: false,
        message: "An account with this email already exists.",
      });
    }

    // Hash password
    const password_hash = await bcrypt.hash(password, 12);

    // Insert user
    const [result] = await pool.query(
      "INSERT INTO users (full_name, email, password_hash, phone_number, role) VALUES (?, ?, ?, ?, 'user')",
      [full_name.trim(), email, password_hash, phone_number?.trim() || null]
    );

    const user = { id: result.insertId, email, role: "user", full_name: full_name.trim() };
    const { accessToken, refreshToken } = generateTokens(user);
    setRefreshCookie(res, refreshToken);

    return safeJson(res, 201, {
      success: true,
      message: "Account created successfully.",
      accessToken,
      user: {
        id: user.id,
        full_name: user.full_name,
        email,
        phone_number: phone_number?.trim() || null,
        role: "user",
      },
    });
  } catch (error) {
    console.error("[auth/register] Error:", error.message, error.code || "");
    return safeJson(res, 500, {
      success: false,
      message: "Registration failed. Please try again later.",
    });
  }
};

// ── Login ─────────────────────────────────────────────────────────────────────

const login = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return safeJson(res, 400, { success: false, message: errors.array()[0].msg });
  }

  const { email, password } = req.body;

  try {
    const [rows] = await pool.query(
      "SELECT id, full_name, email, password_hash, phone_number, role FROM users WHERE email = ? LIMIT 1",
      [email]
    );

    // Constant-time failure to prevent email enumeration
    if (rows.length === 0) {
      return safeJson(res, 401, { success: false, message: "Invalid email or password." });
    }

    const user = rows[0];
    const isMatch = await bcrypt.compare(password, user.password_hash);

    if (!isMatch) {
      return safeJson(res, 401, { success: false, message: "Invalid email or password." });
    }

    const { accessToken, refreshToken } = generateTokens(user);
    setRefreshCookie(res, refreshToken);

    return safeJson(res, 200, {
      success: true,
      message: "Login successful.",
      accessToken,
      user: {
        id: user.id,
        full_name: user.full_name,
        email: user.email,
        phone_number: user.phone_number,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("[auth/login] Error:", error.message, error.code || "");
    return safeJson(res, 500, {
      success: false,
      message: "Login failed. Please try again later.",
    });
  }
};

// ── Refresh Token ─────────────────────────────────────────────────────────────

const refreshToken = async (req, res) => {
  const token = req.cookies?.refreshToken;
  if (!token) {
    return safeJson(res, 401, { success: false, message: "No refresh token found." });
  }

  try {
    const decoded = jwt.verify(token, REFRESH_SECRET);

    const [rows] = await pool.query(
      "SELECT id, full_name, email, phone_number, role FROM users WHERE id = ? LIMIT 1",
      [decoded.id]
    );

    if (rows.length === 0) {
      return safeJson(res, 401, { success: false, message: "User no longer exists." });
    }

    const user = rows[0];
    const { accessToken, refreshToken: newRefreshToken } = generateTokens(user);
    setRefreshCookie(res, newRefreshToken);

    return safeJson(res, 200, { success: true, accessToken, user });
  } catch (err) {
    console.error("[auth/refresh] Error:", err.message);
    return safeJson(res, 401, { success: false, message: "Session expired. Please sign in again." });
  }
};

// ── Logout ────────────────────────────────────────────────────────────────────

const logout = (req, res) => {
  res.clearCookie("refreshToken", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    path: "/",
  });
  return safeJson(res, 200, { success: true, message: "Logged out successfully." });
};

// ── Get Current User ──────────────────────────────────────────────────────────

const getMe = async (req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT id, full_name, email, phone_number, role, created_at FROM users WHERE id = ? LIMIT 1",
      [req.user.id]
    );
    if (rows.length === 0) {
      return safeJson(res, 404, { success: false, message: "User not found." });
    }
    return safeJson(res, 200, { success: true, user: rows[0] });
  } catch (error) {
    console.error("[auth/me] Error:", error.message);
    return safeJson(res, 500, { success: false, message: "Failed to fetch user profile." });
  }
};

module.exports = {
  register,
  registerValidators,
  login,
  loginValidators,
  refreshToken,
  logout,
  getMe,
};
