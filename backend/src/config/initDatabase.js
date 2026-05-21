const bcrypt = require("bcryptjs");
const { pool } = require("./db");

const initDatabase = async () => {
  console.log("[DB] Running database initialization...");

  // ── 1. Create users table ─────────────────────────────────────────────────
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id            INT PRIMARY KEY AUTO_INCREMENT,
      full_name     VARCHAR(200) NOT NULL,
      email         VARCHAR(255) UNIQUE NOT NULL,
      password_hash VARCHAR(255) NOT NULL,
      phone_number  VARCHAR(20)  DEFAULT NULL,
      role          ENUM('user','admin') NOT NULL DEFAULT 'user',
      created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);
  console.log("[DB] users table ready.");

  // ── 2. Create loan_applications table ────────────────────────────────────
  await pool.query(`
    CREATE TABLE IF NOT EXISTS loan_applications (
      id                         INT PRIMARY KEY AUTO_INCREMENT,
      applicant_id               VARCHAR(100) NOT NULL,
      user_id                    INT          DEFAULT NULL,
      customer_name              VARCHAR(200) DEFAULT NULL,
      customer_email             VARCHAR(255) DEFAULT NULL,
      customer_phone             VARCHAR(20)  DEFAULT NULL,
      monthly_income             DECIMAL(12,2) NOT NULL,
      monthly_expense            DECIMAL(12,2) NOT NULL DEFAULT 0,
      existing_loans             INT          NOT NULL DEFAULT 0,
      credit_history_months      INT          NOT NULL DEFAULT 0,
      defaults_count             INT          NOT NULL DEFAULT 0,
      score                      INT          NOT NULL,
      decision                   VARCHAR(20)  NOT NULL,
      risk_band                  VARCHAR(20)  NOT NULL,
      dti_percentage             DECIMAL(5,2) DEFAULT NULL,
      recommended_loan_amount    DECIMAL(12,2) DEFAULT NULL,
      reasons                    JSON         DEFAULT NULL,
      affordable_emi             DECIMAL(12,2) DEFAULT NULL,
      estimated_loan_eligibility DECIMAL(12,2) DEFAULT NULL,
      created_at                 TIMESTAMP    DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);
  console.log("[DB] loan_applications table ready.");

  // ── 3. Safely add new columns (idempotent migrations) ────────────────────
  const columnMigrations = [
    { table: "loan_applications", col: "user_id",                    def: "INT DEFAULT NULL" },
    { table: "loan_applications", col: "customer_name",              def: "VARCHAR(200) DEFAULT NULL" },
    { table: "loan_applications", col: "customer_email",             def: "VARCHAR(255) DEFAULT NULL" },
    { table: "loan_applications", col: "customer_phone",             def: "VARCHAR(20) DEFAULT NULL" },
    { table: "loan_applications", col: "affordable_emi",             def: "DECIMAL(12,2) DEFAULT NULL" },
    { table: "loan_applications", col: "estimated_loan_eligibility", def: "DECIMAL(12,2) DEFAULT NULL" },
    { table: "users",             col: "updated_at",                 def: "TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP" },
  ];

  for (const { table, col, def } of columnMigrations) {
    try {
      await pool.query(`ALTER TABLE ${table} ADD COLUMN ${col} ${def}`);
      console.log(`[DB] Added column ${table}.${col}`);
    } catch (err) {
      // errno 1060 = Duplicate column name — already exists, safe to skip
      if (err.errno !== 1060) {
        console.warn(`[DB] Warning on ${table}.${col}: ${err.message}`);
      }
    }
  }

  // ── 4. Add FK constraint (idempotent) ─────────────────────────────────────
  try {
    await pool.query(`
      ALTER TABLE loan_applications
      ADD CONSTRAINT fk_loan_user
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
    `);
    console.log("[DB] Foreign key fk_loan_user added.");
  } catch (err) {
    // errno 1826 or duplicate FK — safe to ignore
    if (err.errno !== 1826 && !err.message.toLowerCase().includes("duplicate")) {
      console.warn(`[DB] FK warning: ${err.message}`);
    }
  }

  // ── 5. Seed admin account ─────────────────────────────────────────────────
  // Primary admin (production-ready credentials)
  const admins = [
    {
      email:    process.env.ADMIN_EMAIL    || "admin@microcredit.com",
      password: process.env.ADMIN_PASSWORD || "Admin@123",
      name:     process.env.ADMIN_NAME     || "Platform Admin",
    },
    // Legacy admin for backward compatibility (only created if ADMIN_EMAIL differs)
    {
      email:    "admin@mcae.io",
      password: "Admin@1234",
      name:     "System Admin",
    },
  ];

  for (const admin of admins) {
    const [existing] = await pool.query(
      "SELECT id FROM users WHERE email = ? LIMIT 1",
      [admin.email]
    );
    if (existing.length === 0) {
      const hash = await bcrypt.hash(admin.password, 12);
      await pool.query(
        "INSERT INTO users (full_name, email, password_hash, role) VALUES (?, ?, ?, 'admin')",
        [admin.name, admin.email, hash]
      );
      console.log(`[DB] Admin seeded: ${admin.email}`);
    } else {
      console.log(`[DB] Admin already exists: ${admin.email}`);
    }
  }

  console.log("[DB] Database initialization complete ✓");
};

module.exports = { initDatabase };
