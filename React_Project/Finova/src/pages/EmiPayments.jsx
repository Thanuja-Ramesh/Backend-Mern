import { useState, useMemo } from 'react';
import {
  Search,
  CheckCircle2,
  Clock,
  AlertCircle,
  CreditCard,
  Calculator,
  CalendarCheck2,
} from 'lucide-react';
import { useFinance } from '../context/FinanceContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useDebounce } from '../hooks/useDebounce';
import { calculateEmiDetails } from '../utils/emiCalculator';
import { formatCurrency, formatDate, toISODate } from '../utils/formatters';
import PageHeader from '../components/common/PageHeader';
import StatCard from '../components/common/StatCard';
import StatusBadge from '../components/common/StatusBadge';
import Modal from '../components/common/Modal';
import EmptyState from '../components/common/EmptyState';
import AvatarBadge from '../components/common/AvatarBadge';

export default function EmiPayments() {
  const { emiSchedules, recordEmiPayment } = useFinance();
  const { isAdmin, session, currency } = useAuth();
  const { showToast } = useToast();

  const [searchQuery, setSearchQuery] = useState('');
  const debouncedSearch = useDebounce(searchQuery, 200);
  const [statusTab, setStatusTab] = useState('All');

  const [payingEmi, setPayingEmi] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('Bank Transfer');
  const [paymentDate, setPaymentDate] = useState(toISODate());

  const [calcOpen, setCalcOpen] = useState(false);
  const [calcInputs, setCalcInputs] = useState({
    principal: 25000,
    rate: 10.5,
    months: 24,
  });

  const scopedEmis = useMemo(() => {
    const base = isAdmin
      ? emiSchedules
      : emiSchedules.filter((e) => e.customerId === session?.id);

    // Sort: Overdue first, then Pending by nearest dueDate, then Paid newest first
    const weight = { Overdue: 0, Pending: 1, Paid: 2 };
    return [...base].sort((a, b) => {
      if (weight[a.status] !== weight[b.status]) {
        return weight[a.status] - weight[b.status];
      }
      if (a.status === 'Paid') {
        return new Date(b.paidDate || b.dueDate) - new Date(a.paidDate || a.dueDate);
      }
      return new Date(a.dueDate) - new Date(b.dueDate);
    });
  }, [emiSchedules, isAdmin, session]);

  const summary = useMemo(() => {
    const paid = scopedEmis.filter((e) => e.status === 'Paid');
    const pending = scopedEmis.filter((e) => e.status === 'Pending');
    const overdue = scopedEmis.filter((e) => e.status === 'Overdue');
    const upcomingNext = [...overdue, ...pending].sort(
      (a, b) => new Date(a.dueDate) - new Date(b.dueDate)
    )[0];

    return {
      paidCount: paid.length,
      paidAmount: paid.reduce((s, e) => s + Number(e.amount || 0), 0),
      pendingCount: pending.length,
      pendingAmount: pending.reduce((s, e) => s + Number(e.amount || 0), 0),
      overdueCount: overdue.length,
      overdueAmount: overdue.reduce((s, e) => s + Number(e.amount || 0), 0),
      nextDueDate: upcomingNext ? formatDate(upcomingNext.dueDate) : 'None',
    };
  }, [scopedEmis]);

  const filteredEmis = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase();
    return scopedEmis.filter((e) => {
      const matchesTab = statusTab === 'All' || e.status === statusTab;
      const matchesQuery =
        !q ||
        e.customerName.toLowerCase().includes(q) ||
        e.loanId.toLowerCase().includes(q) ||
        e.id.toLowerCase().includes(q);
      return matchesTab && matchesQuery;
    });
  }, [scopedEmis, statusTab, debouncedSearch]);

  const calcResult = useMemo(
    () => calculateEmiDetails(calcInputs.principal, calcInputs.rate, calcInputs.months),
    [calcInputs]
  );

  const openPayModal = (emi) => {
    setPayingEmi(emi);
    setPaymentMethod('Bank Transfer');
    setPaymentDate(toISODate());
  };

  const handleConfirmPayment = (e) => {
    e.preventDefault();
    if (!payingEmi) return;
    recordEmiPayment(payingEmi.id, paymentMethod, paymentDate);
    showToast(
      `Recorded EMI #${payingEmi.installmentNumber} payment (${formatCurrency(
        payingEmi.amount,
        currency
      )}) for ${payingEmi.customerName}.`,
      'success'
    );
    setPayingEmi(null);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="EMI Payment Management"
        subtitle="Track upcoming due dates, overdue installments, payment history, and record collections."
        actions={
          <button
            type="button"
            onClick={() => setCalcOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            <Calculator className="w-4 h-4 text-teal-300" />
            <span>EMI Calculator</span>
          </button>
        }
      />

      {/* Summary KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Paid EMIs"
          value={summary.paidCount}
          subtitle={`${formatCurrency(summary.paidAmount, currency)} collected`}
          icon={CheckCircle2}
          accent="teal"
        />
        <StatCard
          title="Pending EMIs"
          value={summary.pendingCount}
          subtitle={`${formatCurrency(summary.pendingAmount, currency)} scheduled`}
          icon={Clock}
          accent="amber"
        />
        <StatCard
          title="Overdue EMIs"
          value={summary.overdueCount}
          subtitle={`${formatCurrency(summary.overdueAmount, currency)} past due`}
          icon={AlertCircle}
          accent="rose"
        />
        <StatCard
          title="Next Upcoming Due"
          value={summary.nextDueDate}
          subtitle="Earliest unpaid installment"
          icon={CalendarCheck2}
          accent="navy"
        />
      </div>

      {/* Filters & Search */}
      <div className="finova-card rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by customer, loan ID, or EMI ID..."
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-teal-500"
          />
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {['All', 'Overdue', 'Pending', 'Paid'].map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusTab(tab)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                statusTab === tab
                  ? tab === 'Overdue'
                    ? 'bg-rose-600 text-white'
                    : 'bg-navy-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* EMI Table */}
      {filteredEmis.length === 0 ? (
        <EmptyState
          icon={CalendarCheck2}
          title="No EMI records found"
          description="Try changing your status tab or search term."
        />
      ) : (
        <div className="finova-card rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="py-3.5 px-5">EMI / Loan</th>
                  <th className="py-3.5 px-5">Customer</th>
                  <th className="py-3.5 px-5">Installment</th>
                  <th className="py-3.5 px-5">Due Date</th>
                  <th className="py-3.5 px-5">EMI Amount</th>
                  <th className="py-3.5 px-5">Paid Info</th>
                  <th className="py-3.5 px-5">Status</th>
                  <th className="py-3.5 px-5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredEmis.slice(0, 80).map((emi) => (
                  <tr
                    key={emi.id}
                    className={`transition-colors ${
                      emi.status === 'Overdue'
                        ? 'bg-rose-50/40 hover:bg-rose-50/70'
                        : 'hover:bg-slate-50/80'
                    }`}
                  >
                    <td className="py-3.5 px-5 whitespace-nowrap">
                      <p className="font-mono text-xs font-semibold text-navy-900">
                        {emi.id}
                      </p>
                      <p className="text-[11px] font-mono text-slate-400">{emi.loanId}</p>
                    </td>
                    <td className="py-3.5 px-5">
                      <div className="flex items-center gap-2.5">
                        <AvatarBadge name={emi.customerName} size="sm" />
                        <span className="font-semibold text-navy-900">{emi.customerName}</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-5 text-xs text-slate-600 tabular-nums">
                      #{emi.installmentNumber} of {emi.totalInstallments}
                    </td>
                    <td className="py-3.5 px-5 text-xs text-slate-700 whitespace-nowrap">
                      {formatDate(emi.dueDate)}
                    </td>
                    <td className="py-3.5 px-5 font-bold text-navy-900 tabular-nums whitespace-nowrap">
                      {formatCurrency(emi.amount, currency)}
                    </td>
                    <td className="py-3.5 px-5 text-xs text-slate-500 whitespace-nowrap">
                      {emi.status === 'Paid' ? (
                        <span>
                          {formatDate(emi.paidDate)} • {emi.paymentMethod || 'Recorded'}
                        </span>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td className="py-3.5 px-5 whitespace-nowrap">
                      <StatusBadge status={emi.status} />
                    </td>
                    <td className="py-3.5 px-5 text-right whitespace-nowrap">
                      {emi.status !== 'Paid' ? (
                        <button
                          type="button"
                          onClick={() => openPayModal(emi)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold transition-colors cursor-pointer"
                        >
                          <CreditCard className="w-3.5 h-3.5" />
                          <span>{isAdmin ? 'Record Payment' : 'Pay EMI'}</span>
                        </button>
                      ) : (
                        <span className="text-xs font-medium text-emerald-700">
                          Settled
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {filteredEmis.length > 80 && (
            <div className="px-5 py-3 bg-slate-50 border-t border-slate-200 text-xs text-slate-500">
              Showing first 80 of {filteredEmis.length} EMI installments. Use search or status tabs to narrow results.
            </div>
          )}
        </div>
      )}

      {/* Record EMI Payment Modal */}
      <Modal
        isOpen={Boolean(payingEmi)}
        onClose={() => setPayingEmi(null)}
        title="Record EMI Payment"
        subtitle={
          payingEmi
            ? `${payingEmi.customerName} • ${payingEmi.loanId} (Installment #${payingEmi.installmentNumber})`
            : ''
        }
        maxWidth="max-w-md"
      >
        {payingEmi && (
          <form onSubmit={handleConfirmPayment} className="space-y-4">
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-500">Installment Amount</span>
                <span className="font-bold text-navy-900 tabular-nums">
                  {formatCurrency(payingEmi.amount, currency)}
                </span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-slate-500">Principal / Interest Split</span>
                <span className="text-slate-700 tabular-nums">
                  {formatCurrency(payingEmi.principalComponent, currency)} /{' '}
                  {formatCurrency(payingEmi.interestComponent, currency)}
                </span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-slate-500">Scheduled Due Date</span>
                <span className="text-slate-700">{formatDate(payingEmi.dueDate)}</span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Payment Method
              </label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-teal-500"
              >
                <option value="Bank Transfer">Bank Transfer (ACH/Wire)</option>
                <option value="Auto Debit">Auto Debit</option>
                <option value="Debit / Credit Card">Debit / Credit Card</option>
                <option value="Cash">Branch Cash</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Payment Date
              </label>
              <input
                type="date"
                required
                value={paymentDate}
                onChange={(e) => setPaymentDate(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-teal-500"
              />
            </div>

            <div className="pt-3 flex justify-end gap-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setPayingEmi(null)}
                className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl text-sm font-semibold text-white bg-teal-600 hover:bg-teal-700 cursor-pointer"
              >
                Confirm Payment
              </button>
            </div>
          </form>
        )}
      </Modal>

      {/* Interactive EMI Calculator Modal */}
      <Modal
        isOpen={calcOpen}
        onClose={() => setCalcOpen(false)}
        title="Finova EMI Calculator"
        subtitle="Simulate monthly installments, total interest, and repayment totals."
        maxWidth="max-w-md"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Loan Principal Amount
            </label>
            <input
              type="number"
              min="500"
              step="500"
              value={calcInputs.principal}
              onChange={(e) =>
                setCalcInputs((p) => ({ ...p, principal: e.target.value }))
              }
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm tabular-nums focus:outline-none focus:border-teal-500"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Interest Rate (% p.a.)
              </label>
              <input
                type="number"
                min="1"
                max="45"
                step="0.1"
                value={calcInputs.rate}
                onChange={(e) => setCalcInputs((p) => ({ ...p, rate: e.target.value }))}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm tabular-nums focus:outline-none focus:border-teal-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Tenure (Months)
              </label>
              <input
                type="number"
                min="3"
                max="360"
                value={calcInputs.months}
                onChange={(e) =>
                  setCalcInputs((p) => ({ ...p, months: e.target.value }))
                }
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm tabular-nums focus:outline-none focus:border-teal-500"
              />
            </div>
          </div>

          <div className="rounded-2xl bg-navy-900 text-white p-5 space-y-3">
            <div>
              <p className="text-xs text-slate-400">Monthly EMI</p>
              <p className="text-2xl font-extrabold text-teal-300 tabular-nums">
                {formatCurrency(calcResult.monthlyEmi, currency)}
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3 pt-3 border-t border-white/10 text-xs">
              <div>
                <p className="text-slate-400">Total Interest</p>
                <p className="text-sm font-bold tabular-nums mt-0.5">
                  {formatCurrency(calcResult.totalInterest, currency)}
                </p>
              </div>
              <div>
                <p className="text-slate-400">Total Payable</p>
                <p className="text-sm font-bold tabular-nums mt-0.5">
                  {formatCurrency(calcResult.totalPayment, currency)}
                </p>
              </div>
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
}
