const { pool } = require("../config/db");

/**
 * Saves the loan application input + scoring result + customer info into MySQL.
 */
const saveLoanApplication = async (applicantId, input, result, userId = null) => {
  const insertQuery = `
    INSERT INTO loan_applications (
      applicant_id, user_id,
      customer_name, customer_email, customer_phone,
      monthly_income, monthly_expense, existing_loans,
      credit_history_months, defaults_count,
      score, decision, risk_band, dti_percentage,
      recommended_loan_amount, reasons,
      affordable_emi, estimated_loan_eligibility
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `;

  const values = [
    applicantId,
    userId,
    input.customer_name   || null,
    input.customer_email  || null,
    input.customer_phone  || null,
    input.monthly_income,
    input.monthly_expense,
    input.existing_loans,
    input.credit_history_months,
    input.defaults,
    result.score,
    result.decision,
    result.risk_band,
    result.dti_percentage,
    result.recommended_loan_amount,
    JSON.stringify(result.reasons),
    result.emi_affordability.affordable_emi,
    result.emi_affordability.estimated_loan_eligibility,
  ];

  await pool.query(insertQuery, values);
};

module.exports = { saveLoanApplication };
