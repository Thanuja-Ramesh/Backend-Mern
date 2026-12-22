import { addMonths } from './formatters.js';

/**
 * Calculates reducing-balance monthly EMI and loan totals.
 * Formula: E = P * r * (1 + r)^n / ((1 + r)^n - 1)
 */
export function calculateEmiDetails(principal, annualRate, durationMonths) {
  const P = Number(principal) || 0;
  const n = Number(durationMonths) || 0;
  const annual = Number(annualRate) || 0;

  if (P <= 0 || n <= 0) {
    return { monthlyEmi: 0, totalPayment: 0, totalInterest: 0 };
  }

  const r = annual / 12 / 100;
  let monthlyEmi = 0;

  if (r === 0) {
    monthlyEmi = P / n;
  } else {
    const factor = Math.pow(1 + r, n);
    monthlyEmi = (P * r * factor) / (factor - 1);
  }

  const roundedEmi = Math.round(monthlyEmi * 100) / 100;
  const totalPayment = Math.round(roundedEmi * n * 100) / 100;
  const totalInterest = Math.max(0, Math.round((totalPayment - P) * 100) / 100);

  return {
    monthlyEmi: roundedEmi,
    totalPayment,
    totalInterest,
  };
}

/**
 * Generates an installment schedule for an active/disbursed loan.
 */
export function generateEmiSchedule({
  loanId,
  customerId,
  customerName,
  principal,
  annualRate,
  durationMonths,
  startDate,
  paidCount = 0,
  referenceDate = '2026-12-07',
}) {
  const P = Number(principal) || 0;
  const n = Number(durationMonths) || 0;
  const r = (Number(annualRate) || 0) / 12 / 100;
  const { monthlyEmi } = calculateEmiDetails(P, annualRate, n);

  const schedule = [];
  let balance = P;

  for (let i = 1; i <= n; i += 1) {
    const dueDate = addMonths(startDate, i);
    const interestComponent = Math.round(balance * r * 100) / 100;
    let principalComponent = Math.round((monthlyEmi - interestComponent) * 100) / 100;

    if (i === n) {
      principalComponent = Math.round(balance * 100) / 100;
    }

    balance = Math.max(0, Math.round((balance - principalComponent) * 100) / 100);

    let status = 'Pending';
    let paidDate = null;

    if (i <= paidCount) {
      status = 'Paid';
      paidDate = dueDate;
    } else if (dueDate < referenceDate) {
      status = 'Overdue';
    }

    schedule.push({
      id: `EMI-${loanId.replace('FIN-LN-', '')}-${String(i).padStart(2, '0')}`,
      loanId,
      customerId,
      customerName,
      installmentNumber: i,
      totalInstallments: n,
      dueDate,
      amount: monthlyEmi,
      principalComponent,
      interestComponent,
      remainingBalance: balance,
      status,
      paidDate,
      paymentMethod: status === 'Paid' ? 'Auto Debit' : null,
    });
  }

  return schedule;
}
