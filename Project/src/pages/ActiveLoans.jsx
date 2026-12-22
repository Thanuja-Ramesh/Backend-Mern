import { useState, useMemo } from 'react';
import { Search, Landmark, CalendarRange } from 'lucide-react';
import { useFinance } from '../context/FinanceContext';
import { useAuth } from '../context/AuthContext';
import { useDebounce } from '../hooks/useDebounce';
import { formatCurrency, formatDate } from '../utils/formatters';
import PageHeader from '../components/common/PageHeader';
import StatusBadge from '../components/common/StatusBadge';
import Modal from '../components/common/Modal';
import EmptyState from '../components/common/EmptyState';
import AvatarBadge from '../components/common/AvatarBadge';

export default function ActiveLoans() {
  const { loans, emiSchedules } = useFinance();
  const { isAdmin, session, currency } = useAuth();

  const [searchQuery, setSearchQuery] = useState('');
  const debouncedSearch = useDebounce(searchQuery, 200);
  const [statusFilter, setStatusFilter] = useState('Active');
  const [selectedLoan, setSelectedLoan] = useState(null);

  const visibleLoans = useMemo(() => {
    const base = loans.filter(
      (l) => l.status === 'Active' || l.status === 'Completed'
    );
    const roleScoped = isAdmin
      ? base
      : base.filter((l) => l.customerId === session?.id);

    const q = debouncedSearch.trim().toLowerCase();
    return roleScoped.filter((l) => {
      const matchesStatus = statusFilter === 'All' || l.status === statusFilter;
      const matchesQuery =
        !q ||
        l.id.toLowerCase().includes(q) ||
        l.customerName.toLowerCase().includes(q) ||
        l.loanType.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [loans, isAdmin, session, debouncedSearch, statusFilter]);

  const selectedLoanEmis = useMemo(() => {
    if (!selectedLoan) return [];
    return emiSchedules
      .filter((e) => e.loanId === selectedLoan.id)
      .sort((a, b) => a.installmentNumber - b.installmentNumber);
  }, [selectedLoan, emiSchedules]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Active & Completed Loans"
        subtitle="Monitor disbursed loan accounts, repayment progress, and full amortization schedules."
      />

      {/* Filter Bar */}
      <div className="finova-card rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by loan ID, customer, or loan type..."
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-teal-500"
          />
        </div>

        <div className="flex items-center gap-2">
          {['Active', 'Completed', 'All'].map((st) => (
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

      {visibleLoans.length === 0 ? (
        <EmptyState
          icon={Landmark}
          title="No active or completed loans found"
          description="Disbursed loans will appear here once approved applications are activated."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {visibleLoans.map((loan) => {
            const loanEmis = emiSchedules.filter((e) => e.loanId === loan.id);
            const paidCount = loanEmis.filter((e) => e.status === 'Paid').length;
            const totalCount = loanEmis.length || loan.durationMonths;
            const progressPct = totalCount > 0 ? Math.round((paidCount / totalCount) * 100) : 0;
            const remainingPrincipal = loanEmis
              .filter((e) => e.status !== 'Paid')
              .reduce((sum, e) => sum + Number(e.principalComponent || 0), 0);

            return (
              <div
                key={loan.id}
                className="finova-card finova-card-hover rounded-2xl p-5 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3 min-w-0">
                      <AvatarBadge name={loan.customerName} size="md" />
                      <div className="min-w-0">
                        <span className="text-[11px] font-mono font-semibold text-teal-700">
                          {loan.id}
                        </span>
                        <h3 className="text-base font-bold text-navy-900 truncate">
                          {loan.customerName}
                        </h3>
                        <p className="text-xs text-slate-500">{loan.loanType}</p>
                      </div>
                    </div>
                    <StatusBadge status={loan.status} />
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-3 p-3.5 rounded-xl bg-slate-50 border border-slate-100">
                    <div>
                      <p className="text-[11px] text-slate-500">Loan Principal</p>
                      <p className="text-sm font-bold text-navy-900 tabular-nums">
                        {formatCurrency(loan.amount, currency)}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] text-slate-500">Monthly EMI</p>
                      <p className="text-sm font-bold text-teal-700 tabular-nums">
                        {formatCurrency(loan.monthlyEmi, currency)}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] text-slate-500">Outstanding Principal</p>
                      <p className="text-sm font-semibold text-slate-800 tabular-nums">
                        {formatCurrency(remainingPrincipal, currency)}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] text-slate-500">Disbursed Date</p>
                      <p className="text-sm font-semibold text-slate-800">
                        {formatDate(loan.startDate)}
                      </p>
                    </div>
                  </div>

                  {/* Repayment Progress */}
                  <div className="mt-4">
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="font-medium text-slate-600">
                        Repayment Progress ({paidCount}/{totalCount} EMIs)
                      </span>
                      <span className="font-bold text-navy-900 tabular-nums">
                        {progressPct}%
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-navy-900 to-teal-500 transition-all duration-300"
                        style={{ width: `${progressPct}%` }}
                      />
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedLoan(loan)}
                  className="mt-5 w-full py-2.5 px-4 rounded-xl border border-slate-200 hover:border-navy-900 hover:bg-navy-900 hover:text-white text-navy-900 text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <CalendarRange className="w-4 h-4" />
                  <span>View Amortization Schedule</span>
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Amortization Schedule Modal */}
      <Modal
        isOpen={Boolean(selectedLoan)}
        onClose={() => setSelectedLoan(null)}
        title={`EMI Schedule — ${selectedLoan?.id}`}
        subtitle={`${selectedLoan?.customerName} • ${selectedLoan?.loanType} (${selectedLoan?.interestRate}% p.a.)`}
        maxWidth="max-w-3xl"
      >
        <div className="overflow-x-auto max-h-[60vh]">
          <table className="w-full text-left border-collapse text-xs">
            <thead className="sticky top-0 bg-slate-50 border-b border-slate-200 text-slate-500 uppercase font-bold">
              <tr>
                <th className="py-2.5 px-3">#</th>
                <th className="py-2.5 px-3">Due Date</th>
                <th className="py-2.5 px-3">EMI Amount</th>
                <th className="py-2.5 px-3">Principal</th>
                <th className="py-2.5 px-3">Interest</th>
                <th className="py-2.5 px-3">Balance</th>
                <th className="py-2.5 px-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {selectedLoanEmis.map((emi) => (
                <tr key={emi.id} className="hover:bg-slate-50">
                  <td className="py-2.5 px-3 font-semibold text-navy-900">
                    {emi.installmentNumber}
                  </td>
                  <td className="py-2.5 px-3 text-slate-700 whitespace-nowrap">
                    {formatDate(emi.dueDate)}
                  </td>
                  <td className="py-2.5 px-3 font-bold text-navy-900 tabular-nums">
                    {formatCurrency(emi.amount, currency)}
                  </td>
                  <td className="py-2.5 px-3 text-slate-600 tabular-nums">
                    {formatCurrency(emi.principalComponent, currency)}
                  </td>
                  <td className="py-2.5 px-3 text-slate-600 tabular-nums">
                    {formatCurrency(emi.interestComponent, currency)}
                  </td>
                  <td className="py-2.5 px-3 text-slate-700 tabular-nums">
                    {formatCurrency(emi.remainingBalance, currency)}
                  </td>
                  <td className="py-2.5 px-3">
                    <StatusBadge status={emi.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Modal>
    </div>
  );
}
