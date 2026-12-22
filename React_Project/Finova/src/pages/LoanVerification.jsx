import { useState, useMemo } from 'react';
import {
  FileCheck2,
  Upload,
  Search,
  Eye,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  ShieldAlert,
  FileDown,
  History,
  RefreshCw,
  Calculator,
  Sparkles,
  FileText,
  ArrowRight,
  Send,
} from 'lucide-react';
import { useFinance } from '../context/FinanceContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useDebounce } from '../hooks/useDebounce';
import {
  DOC_CATEGORIES,
  validateDocumentFile,
  containsSensitiveKycPattern,
  formatFileSize,
  calculateLoanEligibility,
  buildDummyDocumentPreviewUrl,
} from '../utils/verificationUtils';
import { generateLoanAgreementPdf } from '../utils/agreementPdfGenerator';
import { formatCurrency, formatDate } from '../utils/formatters';
import PageHeader from '../components/common/PageHeader';
import StatCard from '../components/common/StatCard';
import StatusBadge from '../components/common/StatusBadge';
import Modal from '../components/common/Modal';
import ConfirmDialog from '../components/common/ConfirmDialog';
import EmptyState from '../components/common/EmptyState';
import AvatarBadge from '../components/common/AvatarBadge';
import WorkflowStepper from '../components/common/WorkflowStepper';

export default function LoanVerification() {
  const {
    loans,
    customers,
    verifications,
    sessionPreviews,
    submitVerification,
    reviewDocument,
    resubmitDocument,
    forwardToVerificationTeam,
    completeVerificationAndReturn,
    approveLoan,
    rejectLoan,
    disburseLoan,
  } = useFinance();
  const { isAdmin, isVerifier, session, currency } = useAuth();
  const { showToast } = useToast();

  const [searchQuery, setSearchQuery] = useState('');
  const debouncedSearch = useDebounce(searchQuery, 200);
  const [statusFilter, setStatusFilter] = useState('All');

  // New / Submit Verification Modal state
  const [submitModalOpen, setSubmitModalOpen] = useState(false);
  const [formValues, setFormValues] = useState({
    loanId: '',
    employmentType: 'Salaried',
    employerName: '',
    monthlyIncome: '75000',
    existingCommitments: '10000',
    sampleRefCode: 'DEMO-ID-2026',
  });
  const [selectedFiles, setSelectedFiles] = useState({
    identityProof: null,
    addressProof: null,
    incomeProof: null,
  });
  const [formErrors, setFormErrors] = useState({});

  // Review / Detail Modal state
  const [activeVerificationId, setActiveVerificationId] = useState(null);
  const [previewTarget, setPreviewTarget] = useState(null);
  const [rejectingDocKey, setRejectingDocKey] = useState(null);
  const [docRejectionReason, setDocRejectionReason] = useState('');
  const [resubmitErrors, setResubmitErrors] = useState({});
  const [loanDecisionConfirm, setLoanDecisionConfirm] = useState(null);
  const [loanRejectReason, setLoanRejectReason] = useState(
    'Insufficient income eligibility or incomplete verification.'
  );

  const scopedVerifications = useMemo(() => {
    const base =
      isAdmin || isVerifier
        ? verifications
        : verifications.filter((v) => v.customerId === session?.id);

    const q = debouncedSearch.trim().toLowerCase();
    return base.filter((v) => {
      const matchesStatus = statusFilter === 'All' || v.overallStatus === statusFilter;
      const matchesQuery =
        !q ||
        v.id.toLowerCase().includes(q) ||
        v.loanId.toLowerCase().includes(q) ||
        v.applicantName.toLowerCase().includes(q) ||
        v.customerId.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [verifications, isAdmin, session, debouncedSearch, statusFilter]);

  const activeVerification = useMemo(
    () => verifications.find((v) => v.id === activeVerificationId) || null,
    [verifications, activeVerificationId]
  );

  const activeLoan = useMemo(
    () => (activeVerification ? loans.find((l) => l.id === activeVerification.loanId) : null),
    [activeVerification, loans]
  );

  const activeCustomer = useMemo(
    () =>
      activeVerification
        ? customers.find((c) => c.id === activeVerification.customerId)
        : null,
    [activeVerification, customers]
  );

  const activeEligibility = useMemo(() => {
    if (!activeVerification || !activeLoan) return null;
    return calculateLoanEligibility({
      monthlyIncome: activeVerification.monthlyIncome,
      existingCommitments: activeVerification.existingCommitments,
      requestedAmount: activeLoan.amount,
      interestRate: activeLoan.interestRate,
      durationMonths: activeLoan.durationMonths,
    });
  }, [activeVerification, activeLoan]);

  // Loans available for submitting verification
  const eligibleLoansForSubmission = useMemo(() => {
    const pool = isAdmin ? loans : loans.filter((l) => l.customerId === session?.id);
    return pool.filter((l) => l.status !== 'Rejected');
  }, [loans, isAdmin, session]);

  const selectedModalLoan = useMemo(
    () => loans.find((l) => l.id === formValues.loanId) || null,
    [loans, formValues.loanId]
  );

  const modalEligibility = useMemo(() => {
    if (!selectedModalLoan) return null;
    return calculateLoanEligibility({
      monthlyIncome: formValues.monthlyIncome,
      existingCommitments: formValues.existingCommitments,
      requestedAmount: selectedModalLoan.amount,
      interestRate: selectedModalLoan.interestRate,
      durationMonths: selectedModalLoan.durationMonths,
    });
  }, [selectedModalLoan, formValues.monthlyIncome, formValues.existingCommitments]);

  const summaryCounts = useMemo(() => {
    const pool =
      isAdmin || isVerifier
        ? verifications
        : verifications.filter((v) => v.customerId === session?.id);
    return {
      total: pool.length,
      pending: pool.filter((v) => v.overallStatus === 'Pending').length,
      actionRequired: pool.filter((v) => v.overallStatus === 'Action Required').length,
      verified: pool.filter((v) => v.overallStatus === 'Verified').length,
    };
  }, [verifications, isAdmin, session]);

  const openSubmitModal = () => {
    const defaultLoan =
      eligibleLoansForSubmission.find((l) => l.status === 'Pending') ||
      eligibleLoansForSubmission[0];
    setFormValues({
      loanId: defaultLoan?.id || '',
      employmentType: 'Salaried',
      employerName: 'Sample Tech Pvt Ltd',
      monthlyIncome: '75000',
      existingCommitments: '10000',
      sampleRefCode: `DEMO-ID-${Math.floor(1000 + Math.random() * 9000)}`,
    });
    setSelectedFiles({ identityProof: null, addressProof: null, incomeProof: null });
    setFormErrors({});
    setSubmitModalOpen(true);
  };

  const handleFileSelect = (docKey, file) => {
    if (!file) return;
    const fileErr = validateDocumentFile(file);
    if (fileErr) {
      setFormErrors((prev) => ({ ...prev, [docKey]: fileErr }));
      return;
    }
    if (containsSensitiveKycPattern(file.name)) {
      setFormErrors((prev) => ({
        ...prev,
        [docKey]: 'Filename appears to contain real Aadhaar/PAN/account digits. Use dummy filenames.',
      }));
      return;
    }
    setSelectedFiles((prev) => ({ ...prev, [docKey]: file }));
    setFormErrors((prev) => ({ ...prev, [docKey]: '' }));
  };

  const handleAttachDummyFiles = () => {
    const makeDummyFile = (name, type, content) =>
      new File([new Blob([content], { type })], name, { type });

    setSelectedFiles({
      identityProof: makeDummyFile(
        'dummy-identity-sample.png',
        'image/png',
        'DUMMY_IDENTITY_PORTFOLIO_DEMO'
      ),
      addressProof: makeDummyFile(
        'dummy-address-sample.pdf',
        'application/pdf',
        '%PDF-1.4 DUMMY ADDRESS SAMPLE'
      ),
      incomeProof: makeDummyFile(
        'dummy-income-sample.pdf',
        'application/pdf',
        '%PDF-1.4 DUMMY INCOME SAMPLE'
      ),
    });
    setFormErrors((prev) => ({
      ...prev,
      identityProof: '',
      addressProof: '',
      incomeProof: '',
    }));
    showToast('Attached 3 safe dummy sample documents for demonstration.', 'info');
  };

  const handleVerificationSubmit = (e) => {
    e.preventDefault();
    const errs = {};
    if (!formValues.loanId) errs.loanId = 'Please select a loan application.';
    if (!formValues.employerName.trim()) {
      errs.employerName = 'Sample employer or business name is required.';
    }
    if (containsSensitiveKycPattern(formValues.employerName)) {
      errs.employerName = 'Do not enter real Aadhaar, PAN, or bank numbers.';
    }
    if (!formValues.sampleRefCode.trim()) {
      errs.sampleRefCode = 'Enter a dummy reference code (e.g., DEMO-ID-1042).';
    } else if (containsSensitiveKycPattern(formValues.sampleRefCode)) {
      errs.sampleRefCode =
        'Blocked: Real Aadhaar, PAN, or bank account patterns are not permitted.';
    }
    const income = Number(formValues.monthlyIncome);
    if (!income || income <= 0) errs.monthlyIncome = 'Enter a valid monthly income.';
    const commit = Number(formValues.existingCommitments);
    if (Number.isNaN(commit) || commit < 0) {
      errs.existingCommitments = 'Existing commitments cannot be negative.';
    }

    const existingVer = verifications.find((v) => v.loanId === formValues.loanId);
    DOC_CATEGORIES.forEach(({ key, label }) => {
      if (!selectedFiles[key] && !existingVer?.documents?.[key]) {
        errs[key] = `Please upload a dummy ${label} (PDF, JPG, or PNG).`;
      }
    });

    if (Object.keys(errs).length > 0) {
      setFormErrors(errs);
      return;
    }

    const created = submitVerification(formValues, selectedFiles);
    showToast(`Verification case ${created.id} submitted successfully.`, 'success');
    setSubmitModalOpen(false);
    setActiveVerificationId(created.id);
  };

  const handleVerifyDoc = (docKey, docLabel) => {
    if (!activeVerification) return;
    reviewDocument({
      verificationId: activeVerification.id,
      docKey,
      docLabel,
      status: 'Verified',
      reviewerName: session?.name || 'Admin',
    });
    setRejectingDocKey(null);
    showToast(`${docLabel} marked as Verified.`, 'success');
  };

  const handleRejectDocSubmit = (docKey, docLabel) => {
    if (!activeVerification) return;
    if (!docRejectionReason.trim()) {
      showToast('Please provide a clear rejection reason.', 'error');
      return;
    }
    reviewDocument({
      verificationId: activeVerification.id,
      docKey,
      docLabel,
      status: 'Rejected',
      rejectionReason: docRejectionReason,
      reviewerName: session?.name || 'Admin',
    });
    setRejectingDocKey(null);
    setDocRejectionReason('');
    showToast(`${docLabel} rejected with feedback for resubmission.`, 'info');
  };

  const handleResubmitFile = (docKey, docLabel, file) => {
    if (!activeVerification || !file) return;
    const err = validateDocumentFile(file);
    if (err) {
      setResubmitErrors((prev) => ({ ...prev, [docKey]: err }));
      return;
    }
    if (containsSensitiveKycPattern(file.name)) {
      setResubmitErrors((prev) => ({
        ...prev,
        [docKey]: 'Filename looks like real KYC numbers. Use a dummy sample filename.',
      }));
      return;
    }
    setResubmitErrors((prev) => ({ ...prev, [docKey]: '' }));
    resubmitDocument({
      verificationId: activeVerification.id,
      docKey,
      docLabel,
      file,
      actorName: session?.name || activeVerification.applicantName,
    });
    showToast(`${docLabel} resubmitted and queued for Admin review.`, 'success');
  };

  const handleLoanDecision = () => {
    if (!loanDecisionConfirm || !activeLoan) return;
    if (loanDecisionConfirm === 'approve') {
      approveLoan(activeLoan.id, session?.name || 'Loan Officer / Admin');
      showToast(
        `Loan ${activeLoan.id} approved! Sanction Agreement PDF & Disbursement are now unlocked.`,
        'success'
      );
    } else if (loanDecisionConfirm === 'disburse') {
      disburseLoan(activeLoan.id);
      showToast(`Loan ${activeLoan.id} disbursed & activated with EMI schedule.`, 'success');
    } else {
      rejectLoan(activeLoan.id, loanRejectReason, session?.name || 'Loan Officer / Admin');
      showToast(`Loan ${activeLoan.id} rejected.`, 'info');
    }
    setLoanDecisionConfirm(null);
  };

  const handleDownloadAgreement = () => {
    if (!activeLoan || !activeVerification) return;
    generateLoanAgreementPdf({
      loan: activeLoan,
      customer: activeCustomer,
      verification: activeVerification,
      eligibility: activeEligibility,
      currency,
    });
    showToast(`Generated Finova-Loan-Agreement-${activeLoan.id}.pdf`, 'success');
  };

  const openDocumentPreview = (docCategory, docMeta) => {
    if (!activeVerification || !docMeta) return;
    const memKey = `${activeVerification.id}:${docCategory.key}`;
    const memoryUrl = sessionPreviews[memKey];
    const isPdf =
      docMeta.fileType === 'application/pdf' ||
      String(docMeta.fileName || '').toLowerCase().endsWith('.pdf');

    // Use real session memory URL only for non-demo user uploads; otherwise render safe synthetic demo preview
    const previewUrl =
      memoryUrl && !docMeta.isDemo
        ? memoryUrl
        : buildDummyDocumentPreviewUrl(docCategory.label, activeVerification, docMeta);

    setPreviewTarget({
      label: docCategory.label,
      meta: docMeta,
      previewUrl,
      isRealSessionPdf: Boolean(memoryUrl && !docMeta.isDemo && isPdf),
      isRealSessionImage: Boolean(memoryUrl && !docMeta.isDemo && !isPdf),
    });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Loan Verification & Documentation"
        subtitle="Collect applicant financial profiles, review dummy supporting documents, assess FOIR eligibility, and generate sanction PDFs."
        actions={
          !isVerifier && (
            <button
              type="button"
              onClick={openSubmitModal}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-teal-600 to-teal-500 hover:from-teal-700 hover:to-teal-600 text-white text-sm font-semibold shadow-md shadow-teal-600/20 transition-all cursor-pointer"
            >
              <Upload className="w-4 h-4" />
              <span>Submit Verification &amp; Docs</span>
            </button>
          )
        }
      />

      {/* Portfolio Demo & Compliance Disclaimer */}
      <div className="rounded-2xl border border-amber-200 bg-amber-50/80 px-5 py-3.5 flex items-start gap-3 text-xs text-amber-900">
        <ShieldAlert className="w-4.5 h-4.5 text-amber-600 shrink-0 mt-0.5" />
        <div className="leading-relaxed">
          <span className="font-bold">Demo &amp; Data Protection Notice:</span> Upload only
          dummy sample documents (PDF, JPG, PNG up to 5 MB). Do{' '}
          <span className="font-semibold">not</span> enter or store real Aadhaar, PAN, or
          bank account numbers. Document uploads are simulated for portfolio demonstration
          only and do not perform official identity or KYC verification.
        </div>
      </div>

      {/* Summary KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Verification Cases"
          value={summaryCounts.total}
          subtitle="Total submitted packages"
          icon={FileCheck2}
          accent="navy"
        />
        <StatCard
          title="Pending Review"
          value={summaryCounts.pending}
          subtitle="Awaiting document check"
          icon={AlertTriangle}
          accent="amber"
        />
        <StatCard
          title="Action Required"
          value={summaryCounts.actionRequired}
          subtitle="Rejected doc awaiting resubmit"
          icon={XCircle}
          accent="rose"
        />
        <StatCard
          title="Fully Verified"
          value={summaryCounts.verified}
          subtitle="All 3 documents verified"
          icon={CheckCircle2}
          accent="teal"
        />
      </div>

      {/* Search & Status Filters */}
      <div className="finova-card rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by verification ID, loan ID, or applicant..."
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-teal-500"
          />
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {['All', 'Pending', 'Action Required', 'Verified'].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                statusFilter === st
                  ? 'bg-navy-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Verification Cases Table */}
      {scopedVerifications.length === 0 ? (
        <EmptyState
          icon={FileCheck2}
          title="No verification cases found"
          description="Submit customer financial details and dummy documents to begin verification."
          action={
            <button
              type="button"
              onClick={openSubmitModal}
              className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold cursor-pointer"
            >
              + Submit Verification
            </button>
          }
        />
      ) : (
        <div className="finova-card rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="py-3.5 px-5">Case / Loan ID</th>
                  <th className="py-3.5 px-5">Applicant</th>
                  <th className="py-3.5 px-5">Income / Commitments</th>
                  <th className="py-3.5 px-5">Eligibility</th>
                  <th className="py-3.5 px-5">Documents (ID / Addr / Inc)</th>
                  <th className="py-3.5 px-5">Verification</th>
                  <th className="py-3.5 px-5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {scopedVerifications.map((ver) => {
                  const linkedLoan = loans.find((l) => l.id === ver.loanId);
                  const elig = linkedLoan
                    ? calculateLoanEligibility({
                        monthlyIncome: ver.monthlyIncome,
                        existingCommitments: ver.existingCommitments,
                        requestedAmount: linkedLoan.amount,
                        interestRate: linkedLoan.interestRate,
                        durationMonths: linkedLoan.durationMonths,
                      })
                    : null;

                  return (
                    <tr key={ver.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3.5 px-5 whitespace-nowrap">
                        <p className="font-mono text-xs font-bold text-navy-900">{ver.id}</p>
                        <p className="text-[11px] font-mono text-teal-700">
                          {ver.loanId} • {linkedLoan?.workflowStage || linkedLoan?.status || 'N/A'}
                        </p>
                      </td>
                      <td className="py-3.5 px-5">
                        <div className="flex items-center gap-2.5">
                          <AvatarBadge name={ver.applicantName} size="sm" />
                          <div>
                            <p className="font-semibold text-navy-900">{ver.applicantName}</p>
                            <p className="text-[11px] text-slate-500">
                              {ver.employmentType} • {ver.sampleRefCode}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-5 whitespace-nowrap">
                        <p className="text-xs font-bold text-navy-900 tabular-nums">
                          {formatCurrency(ver.monthlyIncome, currency)}/mo
                        </p>
                        <p className="text-[11px] text-slate-500 tabular-nums">
                          Commitments: {formatCurrency(ver.existingCommitments, currency)}
                        </p>
                      </td>
                      <td className="py-3.5 px-5 whitespace-nowrap">
                        {elig ? (
                          <div className="space-y-1">
                            <StatusBadge status={elig.eligibilityStatus} />
                            <p className="text-[11px] text-slate-500 tabular-nums">
                              FOIR: {elig.projectedFoirPct}%
                            </p>
                          </div>
                        ) : (
                          '—'
                        )}
                      </td>
                      <td className="py-3.5 px-5">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          {DOC_CATEGORIES.map((cat) => {
                            const st = ver.documents?.[cat.key]?.status || 'Pending';
                            const tone =
                              st === 'Verified'
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                : st === 'Rejected'
                                  ? 'bg-rose-50 text-rose-700 border-rose-200'
                                  : 'bg-amber-50 text-amber-700 border-amber-200';
                            const short =
                              cat.key === 'identityProof'
                                ? 'ID'
                                : cat.key === 'addressProof'
                                  ? 'Addr'
                                  : 'Inc';
                            return (
                              <span
                                key={cat.key}
                                className={`px-2 py-0.5 rounded-md text-[11px] font-semibold border ${tone}`}
                              >
                                {short}: {st}
                              </span>
                            );
                          })}
                        </div>
                      </td>
                      <td className="py-3.5 px-5 whitespace-nowrap">
                        <StatusBadge status={ver.overallStatus} />
                      </td>
                      <td className="py-3.5 px-5 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => {
                            setActiveVerificationId(ver.id);
                            setRejectingDocKey(null);
                            setResubmitErrors({});
                          }}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-navy-900 hover:bg-navy-800 text-white text-xs font-semibold transition-colors cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5 text-teal-300" />
                          <span>{isAdmin || isVerifier ? 'Review' : 'Details'}</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Submit Verification & Upload Modal */}
      <Modal
        isOpen={submitModalOpen}
        onClose={() => setSubmitModalOpen(false)}
        title="Submit Loan Verification & Documents"
        subtitle="Provide sample financial details and dummy proof documents (PDF, JPG, PNG • Max 5 MB)."
        maxWidth="max-w-3xl"
      >
        <form onSubmit={handleVerificationSubmit} noValidate className="space-y-5">
          <div className="rounded-xl bg-amber-50 border border-amber-200 px-4 py-2.5 text-xs text-amber-900 flex items-center justify-between gap-3 flex-wrap">
            <span>
              Use dummy sample details only (do not enter real Aadhaar, PAN, or bank numbers).
            </span>
            <button
              type="button"
              onClick={handleAttachDummyFiles}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-navy-900 text-white text-[11px] font-semibold hover:bg-navy-800 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-teal-300" />
              Attach Sample Dummy Files
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Loan Application *
              </label>
              <select
                value={formValues.loanId}
                onChange={(e) => {
                  setFormValues((p) => ({ ...p, loanId: e.target.value }));
                  setFormErrors((p) => ({ ...p, loanId: '' }));
                }}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-teal-500"
              >
                <option value="">Select loan application...</option>
                {eligibleLoansForSubmission.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.id} — {l.customerName} ({formatCurrency(l.amount, currency)} • {l.status})
                  </option>
                ))}
              </select>
              {formErrors.loanId && (
                <p className="mt-1 text-xs text-rose-600">{formErrors.loanId}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Dummy Reference Code *
              </label>
              <input
                type="text"
                value={formValues.sampleRefCode}
                onChange={(e) => {
                  setFormValues((p) => ({ ...p, sampleRefCode: e.target.value }));
                  setFormErrors((p) => ({ ...p, sampleRefCode: '' }));
                }}
                placeholder="DEMO-ID-1042"
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm font-mono focus:outline-none focus:border-teal-500"
              />
              {formErrors.sampleRefCode && (
                <p className="mt-1 text-xs text-rose-600">{formErrors.sampleRefCode}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Employment Type *
              </label>
              <select
                value={formValues.employmentType}
                onChange={(e) =>
                  setFormValues((p) => ({ ...p, employmentType: e.target.value }))
                }
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-teal-500"
              >
                <option value="Salaried">Salaried</option>
                <option value="Self-Employed">Self-Employed</option>
                <option value="Business Owner">Business Owner</option>
                <option value="Student">Student</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Employer / Business *
              </label>
              <input
                type="text"
                value={formValues.employerName}
                onChange={(e) => {
                  setFormValues((p) => ({ ...p, employerName: e.target.value }));
                  setFormErrors((p) => ({ ...p, employerName: '' }));
                }}
                placeholder="Sample Org Ltd"
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-teal-500"
              />
              {formErrors.employerName && (
                <p className="mt-1 text-xs text-rose-600">{formErrors.employerName}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Monthly Net Income *
              </label>
              <input
                type="number"
                min="1000"
                step="500"
                value={formValues.monthlyIncome}
                onChange={(e) => {
                  setFormValues((p) => ({ ...p, monthlyIncome: e.target.value }));
                  setFormErrors((p) => ({ ...p, monthlyIncome: '' }));
                }}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm tabular-nums focus:outline-none focus:border-teal-500"
              />
              {formErrors.monthlyIncome && (
                <p className="mt-1 text-xs text-rose-600">{formErrors.monthlyIncome}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Existing EMIs / Mo *
              </label>
              <input
                type="number"
                min="0"
                step="500"
                value={formValues.existingCommitments}
                onChange={(e) => {
                  setFormValues((p) => ({ ...p, existingCommitments: e.target.value }));
                  setFormErrors((p) => ({ ...p, existingCommitments: '' }));
                }}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm tabular-nums focus:outline-none focus:border-teal-500"
              />
              {formErrors.existingCommitments && (
                <p className="mt-1 text-xs text-rose-600">
                  {formErrors.existingCommitments}
                </p>
              )}
            </div>
          </div>

          {/* Live Eligibility Calculator Preview */}
          {modalEligibility && selectedModalLoan && (
            <div className="rounded-2xl bg-navy-900 text-white p-4">
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-teal-300">
                  <Calculator className="w-4 h-4" />
                  Live Loan Eligibility Assessment (50% FOIR)
                </span>
                <StatusBadge status={modalEligibility.eligibilityStatus} />
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div>
                  <p className="text-slate-400">Requested EMI</p>
                  <p className="text-sm font-bold text-white tabular-nums mt-0.5">
                    {formatCurrency(modalEligibility.requestedEmi, currency)}
                  </p>
                </div>
                <div>
                  <p className="text-slate-400">Available EMI Cap</p>
                  <p className="text-sm font-bold text-teal-300 tabular-nums mt-0.5">
                    {formatCurrency(modalEligibility.availableEmiCapacity, currency)}
                  </p>
                </div>
                <div>
                  <p className="text-slate-400">Max Eligible Loan</p>
                  <p className="text-sm font-bold text-white tabular-nums mt-0.5">
                    {formatCurrency(modalEligibility.maxEligibleLoanAmount, currency)}
                  </p>
                </div>
                <div>
                  <p className="text-slate-400">Projected FOIR</p>
                  <p className="text-sm font-bold text-white tabular-nums mt-0.5">
                    {modalEligibility.projectedFoirPct}%
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* 3 Document Upload Dropboxes */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {DOC_CATEGORIES.map((cat) => {
              const file = selectedFiles[cat.key];
              return (
                <div
                  key={cat.key}
                  className={`rounded-2xl border p-4 transition-colors ${
                    formErrors[cat.key]
                      ? 'border-rose-300 bg-rose-50/40'
                      : file
                        ? 'border-teal-300 bg-teal-50/30'
                        : 'border-slate-200 bg-slate-50/50'
                  }`}
                >
                  <p className="text-xs font-bold text-navy-900">{cat.label} *</p>
                  <p className="text-[11px] text-slate-500 mt-0.5">{cat.hint}</p>

                  <label className="mt-3 flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-dashed border-slate-300 bg-white hover:border-teal-500 text-xs font-semibold text-navy-900 cursor-pointer transition-colors">
                    <Upload className="w-3.5 h-3.5 text-teal-600" />
                    <span>{file ? 'Replace File' : 'Choose File'}</span>
                    <input
                      type="file"
                      accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
                      className="hidden"
                      onChange={(e) => handleFileSelect(cat.key, e.target.files?.[0])}
                    />
                  </label>

                  {file && (
                    <p className="mt-2 text-[11px] font-medium text-teal-800 truncate">
                      {file.name} ({formatFileSize(file.size)})
                    </p>
                  )}
                  {formErrors[cat.key] && (
                    <p className="mt-2 text-[11px] text-rose-600 font-medium">
                      {formErrors[cat.key]}
                    </p>
                  )}
                </div>
              );
            })}
          </div>

          <div className="pt-3 flex justify-end gap-3 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setSubmitModalOpen(false)}
              className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl text-sm font-semibold text-white bg-teal-600 hover:bg-teal-700 cursor-pointer"
            >
              Submit Verification Package
            </button>
          </div>
        </form>
      </Modal>

      {/* Review & Details Modal */}
      <Modal
        isOpen={Boolean(activeVerification)}
        onClose={() => setActiveVerificationId(null)}
        title={`Verification Case — ${activeVerification?.id}`}
        subtitle={`${activeVerification?.applicantName} • Linked Loan ${activeVerification?.loanId}`}
        maxWidth="max-w-4xl"
      >
        {activeVerification && (
          <div className="space-y-6">
            {/* Live 5-Step Workflow Progress */}
            {activeLoan && (
              <div className="p-4 rounded-2xl bg-white border border-slate-200">
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    2-Side Processing Pipeline
                  </span>
                  <StatusBadge status={activeLoan.workflowStage || activeLoan.status} />
                </div>
                <WorkflowStepper stage={activeLoan.workflowStage || activeLoan.status} compact />
              </div>
            )}

            {/* Top Status & Action Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-200">
              <div className="flex items-center gap-3">
                <AvatarBadge name={activeVerification.applicantName} size="lg" />
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h4 className="text-base font-bold text-navy-900">
                      {activeVerification.applicantName}
                    </h4>
                    <StatusBadge status={activeVerification.overallStatus} />
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {activeVerification.employmentType} at {activeVerification.employerName} •
                    Demo Ref: <span className="font-mono">{activeVerification.sampleRefCode}</span>
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                {activeLoan &&
                  (activeLoan.status === 'Approved' ||
                    activeLoan.status === 'Active' ||
                    activeLoan.status === 'Completed') && (
                    <button
                      type="button"
                      onClick={handleDownloadAgreement}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold shadow-sm cursor-pointer"
                    >
                      <FileDown className="w-4 h-4" />
                      <span>Download Loan Agreement PDF</span>
                    </button>
                  )}

                {isAdmin &&
                  activeLoan &&
                  (activeLoan.workflowStage || activeLoan.status) === 'Admin Intake' && (
                    <button
                      type="button"
                      onClick={() => {
                        forwardToVerificationTeam(
                          activeLoan.id,
                          session?.name || 'Admin / Loan Officer'
                        );
                        showToast(
                          `${activeLoan.id} forwarded to Verification Team!`,
                          'success'
                        );
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold cursor-pointer"
                    >
                      <ArrowRight className="w-3.5 h-3.5" />
                      <span>Forward to Verification Team</span>
                    </button>
                  )}

                {(isVerifier || isAdmin) &&
                  activeLoan &&
                  (activeLoan.workflowStage || activeLoan.status) === 'Verification Team' &&
                  activeVerification.overallStatus === 'Verified' && (
                    <button
                      type="button"
                      onClick={() => {
                        const ok = completeVerificationAndReturn(
                          activeVerification.id,
                          session?.name || 'Verification Officer'
                        );
                        if (ok) {
                          showToast(
                            `Verification complete! Returned ${activeLoan.id} to Loan Officer & Admin.`,
                            'success'
                          );
                        }
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-cyan-700 hover:bg-cyan-800 text-white text-xs font-semibold cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Return Verified Case to Loan Officer</span>
                    </button>
                  )}

                {isAdmin &&
                  activeLoan &&
                  (activeLoan.workflowStage || activeLoan.status) === 'Loan Officer Review' && (
                    <>
                      <button
                        type="button"
                        onClick={() => setLoanDecisionConfirm('approve')}
                        className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold cursor-pointer"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Approve Loan</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setLoanDecisionConfirm('reject')}
                        className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-semibold cursor-pointer"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        <span>Reject Loan</span>
                      </button>
                    </>
                  )}

                {isAdmin && activeLoan && activeLoan.status === 'Approved' && (
                  <button
                    type="button"
                    onClick={() => setLoanDecisionConfirm('disburse')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-xs font-semibold cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5 text-teal-300" />
                    <span>Disburse &amp; Activate</span>
                  </button>
                )}
              </div>
            </div>

            {/* Financial Eligibility Card */}
            {activeEligibility && activeLoan && (
              <div className="rounded-2xl border border-slate-200 p-5 bg-white">
                <div className="flex items-center justify-between gap-2 mb-4">
                  <div>
                    <h5 className="text-sm font-bold text-navy-900">
                      Loan Eligibility &amp; Income Commitments
                    </h5>
                    <p className="text-xs text-slate-500">
                      {activeLoan.loanType} ({formatCurrency(activeLoan.amount, currency)} •{' '}
                      {activeLoan.durationMonths} mos @ {activeLoan.interestRate}%)
                    </p>
                  </div>
                  <StatusBadge status={activeEligibility.eligibilityStatus} />
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs">
                  <div className="p-3 rounded-xl bg-slate-50">
                    <p className="text-slate-500">Monthly Income</p>
                    <p className="text-sm font-bold text-navy-900 tabular-nums mt-0.5">
                      {formatCurrency(activeEligibility.monthlyIncome, currency)}
                    </p>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50">
                    <p className="text-slate-500">Existing EMIs</p>
                    <p className="text-sm font-bold text-navy-900 tabular-nums mt-0.5">
                      {formatCurrency(activeEligibility.existingCommitments, currency)}
                    </p>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50">
                    <p className="text-slate-500">Requested EMI</p>
                    <p className="text-sm font-bold text-teal-700 tabular-nums mt-0.5">
                      {formatCurrency(activeEligibility.requestedEmi, currency)}
                    </p>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50">
                    <p className="text-slate-500">Max Eligible Loan</p>
                    <p className="text-sm font-bold text-navy-900 tabular-nums mt-0.5">
                      {formatCurrency(activeEligibility.maxEligibleLoanAmount, currency)}
                    </p>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50">
                    <p className="text-slate-500">Projected FOIR</p>
                    <p className="text-sm font-bold text-navy-900 tabular-nums mt-0.5">
                      {activeEligibility.projectedFoirPct}% / 50%
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* 3 Individual Documents */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <h5 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Submitted Verification Documents
                </h5>
                <span className="text-[11px] text-slate-500">
                  Demo verification only — not an authorized KYC check
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {DOC_CATEGORIES.map((cat) => {
                  const docMeta = activeVerification.documents?.[cat.key];
                  const status = docMeta?.status || 'Pending';

                  return (
                    <div
                      key={cat.key}
                      className="rounded-2xl border border-slate-200 p-4 flex flex-col justify-between bg-white"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <FileText className="w-4 h-4 text-teal-600 shrink-0" />
                            <h6 className="text-sm font-bold text-navy-900">{cat.label}</h6>
                          </div>
                          <StatusBadge status={status} />
                        </div>

                        <p className="mt-2.5 text-xs font-mono text-slate-700 truncate">
                          {docMeta?.fileName || 'No file uploaded'}
                        </p>
                        <p className="text-[11px] text-slate-400 mt-0.5">
                          {formatFileSize(docMeta?.fileSize)} • Uploaded{' '}
                          {formatDate(docMeta?.uploadedAt)}
                        </p>

                        {status === 'Rejected' && docMeta?.rejectionReason && (
                          <div className="mt-3 p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-[11px] text-rose-800">
                            <span className="font-bold">Rejection Reason:</span>{' '}
                            {docMeta.rejectionReason}
                          </div>
                        )}
                      </div>

                      <div className="mt-4 pt-3 border-t border-slate-100 space-y-2">
                        <button
                          type="button"
                          onClick={() => openDocumentPreview(cat, docMeta)}
                          className="w-full py-1.5 px-3 rounded-lg bg-slate-100 hover:bg-slate-200 text-navy-900 text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Preview Document</span>
                        </button>

                        {(isVerifier || isAdmin) && (
                          <div className="grid grid-cols-2 gap-1.5">
                            <button
                              type="button"
                              disabled={status === 'Verified'}
                              onClick={() => handleVerifyDoc(cat.key, cat.label)}
                              className="py-1.5 px-2 rounded-lg bg-emerald-50 hover:bg-emerald-100 disabled:opacity-50 text-emerald-700 text-xs font-semibold cursor-pointer"
                            >
                              Verify
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setRejectingDocKey(cat.key);
                                setDocRejectionReason(docMeta?.rejectionReason || '');
                              }}
                              className="py-1.5 px-2 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold cursor-pointer"
                            >
                              Reject
                            </button>
                          </div>
                        )}

                        {(isVerifier || isAdmin) && rejectingDocKey === cat.key && (
                          <div className="space-y-2 pt-2">
                            <input
                              type="text"
                              value={docRejectionReason}
                              onChange={(e) => setDocRejectionReason(e.target.value)}
                              placeholder="Enter rejection reason..."
                              className="w-full px-2.5 py-1.5 rounded-lg border border-rose-300 text-xs focus:outline-none"
                            />
                            <div className="flex gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleRejectDocSubmit(cat.key, cat.label)}
                                className="flex-1 py-1 rounded-lg bg-rose-600 text-white text-[11px] font-semibold cursor-pointer"
                              >
                                Confirm Reject
                              </button>
                              <button
                                type="button"
                                onClick={() => setRejectingDocKey(null)}
                                className="px-2 py-1 rounded-lg bg-slate-100 text-slate-600 text-[11px] font-semibold cursor-pointer"
                              >
                                Cancel
                              </button>
                            </div>
                          </div>
                        )}

                        {status === 'Rejected' && (
                          <div>
                            <label className="w-full py-1.5 px-3 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer">
                              <RefreshCw className="w-3.5 h-3.5" />
                              <span>Resubmit {cat.label}</span>
                              <input
                                type="file"
                                accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
                                className="hidden"
                                onChange={(e) =>
                                  handleResubmitFile(
                                    cat.key,
                                    cat.label,
                                    e.target.files?.[0]
                                  )
                                }
                              />
                            </label>
                            {resubmitErrors[cat.key] && (
                              <p className="mt-1 text-[11px] text-rose-600">
                                {resubmitErrors[cat.key]}
                              </p>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Complete Verification History */}
            <div className="rounded-2xl border border-slate-200 p-5 bg-slate-50/50">
              <div className="flex items-center gap-2 mb-3">
                <History className="w-4 h-4 text-navy-900" />
                <h5 className="text-xs font-bold uppercase tracking-wider text-slate-600">
                  Verification Audit History ({activeVerification.history?.length || 0})
                </h5>
              </div>
              <div className="space-y-2.5 max-h-48 overflow-y-auto pr-1">
                {[...(activeVerification.history || [])].reverse().map((entry) => (
                  <div
                    key={entry.id}
                    className="flex items-start justify-between gap-3 bg-white rounded-xl border border-slate-200/70 px-3.5 py-2.5 text-xs"
                  >
                    <div>
                      <p className="font-semibold text-navy-900">{entry.action}</p>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        By {entry.actor} • {entry.timestamp}
                      </p>
                    </div>
                    <StatusBadge status={entry.status} />
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Document Preview Modal */}
      <Modal
        isOpen={Boolean(previewTarget)}
        onClose={() => setPreviewTarget(null)}
        title={`Document Preview — ${previewTarget?.label}`}
        subtitle={`${previewTarget?.meta?.fileName} (${formatFileSize(
          previewTarget?.meta?.fileSize
        )})`}
        maxWidth="max-w-3xl"
      >
        {previewTarget && (
          <div className="space-y-4">
            <div className="rounded-2xl border border-slate-200 overflow-hidden bg-slate-100 flex items-center justify-center min-h-[340px]">
              {previewTarget.isRealSessionPdf ? (
                <iframe
                  title={previewTarget.label}
                  src={previewTarget.previewUrl}
                  className="w-full h-[460px] border-0"
                />
              ) : (
                <img
                  src={previewTarget.previewUrl}
                  alt={`${previewTarget.label} preview`}
                  className="max-h-[460px] w-full object-contain"
                />
              )}
            </div>
            <p className="text-xs text-slate-500 text-center">
              Session-protected preview. Uploaded files are not persisted to LocalStorage.
            </p>
          </div>
        )}
      </Modal>

      {/* Loan Approve / Reject / Disburse Confirmation Dialog */}
      <ConfirmDialog
        isOpen={Boolean(loanDecisionConfirm)}
        onClose={() => setLoanDecisionConfirm(null)}
        onConfirm={handleLoanDecision}
        title={
          loanDecisionConfirm === 'approve'
            ? 'Approve Loan Application'
            : loanDecisionConfirm === 'disburse'
              ? 'Disburse & Activate Loan'
              : 'Reject Loan Application'
        }
        message={
          loanDecisionConfirm === 'approve'
            ? `Verification Team has verified all proofs. Approve loan ${activeLoan?.id} for ${activeLoan?.customerName} (${formatCurrency(
                activeLoan?.amount,
                currency
              )})?`
            : loanDecisionConfirm === 'disburse'
              ? `Disburse ${formatCurrency(activeLoan?.amount, currency)} for ${activeLoan?.id} and generate its ${activeLoan?.durationMonths}-month EMI schedule?`
              : `Reject loan ${activeLoan?.id} for ${activeLoan?.customerName}? Reason: "${loanRejectReason}"`
        }
        confirmText={
          loanDecisionConfirm === 'approve'
            ? 'Approve Loan'
            : loanDecisionConfirm === 'disburse'
              ? 'Disburse Now'
              : 'Reject Loan'
        }
        variant={loanDecisionConfirm === 'reject' ? 'danger' : 'primary'}
      />
    </div>
  );
}
