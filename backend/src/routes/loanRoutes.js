const express = require("express");
const router = express.Router();
const { validateLoanInput } = require("../validations/loanValidation");
const { applyForLoan, getLoanHistory, getPortfolioStats, downloadLoanReport } = require("../controllers/loanController");
const { verifyToken } = require("../middleware/auth");

// All loan routes require a valid JWT
router.use(verifyToken);

/**
 * @swagger
 * /api/loan/evaluate:
 *   post:
 *     summary: Evaluate a loan application
 *     security:
 *       - bearerAuth: []
 *     description: Runs the credit scoring engine and returns APPROVED or REJECTED with transparent reasons.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           example:
 *             customer_name: "Raj Sharma"
 *             customer_email: "raj@example.com"
 *             customer_phone: "9876543210"
 *             monthly_income: 50000
 *             monthly_expense: 20000
 *             existing_loans: 1
 *             credit_history_months: 24
 *             defaults: 0
 *     responses:
 *       200:
 *         description: Loan APPROVED
 *       422:
 *         description: Loan REJECTED
 *       400:
 *         description: Invalid input
 *       401:
 *         description: Unauthorized
 */
router.post("/evaluate", validateLoanInput, applyForLoan);

/**
 * @swagger
 * /api/loan/history:
 *   get:
 *     summary: Get loan history (scoped to current user; admin sees all)
 *     security:
 *       - bearerAuth: []
 */
router.get("/history", getLoanHistory);

/**
 * @swagger
 * /api/loan/portfolio/stats:
 *   get:
 *     summary: Get portfolio analytics (scoped to current user; admin sees platform-wide)
 *     security:
 *       - bearerAuth: []
 */
router.get("/portfolio/stats", getPortfolioStats);

/**
 * @swagger
 * /api/loan/report/{applicantId}:
 *   get:
 *     summary: Download PDF report (ownership-enforced)
 *     security:
 *       - bearerAuth: []
 */
router.get("/report/:applicantId", downloadLoanReport);

module.exports = router;
