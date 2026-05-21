require("dotenv").config({ path: require("path").join(__dirname, "../.env") });
const app = require("./app");
const { connectDB } = require("./config/db");
const { initDatabase } = require("./config/initDatabase");

const PORT = process.env.PORT || 5000;

// Connect to DB first, then start the server
const start = async () => {
  await connectDB();
  await initDatabase();
  const server = app.listen(PORT, () => {
    console.log(`[server] Running on port ${PORT} (${process.env.NODE_ENV || "development"})`);
  });

  // Render (and other PaaS providers) send SIGTERM before stopping the container.
  // Gracefully close the HTTP server so in-flight requests finish cleanly.
  process.on("SIGTERM", () => {
    console.log("[server] SIGTERM received — shutting down gracefully");
    server.close(() => {
      console.log("[server] HTTP server closed");
      process.exit(0);
    });
  });
};

start();
