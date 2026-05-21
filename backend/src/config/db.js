const mysql = require("mysql2/promise");

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: process.env.DB_PORT,

  waitForConnections: true,
  connectionLimit: 10,

  ssl: {
    rejectUnauthorized: false
  }
});

const connectDB = async () => {
  try {
    const connection = await pool.getConnection();

    console.log("Database Connected Successfully");

    connection.release();
  } catch (error) {
    console.error("Database Connection Failed:");
    console.error(error);

    process.exit(1);
  }
};

module.exports = {
  pool,
  connectDB
};