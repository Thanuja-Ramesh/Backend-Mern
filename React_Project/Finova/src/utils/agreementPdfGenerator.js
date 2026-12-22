import { formatDate } from './formatters.js';

function formatPdfAmount(amount, currency = 'INR') {
  const num = Number(amount) || 0;
  const formatted = new Intl.NumberFormat(currency === 'INR' ? 'en-IN' : 'en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(num);
  return currency === 'INR' ? `INR ${formatted}` : `USD ${formatted}`;
}

function escapePdfText(text) {
  return String(text || '')
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)')
    .replace(/[^\x20-\x7E]/g, ' ');
}

function wrapText(text, maxChars = 84) {
  const words = String(text || '').split(/\s+/);
  const lines = [];
  let current = '';
  for (const word of words) {
    if (!current) {
      current = word;
    } else if (current.length + 1 + word.length <= maxChars) {
      current += ` ${word}`;
    } else {
      lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

/**
 * Builds a valid single-page A4 PDF 1.4 binary without external dependencies.
 */
function buildPdfBlob(contentCommands) {
  const streamContent = contentCommands.join('\n');
  const objects = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>\nendobj\n',
    '4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
    '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n',
    `6 0 obj\n<< /Length ${streamContent.length} >>\nstream\n${streamContent}\nendstream\nendobj\n`,
  ];

  let pdf = '%PDF-1.4\n';
  const offsets = [0];

  for (const obj of objects) {
    offsets.push(pdf.length);
    pdf += obj;
  }

  const xrefOffset = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (let i = 1; i < offsets.length; i += 1) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;

  return new Blob([pdf], { type: 'application/pdf' });
}

/**
 * Generates and downloads a formatted Finova Finance Loan Sanction & Agreement PDF.
 */
export function generateLoanAgreementPdf({
  loan,
  customer,
  verification,
  eligibility,
  currency = 'INR',
}) {
  const cmds = [];
  const margin = 44;
  const pageWidth = 595;

  const drawText = (x, y, text, { bold = false, size = 10, color = [15, 23, 42] } = {}) => {
    const [r, g, b] = color.map((c) => (c / 255).toFixed(3));
    const font = bold ? '/F2' : '/F1';
    cmds.push(
      `BT ${font} ${size} Tf ${r} ${g} ${b} rg 1 0 0 1 ${x} ${y} Tm (${escapePdfText(text)}) Tj ET`
    );
  };

  const drawRect = (x, y, w, h, { fill, stroke } = {}) => {
    if (fill && stroke) {
      const [fr, fg, fb] = fill.map((c) => (c / 255).toFixed(3));
      const [sr, sg, sb] = stroke.map((c) => (c / 255).toFixed(3));
      cmds.push(`${fr} ${fg} ${fb} rg ${sr} ${sg} ${sb} RG ${x} ${y} ${w} ${h} re B`);
    } else if (fill) {
      const [fr, fg, fb] = fill.map((c) => (c / 255).toFixed(3));
      cmds.push(`${fr} ${fg} ${fb} rg ${x} ${y} ${w} ${h} re f`);
    } else if (stroke) {
      const [sr, sg, sb] = stroke.map((c) => (c / 255).toFixed(3));
      cmds.push(`${sr} ${sg} ${sb} RG ${x} ${y} ${w} ${h} re S`);
    }
  };

  const drawLine = (x1, y1, x2, y2, color = [203, 213, 225]) => {
    const [r, g, b] = color.map((c) => (c / 255).toFixed(3));
    cmds.push(`${r} ${g} ${b} RG 0.8 w ${x1} ${y1} m ${x2} ${y2} l S`);
  };

  // Navy Header (PDF y=0 is bottom, 842 is top)
  drawRect(0, 754, pageWidth, 88, { fill: [11, 31, 58] });
  drawRect(0, 750, pageWidth, 4, { fill: [13, 148, 136] });

  drawText(margin, 800, 'FINOVA FINANCE', { bold: true, size: 19, color: [255, 255, 255] });
  drawText(margin, 780, 'LOAN SANCTION & CREDIT AGREEMENT (PORTFOLIO DEMO)', {
    size: 9.5,
    color: [153, 246, 228],
  });

  drawText(410, 800, `Ref: AGR-${loan.id}`, { size: 9, color: [226, 232, 240] });
  drawText(410, 784, `Date: ${formatDate(new Date().toISOString())}`, {
    size: 9,
    color: [226, 232, 240],
  });

  // Section 1: Borrower Details
  drawText(margin, 718, '1. BORROWER & VERIFICATION SUMMARY', {
    bold: true,
    size: 11.5,
    color: [11, 31, 58],
  });
  drawRect(margin, 614, pageWidth - margin * 2, 92, {
    fill: [248, 250, 252],
    stroke: [226, 232, 240],
  });

  const drawPair = (x, yPos, label, val) => {
    drawText(x, yPos, `${label}:`, { bold: true, size: 9, color: [100, 116, 139] });
    drawText(x + 98, yPos, String(val || '-'), { size: 9.5, color: [15, 23, 42] });
  };

  drawPair(margin + 14, 686, 'Borrower Name', loan.customerName);
  drawPair(312, 686, 'Customer ID', loan.customerId);
  drawPair(margin + 14, 666, 'Loan Account ID', loan.id);
  drawPair(312, 666, 'Verification ID', verification?.id || 'N/A');
  drawPair(margin + 14, 646, 'Employment', verification?.employmentType || 'Salaried');
  drawPair(312, 646, 'Monthly Income', formatPdfAmount(verification?.monthlyIncome || 0, currency));
  drawPair(margin + 14, 626, 'Contact Email', customer?.email || 'demo@finovafinance.com');
  drawPair(312, 626, 'Loan Status', loan.status);

  // Section 2: Loan Terms
  drawText(margin, 584, '2. SANCTIONED LOAN TERMS & REPAYMENT', {
    bold: true,
    size: 11.5,
    color: [11, 31, 58],
  });
  drawRect(margin, 474, pageWidth - margin * 2, 98, {
    fill: [255, 255, 255],
    stroke: [226, 232, 240],
  });

  drawPair(margin + 14, 550, 'Loan Facility', loan.loanType);
  drawPair(312, 550, 'Principal Amount', formatPdfAmount(loan.amount, currency));
  drawPair(margin + 14, 530, 'Interest Rate', `${loan.interestRate}% per annum`);
  drawPair(312, 530, 'Tenure', `${loan.durationMonths} Monthly EMIs`);
  drawPair(margin + 14, 510, 'Monthly EMI', formatPdfAmount(loan.monthlyEmi, currency));
  drawPair(312, 510, 'Total Interest', formatPdfAmount(loan.totalInterest, currency));
  drawPair(margin + 14, 490, 'Total Payable', formatPdfAmount(loan.totalPayment, currency));
  drawPair(
    312,
    490,
    'FOIR Assessment',
    eligibility ? `${eligibility.projectedFoirPct}% (${eligibility.eligibilityStatus})` : 'Assessed'
  );

  // Section 3: Document Verification Checklist
  drawText(margin, 444, '3. DOCUMENT VERIFICATION RECORD', {
    bold: true,
    size: 11.5,
    color: [11, 31, 58],
  });

  const docs = verification?.documents || {};
  const docRows = [
    ['Identity Proof', docs.identityProof],
    ['Address Proof', docs.addressProof],
    ['Income Proof', docs.incomeProof],
  ];

  let docY = 422;
  docRows.forEach(([label, meta]) => {
    const status = meta?.status || 'Pending';
    const fileName = meta?.fileName || 'Sample demo file';
    drawText(margin + 10, docY, `- ${label}:`, { bold: true, size: 9.5, color: [15, 23, 42] });
    drawText(margin + 115, docY, `[${status}]`, { bold: true, size: 9.5, color: [13, 148, 136] });
    drawText(margin + 185, docY, `File: ${fileName}`, { size: 9.5, color: [71, 85, 105] });
    docY -= 19;
  });

  // Section 4: Terms & Notice
  drawText(margin, 336, '4. STANDARD COVENANTS & COMPLIANCE NOTICE', {
    bold: true,
    size: 11.5,
    color: [11, 31, 58],
  });

  const covenants = [
    '1. Repayment: The Borrower agrees to pay the scheduled Monthly EMI on or before each monthly due date.',
    '2. Delinquency: Unpaid installments past their due date are flagged as Overdue in the Finova Finance ledger.',
    '3. Portfolio Demo Notice: This loan sanction PDF is generated using dummy sample data for demonstration only.',
    '4. KYC Compliance Notice: Uploaded files do not constitute real identity verification. Real KYC requires authorized verification.',
  ];

  let covY = 314;
  covenants.forEach((line) => {
    wrapText(line, 86).forEach((wrappedLine) => {
      drawText(margin + 4, covY, wrappedLine, { size: 9, color: [71, 85, 105] });
      covY -= 14;
    });
    covY -= 4;
  });

  // Signatures
  drawLine(margin, 118, margin + 185, 118, [148, 163, 184]);
  drawLine(pageWidth - margin - 185, 118, pageWidth - margin, 118, [148, 163, 184]);

  drawText(margin, 102, 'Authorized Signatory', { bold: true, size: 9.5, color: [11, 31, 58] });
  drawText(margin, 88, 'Finova Finance Credit Committee', { size: 8.5, color: [100, 116, 139] });

  drawText(pageWidth - margin - 185, 102, 'Borrower Acceptance', {
    bold: true,
    size: 9.5,
    color: [11, 31, 58],
  });
  drawText(pageWidth - margin - 185, 88, `${loan.customerName} (${loan.customerId})`, {
    size: 8.5,
    color: [100, 116, 139],
  });

  const blob = buildPdfBlob(cmds);
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `Finova-Loan-Agreement-${loan.id}.pdf`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
