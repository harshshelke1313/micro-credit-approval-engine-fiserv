const express = require("express");
const cors = require("cors");
const swaggerUi = require("swagger-ui-express");
const swaggerSpec = require("./config/swagger");
const loanRoutes = require("./routes/loanRoutes");

const app = express();

// ── CORS Configuration ────────────────────────────────────────────────
// In production, ALLOWED_ORIGINS should be set to your Vercel frontend URL.
// Multiple origins can be comma-separated: "https://app.vercel.app,https://custom.domain.com"
const getAllowedOrigins = () => {
  const env = process.env.ALLOWED_ORIGINS;
  if (env) return env.split(",").map((o) => o.trim());
  // Development fallback
  return ["http://localhost:3000", "http://localhost:5173"];
};

app.use(
  cors({
    origin: (origin, callback) => {
      const allowed = getAllowedOrigins();
      // Allow requests with no origin (e.g. curl, Postman, Render health checks)
      if (!origin) return callback(null, true);
      if (allowed.includes(origin)) return callback(null, true);
      callback(new Error(`CORS blocked: origin '${origin}' is not allowed`));
    },
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true,
  })
);

// Parse incoming JSON request bodies
app.use(express.json());

// Swagger UI — interactive API docs at /api-docs
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Health check route — confirms the server is running
app.get("/health", (req, res) => {
  res.json({
    status: "ok",
    message: "Loan Approval Engine Running",
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || "development",
  });
});

// All loan-related routes are prefixed with /api/loan
app.use("/api/loan", loanRoutes);

// ── Global Error Handler ──────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error("[Global Error]:", err.message);
  const status = err.status || 500;
  res.status(status).json({
    success: false,
    message: err.message || "Internal Server Error",
  });
});

module.exports = app;
