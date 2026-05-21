const { randomUUID } = require("crypto");
const { calculateLoanDecision } = require("../services/loanScoringService");
const { saveLoanApplication } = require("../services/loanDatabaseService");
const { generateLoanPDF } = require("../services/pdfReportService");
const { pool } = require("../config/db");

// ── POST /api/loan/evaluate ───────────────────────────────────────────────────
const applyForLoan = async (req, res) => {
  try {
    const applicant_id = randomUUID();
    const result = calculateLoanDecision(req.body);

    // Persist to database — failure here never blocks the response
    try {
      await saveLoanApplication(applicant_id, req.body, result, req.user?.id);
    } catch (dbError) {
      console.error("[DB Save Failed]:", dbError.message);
    }

    const statusCode = result.decision === "APPROVED" ? 200 : 422;
    res.status(statusCode).json({
      applicant_id,
      score: result.score,
      decision: result.decision,
      risk_band: result.risk_band,
      reasons: result.reasons,
      dti_percentage: result.dti_percentage,
      recommended_loan_amount: result.recommended_loan_amount,
      emi_affordability: result.emi_affordability,
      customer_name: req.body.customer_name || null,
      rule_engine_version: "v1.0",
      evaluation_timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("[applyForLoan]", error.message);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};

// ── GET /api/loan/history ─────────────────────────────────────────────────────
// Admins see all records; users see only their own.
const getLoanHistory = async (req, res) => {
  try {
    const isAdmin = req.user?.role === "admin";
    let query, params;

    if (isAdmin) {
      query = `
        SELECT la.applicant_id, la.customer_name, la.customer_email, la.score,
               la.decision, la.risk_band, la.dti_percentage,
               DATE(la.created_at) AS created_at,
               u.full_name AS user_name
        FROM loan_applications la
        LEFT JOIN users u ON u.id = la.user_id
        ORDER BY la.created_at DESC
        LIMIT 200
      `;
      params = [];
    } else {
      query = `
        SELECT applicant_id, customer_name, customer_email, score,
               decision, risk_band, dti_percentage,
               DATE(created_at) AS created_at
        FROM loan_applications
        WHERE user_id = ?
        ORDER BY created_at DESC
      `;
      params = [req.user.id];
    }

    const [rows] = await pool.query(query, params);
    res.status(200).json(rows);
  } catch (error) {
    console.error("[getLoanHistory]", error.message);
    res.status(500).json({ success: false, message: "Failed to fetch loan history" });
  }
};

// ── GET /api/loan/portfolio/stats ─────────────────────────────────────────────
// Admins see global stats; users see their own stats.
const getPortfolioStats = async (req, res) => {
  try {
    const isAdmin = req.user?.role === "admin";
    const whereClause = isAdmin ? "" : "WHERE user_id = ?";
    const params = isAdmin ? [] : [req.user.id];

    const [rows] = await pool.query(`
      SELECT
        COUNT(*)                                              AS total_applications,
        SUM(CASE WHEN decision = 'APPROVED' THEN 1 ELSE 0 END) AS approved,
        SUM(CASE WHEN decision = 'REJECTED' THEN 1 ELSE 0 END) AS rejected,
        SUM(CASE WHEN risk_band = 'LOW'     THEN 1 ELSE 0 END) AS low_risk_count,
        SUM(CASE WHEN risk_band = 'MEDIUM'  THEN 1 ELSE 0 END) AS medium_risk_count,
        SUM(CASE WHEN risk_band = 'HIGH'    THEN 1 ELSE 0 END) AS high_risk_count,
        ROUND(AVG(score), 0)                                  AS average_credit_score
      FROM loan_applications ${whereClause}
    `, params);

    const stats = rows[0];
    const total = parseInt(stats.total_applications) || 0;
    const approved = parseInt(stats.approved) || 0;
    const approval_rate = total > 0 ? `${((approved / total) * 100).toFixed(1)}%` : "0%";

    res.status(200).json({
      total_applications: total,
      approved,
      rejected: parseInt(stats.rejected) || 0,
      approval_rate,
      low_risk_count: parseInt(stats.low_risk_count) || 0,
      medium_risk_count: parseInt(stats.medium_risk_count) || 0,
      high_risk_count: parseInt(stats.high_risk_count) || 0,
      average_credit_score: parseInt(stats.average_credit_score) || 0,
    });
  } catch (error) {
    console.error("[getPortfolioStats]", error.message);
    res.status(500).json({ success: false, message: "Failed to fetch portfolio stats" });
  }
};

// ── GET /api/loan/report/:applicantId ─────────────────────────────────────────
const downloadLoanReport = async (req, res) => {
  try {
    const { applicantId } = req.params;
    const isAdmin = req.user?.role === "admin";

    const [rows] = await pool.query(
      "SELECT * FROM loan_applications WHERE applicant_id = ? LIMIT 1",
      [applicantId]
    );

    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: "Application not found." });
    }

    const application = rows[0];

    // Ownership check: non-admins can only download their own reports
    if (!isAdmin && application.user_id !== req.user.id) {
      return res.status(403).json({ success: false, message: "Access denied." });
    }

    generateLoanPDF(res, application, applicantId);
  } catch (error) {
    console.error("[downloadLoanReport]", error.message);
    res.status(500).json({ success: false, message: "Failed to generate report" });
  }
};

module.exports = { applyForLoan, getLoanHistory, getPortfolioStats, downloadLoanReport };
