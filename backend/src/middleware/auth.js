const jwt = require("jsonwebtoken");

const SECRET = process.env.JWT_SECRET || "dev_jwt_secret_do_not_use_in_production_32c";

/**
 * verifyToken — validates Bearer JWT and attaches decoded payload to req.user
 */
const verifyToken = (req, res, next) => {
  const authHeader = req.headers["authorization"];

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      success: false,
      message: "Access denied. Authorization token required.",
    });
  }

  const token = authHeader.slice(7).trim();

  try {
    req.user = jwt.verify(token, SECRET);
    next();
  } catch (err) {
    if (err.name === "TokenExpiredError") {
      return res.status(401).json({
        success: false,
        message: "Token expired. Please sign in again.",
        code: "TOKEN_EXPIRED",
      });
    }
    return res.status(401).json({
      success: false,
      message: "Invalid token. Please sign in again.",
      code: "TOKEN_INVALID",
    });
  }
};

/**
 * requireRole — role-based access guard middleware factory
 * Usage: requireRole("admin") or requireRole("admin", "user")
 */
const requireRole = (...roles) => (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ success: false, message: "Authentication required." });
  }
  if (!roles.includes(req.user.role)) {
    return res.status(403).json({
      success: false,
      message: "Access forbidden. You do not have permission to perform this action.",
    });
  }
  next();
};

/**
 * optionalAuth — attaches user if token present, but never blocks
 */
const optionalAuth = (req, res, next) => {
  const authHeader = req.headers["authorization"];
  if (authHeader && authHeader.startsWith("Bearer ")) {
    const token = authHeader.slice(7).trim();
    try {
      req.user = jwt.verify(token, SECRET);
    } catch {
      req.user = null;
    }
  }
  next();
};

module.exports = { verifyToken, requireRole, optionalAuth };
