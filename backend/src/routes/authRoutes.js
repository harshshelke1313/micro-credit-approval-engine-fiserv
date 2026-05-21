const express = require("express");
const router = express.Router();
const {
  register, registerValidators,
  login, loginValidators,
  refreshToken, logout, getMe,
} = require("../controllers/authController");
const { verifyToken } = require("../middleware/auth");
const { loginLimiter } = require("../middleware/rateLimiter");

// Public auth routes
router.post("/register", registerValidators, register);
router.post("/login",    loginLimiter, loginValidators, login);
router.post("/refresh",  refreshToken);
router.post("/logout",   logout);

// Protected — requires valid JWT
router.get("/me", verifyToken, getMe);

module.exports = router;
