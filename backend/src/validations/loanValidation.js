const { body, validationResult } = require("express-validator");

// ── Validation rules ───────────────────────────────────────────────────────
const loanValidationRules = [
  body("monthly_income")
    .notEmpty().withMessage("monthly_income is required")
    .isFloat({ min: 0 }).withMessage("monthly_income must be a positive number"),
  body("monthly_expense")
    .optional()
    .isFloat({ min: 0 }).withMessage("monthly_expense must be a non-negative number"),
  body("existing_loans")
    .notEmpty().withMessage("existing_loans is required")
    .isInt({ min: 0 }).withMessage("existing_loans must be a non-negative integer"),
  body("credit_history_months")
    .notEmpty().withMessage("credit_history_months is required")
    .isInt({ min: 0 }).withMessage("credit_history_months must be a non-negative integer"),
  body("defaults")
    .notEmpty().withMessage("defaults is required")
    .isInt({ min: 0 }).withMessage("defaults must be a non-negative integer"),
  // Customer identification (optional but sanitized)
  body("customer_name").optional({ checkFalsy: true }).trim().isLength({ max: 200 }),
  body("customer_email").optional({ checkFalsy: true }).isEmail().normalizeEmail(),
  body("customer_phone").optional({ checkFalsy: true }).trim().isLength({ max: 20 }),
];

// ── Middleware ─────────────────────────────────────────────────────────────
const validateLoanInput = [
  ...loanValidationRules,
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, message: errors.array()[0].msg });
    }
    next();
  },
];

module.exports = { validateLoanInput };
