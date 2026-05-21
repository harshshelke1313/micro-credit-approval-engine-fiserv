const mysql = require("mysql2/promise");

// Create MySQL connection pool
const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: process.env.DB_PORT || 3306,

  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,

  ssl: {
    rejectUnauthorized: false
  }
});

// Test DB connection on startup
const connectDB = async () => {
  try {
    const connection = await pool.getConnection();

    console.log("Database Connected Successfully");

    connection.release();
  } catch (error) {
    console.error("Database Connection Failed:", error.message);

    process.exit(1);
  }
};

module.exports = { pool, connectDB };