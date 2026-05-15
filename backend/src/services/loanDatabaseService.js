const { pool } = require("../config/db");

// Saves the loan application input + scoring result into MySQL
const saveLoanApplication = async (applicantId, input, result) => {
  const insertQuery = `
    INSERT INTO loan_applications (
      applicant_id,
      monthly_income,
      monthly_expense,
      existing_loans,
      credit_history_months,
      defaults_count,
      score,
      decision,
      risk_band,
      dti_percentage,
      recommended_loan_amount,
      reasons,
      affordable_emi,
      estimated_loan_eligibility
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `;

  // ? placeholders prevent SQL injection — values are passed separately
  // reasons is stored as JSON string so it can be parsed back when generating PDF
  const values = [
    applicantId,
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
