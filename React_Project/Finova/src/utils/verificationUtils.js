import { calculateEmiDetails } from './emiCalculator.js';

export const ALLOWED_DOC_TYPES = ['application/pdf', 'image/jpeg', 'image/png'];
export const ALLOWED_DOC_EXTENSIONS = ['.pdf', '.jpg', '.jpeg', '.png'];
export const MAX_DOC_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

export const DOC_CATEGORIES = [
  {
    key: 'identityProof',
    label: 'Identity Proof',
    hint: 'Dummy sample ID card (PDF, JPG, PNG • Max 5 MB)',
  },
  {
    key: 'addressProof',
    label: 'Address Proof',
    hint: 'Dummy utility bill or lease sample (PDF, JPG, PNG • Max 5 MB)',
  },
  {
    key: 'incomeProof',
    label: 'Income Proof',
    hint: 'Dummy salary slip or statement (PDF, JPG, PNG • Max 5 MB)',
  },
];

/**
 * Validates file type (PDF, JPG, PNG) and file size (<= 5 MB).
 */
export function validateDocumentFile(file) {
  if (!file) return 'Please select a file to upload.';

  const lowerName = (file.name || '').toLowerCase();
  const hasValidExt = ALLOWED_DOC_EXTENSIONS.some((ext) => lowerName.endsWith(ext));
  const hasValidMime = ALLOWED_DOC_TYPES.includes(file.type);

  if (!hasValidExt && !hasValidMime) {
    return 'Unsupported file format. Only PDF, JPG, and PNG files are allowed.';
  }

  if (file.size <= 0) {
    return 'The selected file is empty.';
  }

  if (file.size > MAX_DOC_SIZE_BYTES) {
    return 'File exceeds the 5 MB maximum upload limit.';
  }

  return '';
}

/**
 * Guards against storing real Aadhaar, PAN, or bank account numbers in LocalStorage.
 */
export function containsSensitiveKycPattern(value) {
  if (!value) return false;
  const text = String(value).trim();
  const aadhaarRegex = /\b\d{4}[\s-]?\d{4}[\s-]?\d{4}\b/;
  const panRegex = /\b[A-Z]{5}\d{4}[A-Z]\b/i;
  const bankAccRegex = /\b\d{11,18}\b/;
  return aadhaarRegex.test(text) || panRegex.test(text) || bankAccRegex.test(text);
}

export function formatFileSize(bytes) {
  const num = Number(bytes) || 0;
  if (num < 1024) return `${num} B`;
  if (num < 1024 * 1024) return `${(num / 1024).toFixed(1)} KB`;
  return `${(num / (1024 * 1024)).toFixed(2)} MB`;
}

/**
 * Calculates loan eligibility using a 50% Fixed Obligation to Income Ratio (FOIR).
 */
export function calculateLoanEligibility({
  monthlyIncome,
  existingCommitments,
  requestedAmount,
  interestRate,
  durationMonths,
}) {
  const income = Math.max(0, Number(monthlyIncome) || 0);
  const commitments = Math.max(0, Number(existingCommitments) || 0);
  const principal = Math.max(0, Number(requestedAmount) || 0);
  const rate = Math.max(0, Number(interestRate) || 0);
  const months = Math.max(1, Number(durationMonths) || 12);

  const disposableIncome = Math.max(0, income - commitments);
  const maxPermissibleTotalEmi = income * 0.5;
  const availableEmiCapacity = Math.max(0, maxPermissibleTotalEmi - commitments);

  const { monthlyEmi: requestedEmi } = calculateEmiDetails(principal, rate, months);

  const r = rate / 12 / 100;
  let maxEligibleLoanAmount = 0;
  if (availableEmiCapacity > 0) {
    if (r === 0) {
      maxEligibleLoanAmount = availableEmiCapacity * months;
    } else {
      const factor = Math.pow(1 + r, months);
      maxEligibleLoanAmount = availableEmiCapacity * ((factor - 1) / (r * factor));
    }
  }
  maxEligibleLoanAmount = Math.round(maxEligibleLoanAmount);

  const currentFoirPct = income > 0 ? Math.round((commitments / income) * 100) : 100;
  const projectedFoirPct =
    income > 0 ? Math.round(((commitments + requestedEmi) / income) * 100) : 100;

  let eligibilityStatus = 'Not Eligible';
  if (income > 0 && availableEmiCapacity >= requestedEmi && projectedFoirPct <= 50) {
    eligibilityStatus = 'Eligible';
  } else if (income > 0 && projectedFoirPct <= 60 && disposableIncome > requestedEmi) {
    eligibilityStatus = 'Review Required';
  }

  return {
    monthlyIncome: income,
    existingCommitments: commitments,
    disposableIncome: Math.round(disposableIncome),
    availableEmiCapacity: Math.round(availableEmiCapacity),
    requestedEmi: Math.round(requestedEmi),
    maxEligibleLoanAmount,
    currentFoirPct,
    projectedFoirPct,
    eligibilityStatus,
  };
}

/**
 * Generates a safe, non-sensitive synthetic SVG document preview for portfolio demos.
 */
export function buildDummyDocumentPreviewUrl(docCategoryLabel, verificationRecord, docMeta) {
  const safeName = String(verificationRecord?.applicantName || 'Sample Applicant').replace(
    /[<>&"']/g,
    ''
  );
  const safeId = String(verificationRecord?.id || 'FIN-VER-DEMO').replace(/[<>&"']/g, '');
  const safeFile = String(docMeta?.fileName || 'sample-document.pdf').replace(
    /[<>&"']/g,
    ''
  );
  const safeRef = String(verificationRecord?.sampleRefCode || 'DEMO-REF-001').replace(
    /[<>&"']/g,
    ''
  );

  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="760" height="460" viewBox="0 0 760 460">
      <defs>
        <linearGradient id="hdr" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#0B1F3A"/>
          <stop offset="100%" stop-color="#0D9488"/>
        </linearGradient>
      </defs>
      <rect width="760" height="460" rx="18" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="2"/>
      <rect x="0" y="0" width="760" height="84" rx="18" fill="url(#hdr)"/>
      <rect x="0" y="64" width="760" height="20" fill="url(#hdr)"/>
      <text x="34" y="38" fill="#FFFFFF" font-family="Arial, sans-serif" font-size="20" font-weight="bold">
        FINOVA FINANCE — DUMMY ${docCategoryLabel.toUpperCase()}
      </text>
      <text x="34" y="62" fill="#99F6E4" font-family="Arial, sans-serif" font-size="12" font-weight="bold">
        PORTFOLIO DEMONSTRATION DOCUMENT • NOT FOR REAL KYC USE
      </text>

      <rect x="34" y="112" width="692" height="250" rx="12" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="1.5"/>
      <text x="56" y="148" fill="#64748B" font-family="Arial, sans-serif" font-size="12" font-weight="bold">APPLICANT NAME (SAMPLE)</text>
      <text x="56" y="172" fill="#0B1F3A" font-family="Arial, sans-serif" font-size="18" font-weight="bold">${safeName}</text>

      <text x="410" y="148" fill="#64748B" font-family="Arial, sans-serif" font-size="12" font-weight="bold">VERIFICATION CASE ID</text>
      <text x="410" y="172" fill="#0D9488" font-family="monospace" font-size="16" font-weight="bold">${safeId}</text>

      <line x1="56" y1="196" x2="704" y2="196" stroke="#E2E8F0" stroke-width="1"/>

      <text x="56" y="230" fill="#64748B" font-family="Arial, sans-serif" font-size="12" font-weight="bold">DOCUMENT CATEGORY</text>
      <text x="56" y="252" fill="#0F172A" font-family="Arial, sans-serif" font-size="15" font-weight="bold">${docCategoryLabel}</text>

      <text x="410" y="230" fill="#64748B" font-family="Arial, sans-serif" font-size="12" font-weight="bold">DEMO REFERENCE CODE</text>
      <text x="410" y="252" fill="#0F172A" font-family="monospace" font-size="15" font-weight="bold">${safeRef}</text>

      <text x="56" y="298" fill="#64748B" font-family="Arial, sans-serif" font-size="12" font-weight="bold">UPLOADED FILE METADATA</text>
      <text x="56" y="320" fill="#334155" font-family="monospace" font-size="13">${safeFile} • ${formatFileSize(docMeta?.fileSize || 148200)}</text>

      <rect x="34" y="384" width="692" height="46" rx="10" fill="#FEF3C7" stroke="#FDE68A"/>
      <text x="54" y="412" fill="#92400E" font-family="Arial, sans-serif" font-size="12" font-weight="bold">
        NOTICE: Simulated dummy document preview. Real identity verification requires authorized KYC channels.
      </text>
    </svg>
  `;

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
