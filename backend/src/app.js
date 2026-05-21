const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const cookieParser = require("cookie-parser");
const swaggerUi = require("swagger-ui-express");
const swaggerSpec = require("./config/swagger");
const { apiLimiter } = require("./middleware/rateLimiter");

const loanRoutes  = require("./routes/loanRoutes");
const authRoutes  = require("./routes/authRoutes");
const adminRoutes = require("./routes/adminRoutes");

const app = express();

// ── Security headers ──────────────────────────────────────────────────────────
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" },
  contentSecurityPolicy: false,
}));

// ── CORS ──────────────────────────────────────────────────────────────────────
const getAllowedOrigins = () => {
  const env = process.env.ALLOWED_ORIGINS;
  if (env) {
    return env.split(",").map((o) => o.trim()).filter(Boolean);
  }
  // Default: allow local dev origins
  return [
    "http://localhost:3000",
    "http://localhost:5173",
    "http://localhost:4173",
  ];
};

const corsOptions = {
  origin: (origin, callback) => {
    const allowed = getAllowedOrigins();

    // Allow requests with no origin (curl, Postman, Render health checks)
    if (!origin) return callback(null, true);

    if (allowed.includes(origin)) {
      return callback(null, true);
    }

    console.warn(`[CORS] Blocked request from origin: ${origin}`);
    callback(new Error(`CORS policy: Origin '${origin}' is not allowed.`));
  },
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With"],
  exposedHeaders: ["Content-Disposition"], // needed for PDF downloads
  credentials: true,
  optionsSuccessStatus: 200, // IE11 compatibility
};

app.use(cors(corsOptions));
app.options("*", cors(corsOptions)); // handle preflight for ALL routes

// ── Body parsing ──────────────────────────────────────────────────────────────
app.use(express.json({ limit: "10kb" }));
app.use(express.urlencoded({ extended: true, limit: "10kb" }));
app.use(cookieParser());

// ── General rate limiting ─────────────────────────────────────────────────────
app.use("/api/", apiLimiter);

// ── Swagger UI ────────────────────────────────────────────────────────────────
if (process.env.NODE_ENV !== "production") {
  // Only expose Swagger in non-production (or behind auth in production)
  app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));
} else {
  // In production, keep Swagger accessible (useful for demos)
  app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));
}

// ── Health check (no auth required) ──────────────────────────────────────────
app.get("/health", (req, res) => {
  res.json({
    status: "ok",
    message: "Micro Credit Approval Engine — API Running",
    version: "2.0.0",
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || "development",
  });
});

// ── API Routes ─────────────────────────────────────────────────────────────────
app.use("/api/auth",  authRoutes);
app.use("/api/loan",  loanRoutes);
app.use("/api/admin", adminRoutes);

// ── 404 handler ───────────────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.path}`,
  });
});

// ── Global Error Handler ──────────────────────────────────────────────────────
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error("[Global Error]:", err.message);

  // CORS errors show as generic 403
  if (err.message && err.message.startsWith("CORS policy:")) {
    return res.status(403).json({ success: false, message: err.message });
  }

  const status = err.status || err.statusCode || 500;
  res.status(status).json({
    success: false,
    message: err.message || "Internal Server Error",
  });
});

module.exports = app;
