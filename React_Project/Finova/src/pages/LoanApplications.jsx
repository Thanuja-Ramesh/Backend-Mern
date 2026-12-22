import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Plus,
  Search,
  CheckCircle2,
  XCircle,
  Send,
  FileText,
  Calculator,
  FileDown,
  FileCheck2,
  ArrowRight,
  ArrowLeft,
  Upload,
  Sparkles,
  GitBranch,
} from 'lucide-react';
import { useFinance } from '../context/FinanceContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useDebounce } from '../hooks/useDebounce';
import { LOAN_TYPES, DEFAULT_RATES_BY_TYPE } from '../data/seedData';
import { calculateEmiDetails } from '../utils/emiCalculator';
import {
  DOC_CATEGORIES,
  validateDocumentFile,
  containsSensitiveKycPattern,
  formatFileSize,
  calculateLoanEligibility,
} from '../utils/verificationUtils';
import { generateLoanAgreementPdf } from '../utils/agreementPdfGenerator';
import { validateLoanForm } from '../utils/validators';
import { formatCurrency, formatDate } from '../utils/formatters';
import PageHeader from '../components/common/PageHeader';
import StatusBadge from '../components/common/StatusBadge';
import Modal from '../components/common/Modal';
import ConfirmDialog from '../components/common/ConfirmDialog';
import EmptyState from '../components/common/EmptyState';
import AvatarBadge from '../components/common/AvatarBadge';
import WorkflowStepper from '../components/common/WorkflowStepper';

export default function LoanApplications() {
  const {
    loans,
    customers,
    verifications,
    createLoanApplication,
    forwardToVerificationTeam,
    approveLoan,
    rejectLoan,
    disburseLoan,
  } = useFinance();
  const { isAdmin, isVerifier, session, currency } = useAuth();
  const { showToast } = useToast();

  const [searchQuery, setSearchQuery] = useState('');
  const debouncedSearch = useDebounce(searchQuery, 200);
  const [stageFilter, setStageFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');

  // 2-Step Application + Proof Submission Modal
  const [createOpen, setCreateOpen] = useState(false);
  const [wizardStep, setWizardStep] = useState(1);
  const [formValues, setFormValues] = useState({
    customerId: isAdmin ? '' : session?.id || '',
    loanType: 'Personal Loan',
    amount: '15000',
    interestRate: String(DEFAULT_RATES_BY_TYPE['Personal Loan']),
    durationMonths: '24',
    purpose: '',
    employmentType: 'Salaried',
    employerName: 'Sample Tech Pvt Ltd',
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

  const [trackingLoan, setTrackingLoan] = useState(null);
  const [confirmAction, setConfirmAction] = useState(null);

  const activeCustomers = useMemo(
    () => customers.filter((c) => c.status === 'Active'),
    [customers]
  );

  const scopedLoans = useMemo(() => {
    const base =
      isAdmin || isVerifier
        ? loans
        : loans.filter((l) => l.customerId === session?.id);
    const q = debouncedSearch.trim().toLowerCase();

    return base.filter((l) => {
      const stage = l.workflowStage || l.status;
      const matchesStage = stageFilter === 'All' || stage === stageFilter;
      const matchesType = typeFilter === 'All' || l.loanType === typeFilter;
      const matchesQuery =
        !q ||
        l.id.toLowerCase().includes(q) ||
        l.customerName.toLowerCase().includes(q) ||
        l.customerId.toLowerCase().includes(q);
      return matchesStage && matchesType && matchesQuery;
    });
  }, [loans, isAdmin, isVerifier, session, debouncedSearch, stageFilter, typeFilter]);

  const liveEmiPreview = useMemo(
    () =>
      calculateEmiDetails(
        formValues.amount,
        formValues.interestRate,
        formValues.durationMonths
      ),
    [formValues.amount, formValues.interestRate, formValues.durationMonths]
  );

  const liveEligibilityPreview = useMemo(
    () =>
      calculateLoanEligibility({
        monthlyIncome: formValues.monthlyIncome,
        existingCommitments: formValues.existingCommitments,
        requestedAmount: formValues.amount,
        interestRate: formValues.interestRate,
        durationMonths: formValues.durationMonths,
      }),
    [
      formValues.monthlyIncome,
      formValues.existingCommitments,
      formValues.amount,
      formValues.interestRate,
      formValues.durationMonths,
    ]
  );

  const openCreateModal = () => {
    setWizardStep(1);
    setFormValues({
      customerId: isAdmin ? activeCustomers[0]?.id || '' : session?.id || '',
      loanType: 'Personal Loan',
      amount: '15000',
      interestRate: String(DEFAULT_RATES_BY_TYPE['Personal Loan']),
      durationMonths: '24',
      purpose: '',
      employmentType: 'Salaried',
      employerName: 'Sample Tech Pvt Ltd',
      monthlyIncome: '75000',
      existingCommitments: '10000',
      sampleRefCode: `DEMO-ID-${Math.floor(1000 + Math.random() * 9000)}`,
    });
    setSelectedFiles({ identityProof: null, addressProof: null, incomeProof: null });
    setFormErrors({});
    setCreateOpen(true);
  };

  const handleFieldChange = (field, value) => {
    setFormValues((prev) => {
      const next = { ...prev, [field]: value };
      if (field === 'loanType' && DEFAULT_RATES_BY_TYPE[value]) {
        next.interestRate = String(DEFAULT_RATES_BY_TYPE[value]);
      }
      return next;
    });
    if (formErrors[field]) {
      setFormErrors((prev) => ({ ...prev, [field]: '' }));
    }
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
        [docKey]: 'Filename resembles real Aadhaar/PAN/bank numbers. Use dummy filenames.',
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
    showToast('Attached 3 dummy proof files for demonstration.', 'info');
  };

  const handleNextStep = () => {
    const step1Errors = validateLoanForm(formValues);
    if (Object.keys(step1Errors).length > 0) {
      setFormErrors(step1Errors);
      return;
    }
    setWizardStep(2);
  };

  const handleCreateSubmit = (e) => {
    e.preventDefault();
    const errs = validateLoanForm(formValues);

    if (!formValues.employerName.trim()) {
      errs.employerName = 'Sample employer or business name is required.';
    } else if (containsSensitiveKycPattern(formValues.employerName)) {
      errs.employerName = 'Do not enter real Aadhaar, PAN, or bank numbers.';
    }

    if (!formValues.sampleRefCode.trim()) {
      errs.sampleRefCode = 'Dummy reference code is required.';
    } else if (containsSensitiveKycPattern(formValues.sampleRefCode)) {
      errs.sampleRefCode = 'Blocked: Real Aadhaar, PAN, or bank numbers are not allowed.';
    }

    const income = Number(formValues.monthlyIncome);
    if (!income || income <= 0) errs.monthlyIncome = 'Monthly income must be > 0.';
    const commit = Number(formValues.existingCommitments);
    if (Number.isNaN(commit) || commit < 0) {
      errs.existingCommitments = 'Existing commitments cannot be negative.';
    }

    DOC_CATEGORIES.forEach(({ key, label }) => {
      if (!selectedFiles[key]) {
        errs[key] = `Please upload a dummy ${label} (PDF, JPG, PNG).`;
      }
    });

    if (Object.keys(errs).length > 0) {
      setFormErrors(errs);
      return;
    }

    const created = createLoanApplication(
      formValues,
      {
        employmentType: formValues.employmentType,
        employerName: formValues.employerName,
        monthlyIncome: formValues.monthlyIncome,
        existingCommitments: formValues.existingCommitments,
        sampleRefCode: formValues.sampleRefCode,
      },
      selectedFiles
    );
    showToast(
      `Loan ${created.id} & proof documents submitted to Admin Intake!`,
      'success'
    );
    setCreateOpen(false);
  };

  const executeConfirmedAction = () => {
    if (!confirmAction) return;
    const { type, loan } = confirmAction;
    if (type === 'forward') {
      forwardToVerificationTeam(loan.id, session?.name || 'Admin / Loan Officer');
      showToast(
        `Application ${loan.id} forwarded to Verification Team!`,
        'success'
      );
    } else if (type === 'approve') {
      approveLoan(loan.id, session?.name || 'Loan Officer / Admin');
      showToast(
        `Loan ${loan.id} approved! Sanction PDF & Disbursement are now unlocked.`,
        'success'
      );
    } else if (type === 'reject') {
      rejectLoan(
        loan.id,
        'Did not meet underwriting threshold',
        session?.name || 'Loan Officer / Admin'
      );
      showToast(`Loan ${loan.id} rejected.`, 'info');
    } else if (type === 'disburse') {
      disburseLoan(loan.id);
      showToast(`Loan ${loan.id} disbursed & activated with EMI schedule.`, 'success');
    }
    setConfirmAction(null);
  };

  const trackingVerification = useMemo(
    () =>
      trackingLoan
        ? verifications.find((v) => v.loanId === trackingLoan.id) || null
        : null,
    [trackingLoan, verifications]
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Loan Applications & Pipeline"
        subtitle={
          isAdmin
            ? 'Receive customer applications & proofs, forward to the Verification Team, then approve & disburse.'
            : isVerifier
              ? 'View loan applications across the pipeline and process verification tasks.'
              : 'Apply for a loan with supporting proof documents and track live approval stages.'
        }
        actions={
          !isVerifier && (
            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-teal-600 to-teal-500 hover:from-teal-700 hover:to-teal-600 text-white text-sm font-semibold shadow-md shadow-teal-600/20 cursor-pointer transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>New Loan Application + Proofs</span>
            </button>
          )
        }
      />

      {/* Search & Stage Filters */}
      <div className="finova-card rounded-2xl p-4 space-y-3">
        <div className="flex flex-col sm:flex-row gap-3 justify-between">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by loan ID or customer..."
              className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-teal-500"
            />
          </div>

          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="px-3.5 py-2 rounded-xl border border-slate-200 text-sm text-slate-700 focus:outline-none focus:border-teal-500"
          >
            <option value="All">All Loan Types</option>
            {LOAN_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap pt-1 border-t border-slate-100">
          {[
            'All',
            'Admin Intake',
            'Verification Team',
            'Loan Officer Review',
            'Approved',
            'Active',
            'Completed',
            'Rejected',
          ].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStageFilter(st)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                stageFilter === st
                  ? 'bg-navy-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Applications Table */}
      {scopedLoans.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No loan applications found"
          description="Adjust your filters or submit a new loan application with proof documents."
          action={
            !isVerifier && (
              <button
                type="button"
                onClick={openCreateModal}
                className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold cursor-pointer"
              >
                + New Loan Application
              </button>
            )
          }
        />
      ) : (
        <div className="finova-card rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="py-3.5 px-5">Loan ID</th>
                  <th className="py-3.5 px-5">Customer</th>
                  <th className="py-3.5 px-5">Type &amp; Terms</th>
                  <th className="py-3.5 px-5">Principal</th>
                  <th className="py-3.5 px-5">Monthly EMI</th>
                  <th className="py-3.5 px-5">Pipeline Stage</th>
                  <th className="py-3.5 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {scopedLoans.map((loan) => {
                  const stage = loan.workflowStage || loan.status;
                  return (
                    <tr key={loan.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3.5 px-5 whitespace-nowrap">
                        <p className="font-mono text-xs font-semibold text-navy-900">
                          {loan.id}
                        </p>
                        <p className="text-[11px] text-slate-400">
                          {formatDate(loan.applicationDate)}
                        </p>
                      </td>
                      <td className="py-3.5 px-5">
                        <div className="flex items-center gap-3">
                          <AvatarBadge name={loan.customerName} size="sm" />
                          <div>
                            <p className="font-semibold text-navy-900">{loan.customerName}</p>
                            <p className="text-xs font-mono text-slate-400">
                              {loan.customerId}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-5 whitespace-nowrap">
                        <p className="text-xs font-semibold text-slate-800">{loan.loanType}</p>
                        <p className="text-[11px] text-slate-500">
                          {loan.durationMonths} mos @ {loan.interestRate}%
                        </p>
                      </td>
                      <td className="py-3.5 px-5 font-bold text-navy-900 tabular-nums whitespace-nowrap">
                        {formatCurrency(loan.amount, currency)}
                      </td>
                      <td className="py-3.5 px-5 font-semibold text-teal-700 tabular-nums whitespace-nowrap">
                        {formatCurrency(loan.monthlyEmi, currency)}
                      </td>
                      <td className="py-3.5 px-5 whitespace-nowrap">
                        <StatusBadge status={stage} />
                      </td>
                      <td className="py-3.5 px-5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setTrackingLoan(loan)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold cursor-pointer"
                            title="Track Workflow Pipeline"
                          >
                            <GitBranch className="w-3.5 h-3.5" />
                            Track
                          </button>

                          {isAdmin && stage === 'Admin Intake' && (
                            <>
                              <button
                                type="button"
                                onClick={() =>
                                  setConfirmAction({ type: 'forward', loan })
                                }
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition-colors cursor-pointer"
                              >
                                <ArrowRight className="w-3.5 h-3.5" />
                                Forward to Verification
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setConfirmAction({ type: 'reject', loan })
                                }
                                className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold transition-colors cursor-pointer"
                              >
                                <XCircle className="w-3.5 h-3.5" />
                              </button>
                            </>
                          )}

                          {stage === 'Verification Team' && (
                            <Link
                              to="/loan-verification"
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-semibold transition-colors"
                            >
                              <FileCheck2 className="w-3.5 h-3.5" />
                              {isVerifier ? 'Verify Now' : 'In Verification'}
                            </Link>
                          )}

                          {isAdmin && stage === 'Loan Officer Review' && (
                            <>
                              <button
                                type="button"
                                onClick={() =>
                                  setConfirmAction({ type: 'approve', loan })
                                }
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold transition-colors cursor-pointer"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                Approve
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setConfirmAction({ type: 'reject', loan })
                                }
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold transition-colors cursor-pointer"
                              >
                                <XCircle className="w-3.5 h-3.5" />
                                Reject
                              </button>
                            </>
                          )}

                          {isAdmin && loan.status === 'Approved' && (
                            <button
                              type="button"
                              onClick={() =>
                                setConfirmAction({ type: 'disburse', loan })
                              }
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-navy-900 hover:bg-navy-800 text-white text-xs font-semibold transition-colors cursor-pointer"
                            >
                              <Send className="w-3.5 h-3.5" />
                              Disburse
                            </button>
                          )}

                          {(loan.status === 'Approved' ||
                            loan.status === 'Active' ||
                            loan.status === 'Completed') && (
                            <button
                              type="button"
                              onClick={() => {
                                const ver = verifications.find((v) => v.loanId === loan.id);
                                const cust = customers.find((c) => c.id === loan.customerId);
                                const elig = ver
                                  ? calculateLoanEligibility({
                                      monthlyIncome: ver.monthlyIncome,
                                      existingCommitments: ver.existingCommitments,
                                      requestedAmount: loan.amount,
                                      interestRate: loan.interestRate,
                                      durationMonths: loan.durationMonths,
                                    })
                                  : null;
                                generateLoanAgreementPdf({
                                  loan,
                                  customer: cust,
                                  verification: ver,
                                  eligibility: elig,
                                  currency,
                                });
                                showToast(
                                  `Downloaded Finova-Loan-Agreement-${loan.id}.pdf`,
                                  'success'
                                );
                              }}
                              title="Download Loan Agreement PDF"
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-teal-50 text-navy-900 hover:text-teal-700 text-xs font-semibold transition-colors cursor-pointer"
                            >
                              <FileDown className="w-3.5 h-3.5" />
                              PDF
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 2-Step Loan Application + Proof Upload Modal */}
      <Modal
        isOpen={createOpen}
        onClose={() => setCreateOpen(false)}
        title={`New Loan Application — Step ${wizardStep} of 2`}
        subtitle={
          wizardStep === 1
            ? 'Configure loan terms and preview your monthly EMI.'
            : 'Enter financial details and upload dummy Identity, Address, and Income proofs.'
        }
        maxWidth="max-w-3xl"
      >
        <div className="mb-5 flex items-center gap-2">
          <div
            className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold text-center border ${
              wizardStep === 1
                ? 'bg-navy-900 text-white border-navy-900'
                : 'bg-teal-50 text-teal-700 border-teal-200'
            }`}
          >
            1. Loan Details &amp; EMI
          </div>
          <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
          <div
            className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold text-center border ${
              wizardStep === 2
                ? 'bg-navy-900 text-white border-navy-900'
                : 'bg-slate-50 text-slate-500 border-slate-200'
            }`}
          >
            2. Financial Info &amp; Proof Uploads
          </div>
        </div>

        <form onSubmit={handleCreateSubmit} noValidate className="space-y-4">
          {wizardStep === 1 ? (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Applicant Customer *
                  </label>
                  {isAdmin ? (
                    <select
                      value={formValues.customerId}
                      onChange={(e) => handleFieldChange('customerId', e.target.value)}
                      className={`w-full px-3.5 py-2 rounded-xl border text-sm focus:outline-none focus:border-teal-500 ${
                        formErrors.customerId ? 'border-rose-400' : 'border-slate-200'
                      }`}
                    >
                      <option value="">Select active customer...</option>
                      {activeCustomers.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.fullName} ({c.id})
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      type="text"
                      readOnly
                      value={`${session?.name} (${session?.id})`}
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-100 text-slate-700 text-sm"
                    />
                  )}
                  {formErrors.customerId && (
                    <p className="mt-1 text-xs text-rose-600">{formErrors.customerId}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Loan Type *
                  </label>
                  <select
                    value={formValues.loanType}
                    onChange={(e) => handleFieldChange('loanType', e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-teal-500"
                  >
                    {LOAN_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Loan Amount *
                  </label>
                  <input
                    type="number"
                    min="500"
                    step="100"
                    value={formValues.amount}
                    onChange={(e) => handleFieldChange('amount', e.target.value)}
                    className={`w-full px-3.5 py-2 rounded-xl border text-sm tabular-nums focus:outline-none focus:border-teal-500 ${
                      formErrors.amount ? 'border-rose-400' : 'border-slate-200'
                    }`}
                  />
                  {formErrors.amount && (
                    <p className="mt-1 text-xs text-rose-600">{formErrors.amount}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Interest Rate (% p.a.) *
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="45"
                    step="0.1"
                    value={formValues.interestRate}
                    onChange={(e) => handleFieldChange('interestRate', e.target.value)}
                    className={`w-full px-3.5 py-2 rounded-xl border text-sm tabular-nums focus:outline-none focus:border-teal-500 ${
                      formErrors.interestRate ? 'border-rose-400' : 'border-slate-200'
                    }`}
                  />
                  {formErrors.interestRate && (
                    <p className="mt-1 text-xs text-rose-600">{formErrors.interestRate}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Duration (Months) *
                  </label>
                  <select
                    value={formValues.durationMonths}
                    onChange={(e) => handleFieldChange('durationMonths', e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-teal-500"
                  >
                    {[6, 12, 18, 24, 36, 48, 60, 84, 120].map((m) => (
                      <option key={m} value={m}>
                        {m} Months
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Purpose / Notes (Optional)
                </label>
                <input
                  type="text"
                  value={formValues.purpose}
                  onChange={(e) => handleFieldChange('purpose', e.target.value)}
                  placeholder="e.g., Business inventory expansion or tuition fees"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-teal-500"
                />
              </div>

              <div className="rounded-2xl bg-navy-900 text-white p-5">
                <div className="flex items-center gap-2 text-teal-300 text-xs font-semibold uppercase tracking-wider mb-3">
                  <Calculator className="w-4 h-4" />
                  <span>Live EMI Calculation Preview</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <p className="text-xs text-slate-400">Estimated Monthly EMI</p>
                    <p className="text-xl font-extrabold text-teal-300 tabular-nums mt-0.5">
                      {formatCurrency(liveEmiPreview.monthlyEmi, currency)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-400">Total Interest</p>
                    <p className="text-base font-bold text-white tabular-nums mt-0.5">
                      {formatCurrency(liveEmiPreview.totalInterest, currency)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-400">Total Repayment</p>
                    <p className="text-base font-bold text-white tabular-nums mt-0.5">
                      {formatCurrency(liveEmiPreview.totalPayment, currency)}
                    </p>
                  </div>
                </div>
              </div>

              <div className="pt-3 flex items-center justify-end gap-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setCreateOpen(false)}
                  className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleNextStep}
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl text-sm font-semibold text-white bg-teal-600 hover:bg-teal-700 cursor-pointer"
                >
                  <span>Next: Add Proofs &amp; Financial Info</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="rounded-xl bg-amber-50 border border-amber-200 px-4 py-2.5 text-xs text-amber-900 flex items-center justify-between gap-2 flex-wrap">
                <span>
                  Demo notice: Upload dummy sample proofs only (no real Aadhaar/PAN/bank numbers).
                </span>
                <button
                  type="button"
                  onClick={handleAttachDummyFiles}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-navy-900 text-white text-[11px] font-semibold hover:bg-navy-800 cursor-pointer"
                >
                  <Sparkles className="w-3 h-3 text-teal-300" />
                  Attach Sample Dummy Files
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Employment Type *
                  </label>
                  <select
                    value={formValues.employmentType}
                    onChange={(e) => handleFieldChange('employmentType', e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-teal-500"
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
                    onChange={(e) => handleFieldChange('employerName', e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-teal-500"
                  />
                  {formErrors.employerName && (
                    <p className="mt-1 text-[11px] text-rose-600">{formErrors.employerName}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Monthly Income *
                  </label>
                  <input
                    type="number"
                    min="1000"
                    step="500"
                    value={formValues.monthlyIncome}
                    onChange={(e) => handleFieldChange('monthlyIncome', e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm tabular-nums focus:outline-none focus:border-teal-500"
                  />
                  {formErrors.monthlyIncome && (
                    <p className="mt-1 text-[11px] text-rose-600">{formErrors.monthlyIncome}</p>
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
                    onChange={(e) =>
                      handleFieldChange('existingCommitments', e.target.value)
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm tabular-nums focus:outline-none focus:border-teal-500"
                  />
                  {formErrors.existingCommitments && (
                    <p className="mt-1 text-[11px] text-rose-600">
                      {formErrors.existingCommitments}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Dummy Reference Code *
                  </label>
                  <input
                    type="text"
                    value={formValues.sampleRefCode}
                    onChange={(e) => handleFieldChange('sampleRefCode', e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm font-mono focus:outline-none focus:border-teal-500"
                  />
                  {formErrors.sampleRefCode && (
                    <p className="mt-1 text-[11px] text-rose-600">{formErrors.sampleRefCode}</p>
                  )}
                </div>

                <div className="p-3 rounded-xl bg-navy-900 text-white flex items-center justify-between text-xs">
                  <div>
                    <p className="text-slate-400">Eligibility Check (50% FOIR)</p>
                    <p className="font-bold text-teal-300 tabular-nums mt-0.5">
                      FOIR {liveEligibilityPreview.projectedFoirPct}% • Max{' '}
                      {formatCurrency(liveEligibilityPreview.maxEligibleLoanAmount, currency)}
                    </p>
                  </div>
                  <StatusBadge status={liveEligibilityPreview.eligibilityStatus} />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {DOC_CATEGORIES.map((cat) => {
                  const file = selectedFiles[cat.key];
                  return (
                    <div
                      key={cat.key}
                      className={`rounded-2xl border p-3.5 ${
                        formErrors[cat.key]
                          ? 'border-rose-300 bg-rose-50/40'
                          : file
                            ? 'border-teal-300 bg-teal-50/30'
                            : 'border-slate-200 bg-slate-50/50'
                      }`}
                    >
                      <p className="text-xs font-bold text-navy-900">{cat.label} *</p>
                      <p className="text-[11px] text-slate-500 mt-0.5">{cat.hint}</p>
                      <label className="mt-2.5 flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl border border-dashed border-slate-300 bg-white hover:border-teal-500 text-xs font-semibold text-navy-900 cursor-pointer">
                        <Upload className="w-3.5 h-3.5 text-teal-600" />
                        <span>{file ? 'Replace File' : 'Upload File'}</span>
                        <input
                          type="file"
                          accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
                          className="hidden"
                          onChange={(e) => handleFileSelect(cat.key, e.target.files?.[0])}
                        />
                      </label>
                      {file && (
                        <p className="mt-1.5 text-[11px] text-teal-800 font-medium truncate">
                          {file.name} ({formatFileSize(file.size)})
                        </p>
                      )}
                      {formErrors[cat.key] && (
                        <p className="mt-1.5 text-[11px] text-rose-600">
                          {formErrors[cat.key]}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="pt-3 flex items-center justify-between gap-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setWizardStep(1)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Back</span>
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl text-sm font-semibold text-white bg-teal-600 hover:bg-teal-700 cursor-pointer"
                >
                  Submit Application &amp; Proofs
                </button>
              </div>
            </>
          )}
        </form>
      </Modal>

      {/* Track Workflow Pipeline Modal */}
      <Modal
        isOpen={Boolean(trackingLoan)}
        onClose={() => setTrackingLoan(null)}
        title={`Application Pipeline — ${trackingLoan?.id}`}
        subtitle={`${trackingLoan?.customerName} • ${trackingLoan?.loanType} (${formatCurrency(
          trackingLoan?.amount,
          currency
        )})`}
        maxWidth="max-w-3xl"
      >
        {trackingLoan && (
          <div className="space-y-5">
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
                Live Processing Stage
              </p>
              <WorkflowStepper stage={trackingLoan.workflowStage || trackingLoan.status} />
            </div>

            {trackingVerification ? (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h5 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Verification Audit History ({trackingVerification.id})
                  </h5>
                  <Link
                    to="/loan-verification"
                    className="text-xs font-semibold text-teal-700 hover:underline"
                  >
                    Open in Verification &amp; Docs →
                  </Link>
                </div>
                <div className="space-y-2 max-h-52 overflow-y-auto">
                  {[...(trackingVerification.history || [])].reverse().map((entry) => (
                    <div
                      key={entry.id}
                      className="flex items-start justify-between gap-3 p-3 rounded-xl border border-slate-200 text-xs bg-white"
                    >
                      <div>
                        <p className="font-semibold text-navy-900">{entry.action}</p>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                          {entry.actor} • {entry.timestamp}
                        </p>
                      </div>
                      <StatusBadge status={entry.status} />
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800 flex items-center justify-between">
                <span>No verification documents linked yet for this loan.</span>
                <Link
                  to="/loan-verification"
                  className="font-bold underline text-navy-900"
                >
                  Submit Proofs →
                </Link>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Confirmation Dialog for Forward / Approve / Reject / Disburse */}
      <ConfirmDialog
        isOpen={Boolean(confirmAction)}
        onClose={() => setConfirmAction(null)}
        onConfirm={executeConfirmedAction}
        title={
          confirmAction?.type === 'forward'
            ? 'Forward to Verification Team'
            : confirmAction?.type === 'approve'
              ? 'Approve Loan Application'
              : confirmAction?.type === 'reject'
                ? 'Reject Loan Application'
                : 'Disburse & Activate Loan'
        }
        message={
          confirmAction?.type === 'forward'
            ? `Forward ${confirmAction.loan.id} (${confirmAction.loan.customerName}) and its uploaded proofs to the Verification Team for document review?`
            : confirmAction?.type === 'approve'
              ? `Verification Team has verified all documents. Approve ${confirmAction.loan.id} for ${confirmAction.loan.customerName} (${formatCurrency(
                  confirmAction.loan.amount,
                  currency
                )})?`
              : confirmAction?.type === 'reject'
                ? `Reject loan application ${confirmAction?.loan?.id} from ${confirmAction?.loan?.customerName}?`
                : `Disburse ${formatCurrency(confirmAction?.loan?.amount, currency)} for ${confirmAction?.loan?.id} and generate its ${confirmAction?.loan?.durationMonths}-month EMI schedule?`
        }
        confirmText={
          confirmAction?.type === 'forward'
            ? 'Forward Now'
            : confirmAction?.type === 'approve'
              ? 'Approve Loan'
              : confirmAction?.type === 'reject'
                ? 'Reject Loan'
                : 'Disburse Now'
        }
        variant={confirmAction?.type === 'reject' ? 'danger' : 'primary'}
      />
    </div>
  );
}
