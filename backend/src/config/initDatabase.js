const bcrypt = require("bcryptjs");
const { pool } = require("./db");

const initDatabase = async () => {
  // ── 1. Create users table ──────────────────────────────────────────────────
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id            INT PRIMARY KEY AUTO_INCREMENT,
      full_name     VARCHAR(200) NOT NULL,
      email         VARCHAR(255) UNIQUE NOT NULL,
      password_hash VARCHAR(255) NOT NULL,
      phone_number  VARCHAR(20),
      role          ENUM('user','admin') NOT NULL DEFAULT 'user',
      created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // ── 2. Create loan_applications table (original schema) ───────────────────
  await pool.query(`
    CREATE TABLE IF NOT EXISTS loan_applications (
      id                        INT PRIMARY KEY AUTO_INCREMENT,
      applicant_id              VARCHAR(100) NOT NULL,
      monthly_income            DECIMAL(10,2) NOT NULL,
      monthly_expense           DECIMAL(10,2) NOT NULL,
      existing_loans            INT NOT NULL,
      credit_history_months     INT NOT NULL,
      defaults_count            INT NOT NULL,
      score                     INT NOT NULL,
      decision                  VARCHAR(20) NOT NULL,
      risk_band                 VARCHAR(20) NOT NULL,
      dti_percentage            DECIMAL(5,2),
      recommended_loan_amount   DECIMAL(10,2),
      reasons                   JSON,
      affordable_emi            DECIMAL(10,2),
      estimated_loan_eligibility DECIMAL(10,2),
      created_at                TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // ── 3. Safely add new columns to existing loan_applications table ──────────
  const alterations = [
    "ALTER TABLE loan_applications ADD COLUMN user_id INT NULL",
    "ALTER TABLE loan_applications ADD COLUMN customer_name VARCHAR(200)",
    "ALTER TABLE loan_applications ADD COLUMN customer_email VARCHAR(255)",
    "ALTER TABLE loan_applications ADD COLUMN customer_phone VARCHAR(20)",
    "ALTER TABLE loan_applications ADD COLUMN reasons JSON",
    "ALTER TABLE loan_applications ADD COLUMN affordable_emi DECIMAL(10,2)",
    "ALTER TABLE loan_applications ADD COLUMN estimated_loan_eligibility DECIMAL(10,2)",
  ];

  for (const query of alterations) {
    try {
      await pool.query(query);
    } catch (err) {
      if (err.errno !== 1060 && err.errno !== 1826) throw err; // 1060 = duplicate column, 1826 = duplicate FK
    }
  }

  // ── 4. Add FK constraint safely ───────────────────────────────────────────
  try {
    await pool.query(`
      ALTER TABLE loan_applications
      ADD CONSTRAINT fk_loan_user
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
    `);
  } catch (err) {
    // 1826 = duplicate foreign key name, safe to ignore
    if (err.errno !== 1826 && err.code !== "ER_FK_DUP_NAME") {
      // Also ignore if FK already exists under different errno
      if (!err.message.includes("fk_loan_user")) throw err;
    }
  }

  // ── 5. Seed admin user from environment variables ─────────────────────────
  const adminEmail    = process.env.ADMIN_EMAIL    || "admin@mcae.io";
  const adminPassword = process.env.ADMIN_PASSWORD || "Admin@1234";
  const adminName     = process.env.ADMIN_NAME     || "Platform Admin";

  const [adminRows] = await pool.query("SELECT id FROM users WHERE email = ? LIMIT 1", [adminEmail]);
  if (adminRows.length === 0) {
    const hash = await bcrypt.hash(adminPassword, 12);
    await pool.query(
      "INSERT INTO users (full_name, email, password_hash, role) VALUES (?, ?, ?, 'admin')",
      [adminName, adminEmail, hash]
    );
    console.log(`[DB] Admin user seeded: ${adminEmail}`);
  }

  console.log("[DB] Database initialized successfully.");
};

module.exports = { initDatabase };
