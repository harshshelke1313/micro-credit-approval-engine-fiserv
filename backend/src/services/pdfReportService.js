const PDFDocument = require("pdfkit");

/**
 * Generates a professional loan assessment PDF and pipes it directly to the HTTP response.
 */
const generateLoanPDF = (res, applicant, applicantId) => {
  const doc = new PDFDocument({ margin: 50, size: "A4" });

  res.setHeader("Content-Type", "application/pdf");
  res.setHeader("Content-Disposition", `attachment; filename=mcae-report-${applicantId}.pdf`);
  doc.pipe(res);

  const approved = applicant.decision === "APPROVED";
  const decisionColor = approved ? "#16a34a" : "#dc2626";

  // ─── HEADER ──────────────────────────────────────────────────────────────
  doc.rect(0, 0, doc.page.width, 80).fill("#0b1326");
  doc.fontSize(18).font("Helvetica-Bold").fillColor("#c0c1ff")
    .text("MICRO CREDIT APPROVAL ENGINE", 50, 22, { align: "center" });
  doc.fontSize(9).font("Helvetica").fillColor("#8083ff")
    .text("Confidential Financial Evaluation Report", 50, 46, { align: "center" });
  doc.fillColor("#000000");
  doc.moveDown(3);

  // ─── DECISION BANNER ─────────────────────────────────────────────────────
  doc.rect(50, doc.y, doc.page.width - 100, 44).fill(approved ? "#f0fdf4" : "#fff1f2").stroke(decisionColor);
  doc.fontSize(15).font("Helvetica-Bold").fillColor(decisionColor)
    .text(approved ? "✓  LOAN APPLICATION APPROVED" : "✗  LOAN APPLICATION REJECTED", 50, doc.y - 40, { align: "center" });
  doc.moveDown(2);

  // ─── SECTION 1: Customer Information ────────────────────────────────────
  sectionTitle(doc, "Customer Information");
  field(doc, "Customer Name",   applicant.customer_name   || "N/A");
  field(doc, "Customer Email",  applicant.customer_email  || "N/A");
  field(doc, "Customer Phone",  applicant.customer_phone  || "N/A");
  field(doc, "Application ID",  applicant.applicant_id);
  field(doc, "Evaluation Date", new Date(applicant.created_at).toLocaleString("en-IN", { dateStyle: "long", timeStyle: "short" }));
  doc.moveDown(0.8);

  // ─── SECTION 2: Financial Profile ────────────────────────────────────────
  sectionTitle(doc, "Financial Profile");
  field(doc, "Monthly Income",         `₹ ${Number(applicant.monthly_income).toLocaleString("en-IN")}`);
  field(doc, "Monthly Expenses",       `₹ ${Number(applicant.monthly_expense).toLocaleString("en-IN")}`);
  field(doc, "Active Loans",           applicant.existing_loans);
  field(doc, "Credit History",         `${applicant.credit_history_months} months`);
  field(doc, "Payment Defaults",       applicant.defaults_count);
  doc.moveDown(0.8);

  // ─── SECTION 3: Credit Assessment ────────────────────────────────────────
  sectionTitle(doc, "Credit Assessment");
  field(doc, "Credit Score",    `${applicant.score}  (Range: 300–900)`);
  field(doc, "Decision",        applicant.decision, decisionColor);
  field(doc, "Risk Band",       applicant.risk_band);
  field(doc, "DTI Percentage",  `${applicant.dti_percentage}%`);
  doc.moveDown(0.8);

  // ─── SECTION 4: Loan Recommendation ──────────────────────────────────────
  sectionTitle(doc, "Loan Recommendation");
  field(doc, "Recommended Loan Amount",    `₹ ${Number(applicant.recommended_loan_amount).toLocaleString("en-IN")}`);
  field(doc, "Affordable EMI",             `₹ ${Number(applicant.affordable_emi || 0).toLocaleString("en-IN")}`);
  field(doc, "Estimated Loan Eligibility", `₹ ${Number(applicant.estimated_loan_eligibility || 0).toLocaleString("en-IN")}`);
  doc.moveDown(0.8);

  // ─── SECTION 5: Evaluation Reasons ───────────────────────────────────────
  sectionTitle(doc, "Evaluation Reasons");
  const reasons = safeParseJSON(applicant.reasons);
  if (reasons.length > 0) {
    reasons.forEach((r) => {
      const icon  = r.status === "PASS" ? "✓" : "✗";
      const color = r.status === "PASS" ? "#16a34a" : "#dc2626";
      doc.fontSize(10).font("Helvetica-Bold").fillColor(color).text(`${icon}  `, { continued: true });
      doc.font("Helvetica").fillColor("#1a1a2e").text(r.detail);
      doc.moveDown(0.25);
    });
  } else {
    doc.fontSize(10).text("No reasons available.");
  }
  doc.moveDown(0.8);

  // ─── SECTION 6: Audit Trail ───────────────────────────────────────────────
  sectionTitle(doc, "Audit Trail");
  field(doc, "Rule Engine Version", "v1.0");
  field(doc, "Evaluation Timestamp", new Date(applicant.created_at).toISOString());
  doc.moveDown(1.5);

  // ─── FOOTER ──────────────────────────────────────────────────────────────
  const footerY = doc.page.height - 60;
  doc.moveTo(50, footerY).lineTo(doc.page.width - 50, footerY).strokeColor("#cccccc").lineWidth(0.5).stroke();
  doc.fontSize(8).font("Helvetica").fillColor("#6b7280")
    .text("Confidential Financial Evaluation Report  |  Micro Credit Approval Engine  |  For Internal Use Only", 50, footerY + 10, { align: "center" });
  doc.text(`Generated: ${new Date().toISOString()}`, 50, footerY + 24, { align: "center" });

  doc.end();
};

// ─── HELPERS ──────────────────────────────────────────────────────────────────

const sectionTitle = (doc, title) => {
  doc.fontSize(12).font("Helvetica-Bold").fillColor("#0b1326").text(title.toUpperCase());
  doc.moveDown(0.2);
  doc.moveTo(50, doc.y).lineTo(doc.page.width - 50, doc.y).strokeColor("#8083ff").lineWidth(1).stroke();
  doc.strokeColor("#000000").lineWidth(0.5).fillColor("#000000");
  doc.moveDown(0.5);
};

const field = (doc, label, value, valueColor = "#1a1a2e") => {
  doc.fontSize(10).font("Helvetica-Bold").fillColor("#374151").text(`${label}:  `, { continued: true });
  doc.font("Helvetica").fillColor(valueColor).text(`${value}`);
  doc.moveDown(0.3);
};

const safeParseJSON = (value) => {
  try { return JSON.parse(value); }
  catch { return []; }
};

module.exports = { generateLoanPDF };
