const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { pool } = require("../config/db");
const { body, validationResult } = require("express-validator");

const JWT_SECRET = process.env.JWT_SECRET || "changeme_in_production_min_32_chars";
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || "refresh_changeme_in_production_min_32_chars";
const JWT_EXPIRES_IN = "15m";
const JWT_REFRESH_EXPIRES_IN = "7d";

// ── Helpers ───────────────────────────────────────────────────────────────────

const generateTokens = (user) => {
  const payload = { id: user.id, email: user.email, role: user.role, full_name: user.full_name };
  const accessToken = jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
  const refreshToken = jwt.sign({ id: user.id }, JWT_REFRESH_SECRET, { expiresIn: JWT_REFRESH_EXPIRES_IN });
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

// ── Validators ────────────────────────────────────────────────────────────────

const registerValidators = [
  body("full_name").trim().notEmpty().withMessage("Full name is required").isLength({ max: 200 }),
  body("email").isEmail().normalizeEmail().withMessage("Valid email is required"),
  body("password")
    .isLength({ min: 8 }).withMessage("Password must be at least 8 characters")
    .matches(/[A-Z]/).withMessage("Password must contain at least one uppercase letter")
    .matches(/[0-9]/).withMessage("Password must contain at least one number"),
  body("phone_number").optional({ checkFalsy: true }).trim().isLength({ max: 20 }),
];

const loginValidators = [
  body("email").isEmail().normalizeEmail().withMessage("Valid email is required"),
  body("password").notEmpty().withMessage("Password is required"),
];

// ── Controllers ───────────────────────────────────────────────────────────────

const register = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, message: errors.array()[0].msg });
  }

  const { full_name, email, password, phone_number } = req.body;

  try {
    // Check email uniqueness
    const [existing] = await pool.query("SELECT id FROM users WHERE email = ? LIMIT 1", [email]);
    if (existing.length > 0) {
      return res.status(409).json({ success: false, message: "An account with this email already exists." });
    }

    const password_hash = await bcrypt.hash(password, 12);

    const [result] = await pool.query(
      "INSERT INTO users (full_name, email, password_hash, phone_number, role) VALUES (?, ?, ?, ?, 'user')",
      [full_name, email, password_hash, phone_number || null]
    );

    const user = { id: result.insertId, email, role: "user", full_name };
    const { accessToken, refreshToken } = generateTokens(user);
    setRefreshCookie(res, refreshToken);

    res.status(201).json({
      success: true,
      message: "Account created successfully.",
      accessToken,
      user: { id: user.id, full_name, email, phone_number: phone_number || null, role: "user" },
    });
  } catch (error) {
    console.error("[register]", error.message);
    res.status(500).json({ success: false, message: "Registration failed. Please try again." });
  }
};

const login = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, message: errors.array()[0].msg });
  }

  const { email, password } = req.body;

  try {
    const [rows] = await pool.query(
      "SELECT id, full_name, email, password_hash, phone_number, role FROM users WHERE email = ? LIMIT 1",
      [email]
    );

    if (rows.length === 0) {
      return res.status(401).json({ success: false, message: "Invalid email or password." });
    }

    const user = rows[0];
    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: "Invalid email or password." });
    }

    const { accessToken, refreshToken } = generateTokens(user);
    setRefreshCookie(res, refreshToken);

    res.status(200).json({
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
    console.error("[login]", error.message);
    res.status(500).json({ success: false, message: "Login failed. Please try again." });
  }
};

const refreshToken = async (req, res) => {
  const token = req.cookies?.refreshToken;
  if (!token) {
    return res.status(401).json({ success: false, message: "No refresh token found." });
  }

  try {
    const decoded = jwt.verify(token, JWT_REFRESH_SECRET);
    const [rows] = await pool.query(
      "SELECT id, full_name, email, phone_number, role FROM users WHERE id = ? LIMIT 1",
      [decoded.id]
    );

    if (rows.length === 0) {
      return res.status(401).json({ success: false, message: "User not found." });
    }

    const user = rows[0];
    const { accessToken, refreshToken: newRefreshToken } = generateTokens(user);
    setRefreshCookie(res, newRefreshToken);

    res.status(200).json({ success: true, accessToken, user });
  } catch (err) {
    return res.status(401).json({ success: false, message: "Invalid or expired refresh token." });
  }
};

const logout = (req, res) => {
  res.clearCookie("refreshToken", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    path: "/",
  });
  res.status(200).json({ success: true, message: "Logged out successfully." });
};

const getMe = async (req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT id, full_name, email, phone_number, role, created_at FROM users WHERE id = ? LIMIT 1",
      [req.user.id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: "User not found." });
    }
    res.status(200).json({ success: true, user: rows[0] });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to fetch profile." });
  }
};

module.exports = { register, registerValidators, login, loginValidators, refreshToken, logout, getMe };
