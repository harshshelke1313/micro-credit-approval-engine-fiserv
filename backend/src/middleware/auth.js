const jwt = require("jsonwebtoken");

const JWT_SECRET = process.env.JWT_SECRET || "changeme_in_production_min_32_chars";

/**
 * verifyToken — Middleware that validates the JWT Bearer token.
 * Attaches decoded user payload to req.user on success.
 */
const verifyToken = (req, res, next) => {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.startsWith("Bearer ")
    ? authHeader.slice(7)
    : null;

  if (!token) {
    return res.status(401).json({ success: false, message: "Access denied. No token provided." });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded; // { id, email, role, full_name }
    next();
  } catch (err) {
    if (err.name === "TokenExpiredError") {
      return res.status(401).json({ success: false, message: "Token expired. Please login again." });
    }
    return res.status(401).json({ success: false, message: "Invalid token." });
  }
};

/**
 * requireRole — Role-based access guard.
 * Usage: requireRole("admin") or requireRole("admin", "user")
 */
const requireRole = (...roles) => (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ success: false, message: "Unauthenticated." });
  }
  if (!roles.includes(req.user.role)) {
    return res.status(403).json({ success: false, message: "Access forbidden. Insufficient permissions." });
  }
  next();
};

/**
 * optionalAuth — Attaches user to req if a valid token is present,
 * but does NOT block the request if the token is missing or invalid.
 */
const optionalAuth = (req, res, next) => {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.startsWith("Bearer ")
    ? authHeader.slice(7)
    : null;

  if (token) {
    try {
      req.user = jwt.verify(token, JWT_SECRET);
    } catch {
      req.user = null;
    }
  }
  next();
};

module.exports = { verifyToken, requireRole, optionalAuth };
