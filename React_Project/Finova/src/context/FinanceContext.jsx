import { createContext, useContext, useMemo, useCallback, useState } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import {
  INITIAL_CUSTOMERS,
  INITIAL_LOANS,
  INITIAL_EMI_SCHEDULES,
  INITIAL_TRANSACTIONS,
  INITIAL_VERIFICATIONS,
} from '../data/seedData';
import { calculateEmiDetails, generateEmiSchedule } from '../utils/emiCalculator';
import { generateUniqueId, toISODate } from '../utils/formatters';

const FinanceContext = createContext(null);

function nowTimestamp() {
  const d = new Date();
  const datePart = toISODate(d);
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${datePart} ${hh}:${mm}`;
}

function computeOverallVerificationStatus(documents) {
  const statuses = Object.values(documents || {}).map((d) => d?.status || 'Pending');
  if (statuses.some((s) => s === 'Rejected')) return 'Action Required';
  if (statuses.length > 0 && statuses.every((s) => s === 'Verified')) return 'Verified';
  return 'Pending';
}

export function FinanceProvider({ children }) {
  const [customers, setCustomers] = useLocalStorage('finova_customers_in', INITIAL_CUSTOMERS);
  const [loans, setLoans] = useLocalStorage('finova_loans_in', INITIAL_LOANS);
  const [emiSchedules, setEmiSchedules] = useLocalStorage(
    'finova_emi_schedules_in',
    INITIAL_EMI_SCHEDULES
  );
  const [transactions, setTransactions] = useLocalStorage(
    'finova_transactions_in',
    INITIAL_TRANSACTIONS
  );
  // Store only non-sensitive verification metadata in LocalStorage;
  // uploaded file previews stay strictly in volatile React memory below.
  const [verifications, setVerifications] = useLocalStorage(
    'finova_verifications_in',
    INITIAL_VERIFICATIONS
  );
  const [sessionPreviews, setSessionPreviews] = useState({});

  const registerSessionPreview = useCallback((verificationId, docKey, file) => {
    if (!file) return;
    const objectUrl = URL.createObjectURL(file);
    const key = `${verificationId}:${docKey}`;
    setSessionPreviews((prev) => {
      if (prev[key]) {
        URL.revokeObjectURL(prev[key]);
      }
      return { ...prev, [key]: objectUrl };
    });
  }, []);

  // ---------------- CUSTOMER CRUD ----------------
  const addCustomer = useCallback(
    (customerInput) => {
      const newId = generateUniqueId('FIN-CUST', customers, 'id', 1001);
      const newCustomer = {
        id: newId,
        fullName: customerInput.fullName.trim(),
        email: customerInput.email.trim(),
        phone: customerInput.phone.trim(),
        address: customerInput.address.trim(),
        registrationDate: customerInput.registrationDate || toISODate(),
        status: customerInput.status || 'Active',
        password: customerInput.password || 'Customer@123',
      };
      setCustomers((prev) => [newCustomer, ...prev]);
      return newCustomer;
    },
    [customers, setCustomers]
  );

  const updateCustomer = useCallback(
    (customerId, updates) => {
      let updatedRecord = null;
      setCustomers((prev) =>
        prev.map((c) => {
          if (c.id !== customerId) return c;
          updatedRecord = { ...c, ...updates };
          return updatedRecord;
        })
      );

      if (updates.fullName) {
        const nextName = updates.fullName.trim();
        setLoans((prev) =>
          prev.map((l) => (l.customerId === customerId ? { ...l, customerName: nextName } : l))
        );
        setEmiSchedules((prev) =>
          prev.map((e) => (e.customerId === customerId ? { ...e, customerName: nextName } : e))
        );
        setTransactions((prev) =>
          prev.map((t) => (t.customerId === customerId ? { ...t, customerName: nextName } : t))
        );
        setVerifications((prev) =>
          prev.map((v) =>
            v.customerId === customerId ? { ...v, applicantName: nextName } : v
          )
        );
      }

      return updatedRecord;
    },
    [setCustomers, setLoans, setEmiSchedules, setTransactions, setVerifications]
  );

  const deleteCustomer = useCallback(
    (customerId) => {
      setCustomers((prev) => prev.filter((c) => c.id !== customerId));
      setLoans((prev) => prev.filter((l) => l.customerId !== customerId));
      setEmiSchedules((prev) => prev.filter((e) => e.customerId !== customerId));
      setVerifications((prev) => prev.filter((v) => v.customerId !== customerId));
    },
    [setCustomers, setLoans, setEmiSchedules, setVerifications]
  );

  // ---------------- LOAN MANAGEMENT ----------------
  const createLoanApplication = useCallback(
    (loanInput, verificationInput = null, filesMap = {}) => {
      const customer = customers.find((c) => c.id === loanInput.customerId);
      const loanId = generateUniqueId('FIN-LN', loans, 'id', 2001);
      const amount = Number(loanInput.amount);
      const interestRate = Number(loanInput.interestRate);
      const durationMonths = Number(loanInput.durationMonths);
      const today = toISODate();

      const { monthlyEmi, totalPayment, totalInterest } = calculateEmiDetails(
        amount,
        interestRate,
        durationMonths
      );

      const newLoan = {
        id: loanId,
        customerId: loanInput.customerId,
        customerName: customer ? customer.fullName : loanInput.customerName || 'Unknown',
        loanType: loanInput.loanType,
        amount,
        interestRate,
        durationMonths,
        monthlyEmi,
        totalPayment,
        totalInterest,
        status: 'Pending',
        workflowStage: 'Admin Intake',
        applicationDate: today,
        startDate: null,
        purpose: (loanInput.purpose || '').trim(),
      };

      setLoans((prev) => [newLoan, ...prev]);

      // If proofs & financial details were submitted alongside the application, create verification record at Admin Intake
      if (verificationInput) {
        const verId = generateUniqueId('FIN-VER', verifications, 'id', 3001);
        const buildDoc = (docKey) => {
          const file = filesMap[docKey];
          if (!file) {
            return {
              fileName: `sample-${docKey}-${loanId.toLowerCase()}.pdf`,
              fileType: 'application/pdf',
              fileSize: 185000,
              uploadedAt: today,
              status: 'Pending',
              rejectionReason: '',
              reviewedBy: null,
              reviewedAt: null,
              isDemo: true,
            };
          }
          registerSessionPreview(verId, docKey, file);
          return {
            fileName: file.name,
            fileType: file.type || 'application/octet-stream',
            fileSize: file.size,
            uploadedAt: today,
            status: 'Pending',
            rejectionReason: '',
            reviewedBy: null,
            reviewedAt: null,
            isDemo: false,
          };
        };

        const newVer = {
          id: verId,
          loanId,
          customerId: newLoan.customerId,
          applicantName: newLoan.customerName,
          employmentType: verificationInput.employmentType || 'Salaried',
          employerName: (verificationInput.employerName || '').trim(),
          monthlyIncome: Number(verificationInput.monthlyIncome) || 0,
          existingCommitments: Number(verificationInput.existingCommitments) || 0,
          sampleRefCode: (verificationInput.sampleRefCode || 'DEMO-ID-SAMPLE').trim(),
          submittedAt: today,
          overallStatus: 'Pending',
          documents: {
            identityProof: buildDoc('identityProof'),
            addressProof: buildDoc('addressProof'),
            incomeProof: buildDoc('incomeProof'),
          },
          history: [
            {
              id: `VH-${Date.now()}`,
              timestamp: nowTimestamp(),
              actor: newLoan.customerName,
              action: `Applied for ${loanId} with supporting proof documents (Queued at Admin Intake)`,
              status: 'Pending',
            },
          ],
        };
        setVerifications((prev) => [newVer, ...prev]);
      }

      return newLoan;
    },
    [customers, loans, verifications, setLoans, setVerifications, registerSessionPreview]
  );

  const forwardToVerificationTeam = useCallback(
    (loanId, actorName = 'Admin / Loan Officer') => {
      setLoans((prev) =>
        prev.map((l) =>
          l.id === loanId ? { ...l, workflowStage: 'Verification Team' } : l
        )
      );
      setVerifications((prev) =>
        prev.map((v) => {
          if (v.loanId !== loanId) return v;
          return {
            ...v,
            history: [
              ...v.history,
              {
                id: `VH-${Date.now()}`,
                timestamp: nowTimestamp(),
                actor: actorName,
                action: `Forwarded ${loanId} from Admin Intake to Verification Team`,
                status: 'Pending',
              },
            ],
          };
        })
      );
    },
    [setLoans, setVerifications]
  );

  const completeVerificationAndReturn = useCallback(
    (verificationId, actorName = 'Verification Team') => {
      const targetVer = verifications.find((v) => v.id === verificationId);
      if (!targetVer) return false;
      const allVerified = Object.values(targetVer.documents || {}).every(
        (d) => d?.status === 'Verified'
      );
      if (!allVerified) return false;

      setLoans((prev) =>
        prev.map((l) =>
          l.id === targetVer.loanId ? { ...l, workflowStage: 'Loan Officer Review' } : l
        )
      );
      setVerifications((prev) =>
        prev.map((v) => {
          if (v.id !== verificationId) return v;
          return {
            ...v,
            overallStatus: 'Verified',
            history: [
              ...v.history,
              {
                id: `VH-${Date.now()}`,
                timestamp: nowTimestamp(),
                actor: `${actorName} (Verification Team)`,
                action: `Completed verification for ${targetVer.loanId} and returned to Loan Officer & Admin for approval`,
                status: 'Verified',
              },
            ],
          };
        })
      );
      return true;
    },
    [verifications, setLoans, setVerifications]
  );

  const approveLoan = useCallback(
    (loanId, actorName = 'Loan Officer / Admin') => {
      setLoans((prev) =>
        prev.map((l) =>
          l.id === loanId ? { ...l, status: 'Approved', workflowStage: 'Approved' } : l
        )
      );
      setVerifications((prev) =>
        prev.map((v) => {
          if (v.loanId !== loanId) return v;
          return {
            ...v,
            history: [
              ...v.history,
              {
                id: `VH-${Date.now()}`,
                timestamp: nowTimestamp(),
                actor: actorName,
                action: `Approved loan application ${loanId} (Ready for sanction PDF & disbursement)`,
                status: 'Approved',
              },
            ],
          };
        })
      );
    },
    [setLoans, setVerifications]
  );

  const rejectLoan = useCallback(
    (loanId, reason = '', actorName = 'Loan Officer / Admin') => {
      setLoans((prev) =>
        prev.map((l) =>
          l.id === loanId
            ? {
                ...l,
                status: 'Rejected',
                workflowStage: 'Rejected',
                rejectionReason: reason,
              }
            : l
        )
      );
      setVerifications((prev) =>
        prev.map((v) => {
          if (v.loanId !== loanId) return v;
          return {
            ...v,
            history: [
              ...v.history,
              {
                id: `VH-${Date.now()}`,
                timestamp: nowTimestamp(),
                actor: actorName,
                action: `Rejected loan application ${loanId}${reason ? `: ${reason}` : ''}`,
                status: 'Rejected',
              },
            ],
          };
        })
      );
    },
    [setLoans, setVerifications]
  );

  const disburseLoan = useCallback(
    (loanId) => {
      const targetLoan = loans.find((l) => l.id === loanId);
      if (!targetLoan) return;

      const startDate = toISODate();

      setLoans((prev) =>
        prev.map((l) =>
          l.id === loanId
            ? { ...l, status: 'Active', workflowStage: 'Active', startDate }
            : l
        )
      );

      setVerifications((prev) =>
        prev.map((v) => {
          if (v.loanId !== loanId) return v;
          return {
            ...v,
            history: [
              ...v.history,
              {
                id: `VH-${Date.now()}`,
                timestamp: nowTimestamp(),
                actor: 'Loan Officer / Admin',
                action: `Disbursed & activated ${loanId} (EMI schedule generated)`,
                status: 'Active',
              },
            ],
          };
        })
      );

      const newSchedule = generateEmiSchedule({
        loanId: targetLoan.id,
        customerId: targetLoan.customerId,
        customerName: targetLoan.customerName,
        principal: targetLoan.amount,
        annualRate: targetLoan.interestRate,
        durationMonths: targetLoan.durationMonths,
        startDate,
        paidCount: 0,
        referenceDate: startDate,
      });

      setEmiSchedules((prev) => [
        ...prev.filter((e) => e.loanId !== loanId),
        ...newSchedule,
      ]);

      const disburseTxnId = generateUniqueId('FIN-TXN', transactions, 'id', 5001);
      const feeTxnNum = parseInt(disburseTxnId.split('-').pop(), 10) + 1;
      const feeTxnId = `FIN-TXN-${feeTxnNum}`;
      const feeAmount = Math.round(targetLoan.amount * 0.015 * 100) / 100;

      const newTxns = [
        {
          id: feeTxnId,
          customerId: targetLoan.customerId,
          customerName: targetLoan.customerName,
          loanId: targetLoan.id,
          type: 'Processing Fee',
          amount: feeAmount,
          date: startDate,
          status: 'Completed',
          notes: `1.5% origination fee for ${targetLoan.id}`,
        },
        {
          id: disburseTxnId,
          customerId: targetLoan.customerId,
          customerName: targetLoan.customerName,
          loanId: targetLoan.id,
          type: 'Loan Disbursement',
          amount: targetLoan.amount,
          date: startDate,
          status: 'Completed',
          notes: `Principal disbursed for ${targetLoan.loanType} (${targetLoan.id})`,
        },
      ];

      setTransactions((prev) => [...newTxns, ...prev]);
    },
    [loans, transactions, setLoans, setEmiSchedules, setTransactions]
  );

  // ---------------- LOAN VERIFICATION & DOCUMENTATION ----------------
  const submitVerification = useCallback(
    (payload, filesMap = {}) => {
      const targetLoan = loans.find((l) => l.id === payload.loanId);
      const targetCustomer = customers.find(
        (c) => c.id === (payload.customerId || targetLoan?.customerId)
      );
      const existing = verifications.find((v) => v.loanId === payload.loanId);
      const verId = existing
        ? existing.id
        : generateUniqueId('FIN-VER', verifications, 'id', 3001);
      const today = toISODate();

      const buildDocMeta = (docKey, existingDoc) => {
        const file = filesMap[docKey];
        if (!file) return existingDoc;
        registerSessionPreview(verId, docKey, file);
        return {
          fileName: file.name,
          fileType: file.type || 'application/octet-stream',
          fileSize: file.size,
          uploadedAt: today,
          status: 'Pending',
          rejectionReason: '',
          reviewedBy: null,
          reviewedAt: null,
          isDemo: false,
        };
      };

      const documents = {
        identityProof: buildDocMeta('identityProof', existing?.documents?.identityProof),
        addressProof: buildDocMeta('addressProof', existing?.documents?.addressProof),
        incomeProof: buildDocMeta('incomeProof', existing?.documents?.incomeProof),
      };

      const record = {
        id: verId,
        loanId: payload.loanId,
        customerId: targetCustomer?.id || payload.customerId,
        applicantName: targetCustomer?.fullName || payload.applicantName || 'Sample Applicant',
        employmentType: payload.employmentType,
        employerName: (payload.employerName || '').trim(),
        monthlyIncome: Number(payload.monthlyIncome) || 0,
        existingCommitments: Number(payload.existingCommitments) || 0,
        sampleRefCode: (payload.sampleRefCode || 'DEMO-ID-SAMPLE').trim(),
        submittedAt: today,
        overallStatus: computeOverallVerificationStatus(documents),
        documents,
        history: [
          ...(existing?.history || []),
          {
            id: `VH-${Date.now()}`,
            timestamp: nowTimestamp(),
            actor: targetCustomer?.fullName || payload.applicantName || 'Applicant',
            action: `${existing ? 'Updated' : 'Submitted'} verification & documents for ${payload.loanId}`,
            status: 'Pending',
          },
        ],
      };

      setVerifications((prev) =>
        existing ? prev.map((v) => (v.id === verId ? record : v)) : [record, ...prev]
      );
      return record;
    },
    [loans, customers, verifications, setVerifications, registerSessionPreview]
  );

  const reviewDocument = useCallback(
    ({ verificationId, docKey, docLabel, status, rejectionReason = '', reviewerName = 'Admin' }) => {
      const today = toISODate();
      setVerifications((prev) =>
        prev.map((v) => {
          if (v.id !== verificationId) return v;
          const prevDoc = v.documents[docKey];
          if (!prevDoc) return v;

          const updatedDocs = {
            ...v.documents,
            [docKey]: {
              ...prevDoc,
              status,
              rejectionReason: status === 'Rejected' ? rejectionReason.trim() : '',
              reviewedBy: reviewerName,
              reviewedAt: today,
            },
          };

          const nextOverall = computeOverallVerificationStatus(updatedDocs);
          return {
            ...v,
            overallStatus: nextOverall,
            documents: updatedDocs,
            history: [
              ...v.history,
              {
                id: `VH-${Date.now()}`,
                timestamp: nowTimestamp(),
                actor: `${reviewerName} (Admin)`,
                action:
                  status === 'Verified'
                    ? `Verified ${docLabel} (${prevDoc.fileName})`
                    : `Rejected ${docLabel}: ${rejectionReason.trim()}`,
                status,
              },
            ],
          };
        })
      );
    },
    [setVerifications]
  );

  const resubmitDocument = useCallback(
    ({ verificationId, docKey, docLabel, file, actorName = 'Applicant' }) => {
      if (!file) return;
      registerSessionPreview(verificationId, docKey, file);
      const today = toISODate();

      setVerifications((prev) =>
        prev.map((v) => {
          if (v.id !== verificationId) return v;
          const updatedDocs = {
            ...v.documents,
            [docKey]: {
              fileName: file.name,
              fileType: file.type || 'application/octet-stream',
              fileSize: file.size,
              uploadedAt: today,
              status: 'Pending',
              rejectionReason: '',
              reviewedBy: null,
              reviewedAt: null,
              isDemo: false,
            },
          };

          return {
            ...v,
            overallStatus: computeOverallVerificationStatus(updatedDocs),
            documents: updatedDocs,
            history: [
              ...v.history,
              {
                id: `VH-${Date.now()}`,
                timestamp: nowTimestamp(),
                actor: actorName,
                action: `Resubmitted ${docLabel} (${file.name})`,
                status: 'Pending',
              },
            ],
          };
        })
      );
    },
    [setVerifications, registerSessionPreview]
  );

  // ---------------- EMI PAYMENT MANAGEMENT ----------------
  const recordEmiPayment = useCallback(
    (emiId, paymentMethod = 'Bank Transfer', paidDate = toISODate()) => {
      const targetEmi = emiSchedules.find((e) => e.id === emiId);
      if (!targetEmi || targetEmi.status === 'Paid') return null;

      const updatedSchedules = emiSchedules.map((e) =>
        e.id === emiId ? { ...e, status: 'Paid', paidDate, paymentMethod } : e
      );
      setEmiSchedules(updatedSchedules);

      const txnId = generateUniqueId('FIN-TXN', transactions, 'id', 5001);
      const newTxn = {
        id: txnId,
        customerId: targetEmi.customerId,
        customerName: targetEmi.customerName,
        loanId: targetEmi.loanId,
        type: 'EMI Payment',
        amount: targetEmi.amount,
        date: paidDate,
        status: 'Completed',
        notes: `Installment #${targetEmi.installmentNumber} of ${targetEmi.totalInstallments} (${targetEmi.id}) via ${paymentMethod}`,
      };
      setTransactions((prev) => [newTxn, ...prev]);

      const loanEmis = updatedSchedules.filter((e) => e.loanId === targetEmi.loanId);
      const allPaid = loanEmis.length > 0 && loanEmis.every((e) => e.status === 'Paid');
      if (allPaid) {
        setLoans((prev) =>
          prev.map((l) => (l.id === targetEmi.loanId ? { ...l, status: 'Completed' } : l))
        );
      }

      return newTxn;
    },
    [emiSchedules, transactions, setEmiSchedules, setTransactions, setLoans]
  );

  // ---------------- TRANSACTION MANAGEMENT ----------------
  const addTransaction = useCallback(
    (txInput) => {
      const customer = customers.find((c) => c.id === txInput.customerId);
      const txnId = generateUniqueId('FIN-TXN', transactions, 'id', 5001);
      const newTxn = {
        id: txnId,
        customerId: txInput.customerId,
        customerName: customer ? customer.fullName : txInput.customerName || 'Unknown',
        loanId: txInput.loanId || null,
        type: txInput.type,
        amount: Number(txInput.amount),
        date: txInput.date || toISODate(),
        status: txInput.status || 'Completed',
        notes: (txInput.notes || '').trim(),
      };
      setTransactions((prev) => [newTxn, ...prev]);
      return newTxn;
    },
    [customers, transactions, setTransactions]
  );

  // ---------------- RESET DEMO DATA ----------------
  const resetDemoData = useCallback(() => {
    setCustomers(INITIAL_CUSTOMERS);
    setLoans(INITIAL_LOANS);
    setEmiSchedules(INITIAL_EMI_SCHEDULES);
    setTransactions(INITIAL_TRANSACTIONS);
    setVerifications(INITIAL_VERIFICATIONS);
    setSessionPreviews({});
  }, [setCustomers, setLoans, setEmiSchedules, setTransactions, setVerifications]);

  // ---------------- DYNAMIC KPI & ANALYTICS ----------------
  const stats = useMemo(() => {
    const totalCustomers = customers.length;
    const totalLoans = loans.length;
    const activeLoans = loans.filter((l) => l.status === 'Active');
    const pendingLoans = loans.filter((l) => l.status === 'Pending');
    const approvedLoans = loans.filter((l) => l.status === 'Approved');
    const completedLoans = loans.filter((l) => l.status === 'Completed');

    const totalLoanAmount = loans
      .filter((l) => l.status === 'Active' || l.status === 'Completed')
      .reduce((sum, l) => sum + Number(l.amount || 0), 0);

    const paidEmis = emiSchedules.filter((e) => e.status === 'Paid');
    const totalEmiCollected = paidEmis.reduce((sum, e) => sum + Number(e.amount || 0), 0);

    const unpaidEmis = emiSchedules.filter(
      (e) => e.status === 'Pending' || e.status === 'Overdue'
    );
    const outstandingLoanAmount = unpaidEmis.reduce(
      (sum, e) => sum + Number(e.principalComponent || 0),
      0
    );

    const overdueEmis = emiSchedules.filter((e) => e.status === 'Overdue');
    const overdueAmount = overdueEmis.reduce((sum, e) => sum + Number(e.amount || 0), 0);

    const pendingVerificationsCount = verifications.filter(
      (v) => v.overallStatus !== 'Verified'
    ).length;

    const adminIntakeCount = loans.filter(
      (l) => (l.workflowStage || l.status) === 'Admin Intake'
    ).length;
    const verificationTeamCount = loans.filter(
      (l) => (l.workflowStage || l.status) === 'Verification Team'
    ).length;
    const loanOfficerReviewCount = loans.filter(
      (l) => (l.workflowStage || l.status) === 'Loan Officer Review'
    ).length;

    return {
      totalCustomers,
      totalLoans,
      activeLoansCount: activeLoans.length,
      pendingLoansCount: pendingLoans.length,
      approvedLoansCount: approvedLoans.length,
      completedLoansCount: completedLoans.length,
      totalLoanAmount: Math.round(totalLoanAmount * 100) / 100,
      totalEmiCollected: Math.round(totalEmiCollected * 100) / 100,
      outstandingLoanAmount: Math.round(outstandingLoanAmount * 100) / 100,
      overdueEmisCount: overdueEmis.length,
      overdueAmount: Math.round(overdueAmount * 100) / 100,
      pendingVerificationsCount,
      adminIntakeCount,
      verificationTeamCount,
      loanOfficerReviewCount,
    };
  }, [customers, loans, emiSchedules, verifications]);

  const value = useMemo(
    () => ({
      customers,
      loans,
      emiSchedules,
      transactions,
      verifications,
      sessionPreviews,
      stats,
      addCustomer,
      updateCustomer,
      deleteCustomer,
      createLoanApplication,
      forwardToVerificationTeam,
      completeVerificationAndReturn,
      approveLoan,
      rejectLoan,
      disburseLoan,
      submitVerification,
      reviewDocument,
      resubmitDocument,
      recordEmiPayment,
      addTransaction,
      resetDemoData,
    }),
    [
      customers,
      loans,
      emiSchedules,
      transactions,
      verifications,
      sessionPreviews,
      stats,
      addCustomer,
      updateCustomer,
      deleteCustomer,
      createLoanApplication,
      forwardToVerificationTeam,
      completeVerificationAndReturn,
      approveLoan,
      rejectLoan,
      disburseLoan,
      submitVerification,
      reviewDocument,
      resubmitDocument,
      recordEmiPayment,
      addTransaction,
      resetDemoData,
    ]
  );

  return <FinanceContext.Provider value={value}>{children}</FinanceContext.Provider>;
}

export function useFinance() {
  const ctx = useContext(FinanceContext);
  if (!ctx) throw new Error('useFinance must be used within FinanceProvider');
  return ctx;
}
