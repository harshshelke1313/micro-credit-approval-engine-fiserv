const { pool } = require("../config/db");

// ── GET /api/admin/users ─────────────────────────────────────────────────────
const getAllUsers = async (req, res) => {
  try {
    const [users] = await pool.query(`
      SELECT
        u.id, u.full_name, u.email, u.phone_number, u.role, u.created_at,
        COUNT(la.id)                                                AS total_applications,
        SUM(CASE WHEN la.decision = 'APPROVED' THEN 1 ELSE 0 END) AS approved_count,
        SUM(CASE WHEN la.decision = 'REJECTED' THEN 1 ELSE 0 END) AS rejected_count,
        MAX(la.created_at)                                         AS last_activity
      FROM users u
      LEFT JOIN loan_applications la ON la.user_id = u.id
      GROUP BY u.id
      ORDER BY u.created_at DESC
    `);
    res.status(200).json({ success: true, users });
  } catch (error) {
    console.error("[getAllUsers]", error.message);
    res.status(500).json({ success: false, message: "Failed to fetch users." });
  }
};

// ── GET /api/admin/applications ──────────────────────────────────────────────
const getAllApplications = async (req, res) => {
  try {
    const { decision, risk_band, search, page = 1, limit = 20 } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);

    let conditions = [];
    let params = [];

    if (decision) { conditions.push("la.decision = ?"); params.push(decision.toUpperCase()); }
    if (risk_band) { conditions.push("la.risk_band = ?"); params.push(risk_band.toUpperCase()); }
    if (search) {
      conditions.push("(la.customer_name LIKE ? OR la.customer_email LIKE ? OR u.full_name LIKE ?)");
      const s = `%${search}%`;
      params.push(s, s, s);
    }

    const where = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

    const [rows] = await pool.query(`
      SELECT
        la.id, la.applicant_id, la.customer_name, la.customer_email, la.customer_phone,
        la.score, la.decision, la.risk_band, la.dti_percentage,
        la.recommended_loan_amount, la.affordable_emi, la.estimated_loan_eligibility,
        la.created_at,
        u.id AS user_id, u.full_name AS user_name, u.email AS user_email
      FROM loan_applications la
      LEFT JOIN users u ON u.id = la.user_id
      ${where}
      ORDER BY la.created_at DESC
      LIMIT ? OFFSET ?
    `, [...params, parseInt(limit), offset]);

    const [[{ total }]] = await pool.query(
      `SELECT COUNT(*) AS total FROM loan_applications la LEFT JOIN users u ON u.id = la.user_id ${where}`,
      params
    );

    res.status(200).json({
      success: true,
      applications: rows,
      pagination: { total: parseInt(total), page: parseInt(page), limit: parseInt(limit), pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    console.error("[getAllApplications]", error.message);
    res.status(500).json({ success: false, message: "Failed to fetch applications." });
  }
};

// ── GET /api/admin/analytics ─────────────────────────────────────────────────
const getAdminAnalytics = async (req, res) => {
  try {
    const [[globalStats]] = await pool.query(`
      SELECT
        COUNT(*)                                                      AS total_applications,
        SUM(CASE WHEN decision = 'APPROVED' THEN 1 ELSE 0 END)       AS approved,
        SUM(CASE WHEN decision = 'REJECTED' THEN 1 ELSE 0 END)       AS rejected,
        SUM(CASE WHEN risk_band = 'LOW'     THEN 1 ELSE 0 END)       AS low_risk,
        SUM(CASE WHEN risk_band = 'MEDIUM'  THEN 1 ELSE 0 END)       AS medium_risk,
        SUM(CASE WHEN risk_band = 'HIGH'    THEN 1 ELSE 0 END)       AS high_risk,
        ROUND(AVG(score), 0)                                          AS avg_score,
        ROUND(AVG(dti_percentage), 1)                                 AS avg_dti
      FROM loan_applications
    `);

    const [[{ total_users }]] = await pool.query("SELECT COUNT(*) AS total_users FROM users WHERE role = 'user'");

    // Monthly trend — last 6 months
    const [monthly] = await pool.query(`
      SELECT
        DATE_FORMAT(created_at, '%Y-%m') AS month,
        COUNT(*)                          AS total,
        SUM(CASE WHEN decision = 'APPROVED' THEN 1 ELSE 0 END) AS approved
      FROM loan_applications
      WHERE created_at >= DATE_SUB(NOW(), INTERVAL 6 MONTH)
      GROUP BY month
      ORDER BY month ASC
    `);

    // Top risky users by high-risk application count
    const [riskyUsers] = await pool.query(`
      SELECT
        u.full_name, u.email,
        COUNT(*) AS high_risk_count,
        MAX(la.created_at) AS last_activity
      FROM loan_applications la
      JOIN users u ON u.id = la.user_id
      WHERE la.risk_band = 'HIGH'
      GROUP BY la.user_id
      ORDER BY high_risk_count DESC
      LIMIT 5
    `);

    const total = parseInt(globalStats.total_applications) || 0;
    const approved = parseInt(globalStats.approved) || 0;

    res.status(200).json({
      success: true,
      analytics: {
        total_users: parseInt(total_users) || 0,
        total_applications: total,
        approved,
        rejected: parseInt(globalStats.rejected) || 0,
        approval_rate: total > 0 ? parseFloat(((approved / total) * 100).toFixed(1)) : 0,
        low_risk: parseInt(globalStats.low_risk) || 0,
        medium_risk: parseInt(globalStats.medium_risk) || 0,
        high_risk: parseInt(globalStats.high_risk) || 0,
        avg_score: parseInt(globalStats.avg_score) || 0,
        avg_dti: parseFloat(globalStats.avg_dti) || 0,
        monthly_trend: monthly,
        top_risky_users: riskyUsers,
      },
    });
  } catch (error) {
    console.error("[getAdminAnalytics]", error.message);
    res.status(500).json({ success: false, message: "Failed to fetch analytics." });
  }
};

// ── GET /api/admin/users/:userId/applications ────────────────────────────────
const getUserApplications = async (req, res) => {
  try {
    const { userId } = req.params;
    const [rows] = await pool.query(`
      SELECT applicant_id, customer_name, score, decision, risk_band, dti_percentage, created_at
      FROM loan_applications
      WHERE user_id = ?
      ORDER BY created_at DESC
    `, [userId]);
    res.status(200).json({ success: true, applications: rows });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to fetch user applications." });
  }
};

module.exports = { getAllUsers, getAllApplications, getAdminAnalytics, getUserApplications };
