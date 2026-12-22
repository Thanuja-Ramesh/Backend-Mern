import { useState, useMemo } from 'react';
import {
  Plus,
  Search,
  ArrowLeftRight,
  ArrowUpRight,
  ArrowDownLeft,
  RotateCcw,
} from 'lucide-react';
import { useFinance } from '../context/FinanceContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useDebounce } from '../hooks/useDebounce';
import { validateTransactionForm } from '../utils/validators';
import { formatCurrency, formatDate, toISODate } from '../utils/formatters';
import PageHeader from '../components/common/PageHeader';
import StatusBadge from '../components/common/StatusBadge';
import Modal from '../components/common/Modal';
import EmptyState from '../components/common/EmptyState';
import AvatarBadge from '../components/common/AvatarBadge';

const TRANSACTION_TYPES = [
  'EMI Payment',
  'Loan Disbursement',
  'Processing Fee',
  'Late Penalty',
  'Refund',
];

export default function Transactions() {
  const { transactions, customers, addTransaction } = useFinance();
  const { isAdmin, session, currency } = useAuth();
  const { showToast } = useToast();

  const [searchQuery, setSearchQuery] = useState('');
  const debouncedSearch = useDebounce(searchQuery, 200);
  const [typeFilter, setTypeFilter] = useState('All');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const [addModalOpen, setAddModalOpen] = useState(false);
  const [formValues, setFormValues] = useState({
    customerId: customers[0]?.id || '',
    type: 'EMI Payment',
    amount: '',
    date: toISODate(),
    status: 'Completed',
    notes: '',
  });
  const [formErrors, setFormErrors] = useState({});

  const filteredTransactions = useMemo(() => {
    const base = isAdmin
      ? transactions
      : transactions.filter((t) => t.customerId === session?.id);

    const q = debouncedSearch.trim().toLowerCase();
    return base.filter((t) => {
      const matchesType = typeFilter === 'All' || t.type === typeFilter;
      const matchesStart = !startDate || t.date >= startDate;
      const matchesEnd = !endDate || t.date <= endDate;
      const matchesQuery =
        !q ||
        t.id.toLowerCase().includes(q) ||
        t.customerName.toLowerCase().includes(q) ||
        (t.notes || '').toLowerCase().includes(q);
      return matchesType && matchesStart && matchesEnd && matchesQuery;
    });
  }, [
    transactions,
    isAdmin,
    session,
    debouncedSearch,
    typeFilter,
    startDate,
    endDate,
  ]);

  const openAddModal = () => {
    setFormValues({
      customerId: customers[0]?.id || '',
      type: 'EMI Payment',
      amount: '',
      date: toISODate(),
      status: 'Completed',
      notes: '',
    });
    setFormErrors({});
    setAddModalOpen(true);
  };

  const handleFieldChange = (field, value) => {
    setFormValues((prev) => ({ ...prev, [field]: value }));
    if (formErrors[field]) {
      setFormErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const handleAddSubmit = (e) => {
    e.preventDefault();
    const errors = validateTransactionForm(formValues);
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }
    const created = addTransaction(formValues);
    showToast(`Transaction ${created.id} recorded.`, 'success');
    setAddModalOpen(false);
  };

  const resetFilters = () => {
    setSearchQuery('');
    setTypeFilter('All');
    setStartDate('');
    setEndDate('');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Financial Transactions"
        subtitle="Audit disbursements, EMI collections, origination fees, and manual ledger entries."
        actions={
          isAdmin && (
            <button
              type="button"
              onClick={openAddModal}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold shadow-sm cursor-pointer transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Add Transaction</span>
            </button>
          )
        }
      />

      {/* Search & Filter Controls */}
      <div className="finova-card rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end">
        <div className="lg:col-span-2">
          <label className="block text-[11px] font-semibold text-slate-500 mb-1">
            Search Ledger
          </label>
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Transaction ID, customer name, or note..."
              className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-teal-500"
            />
          </div>
        </div>

        <div>
          <label className="block text-[11px] font-semibold text-slate-500 mb-1">
            Transaction Type
          </label>
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-teal-500"
          >
            <option value="All">All Types</option>
            {TRANSACTION_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-semibold text-slate-500 mb-1">
            From Date
          </label>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-teal-500"
          />
        </div>

        <div className="flex items-end gap-2">
          <div className="flex-1">
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">
              To Date
            </label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-teal-500"
            />
          </div>
          {(searchQuery || typeFilter !== 'All' || startDate || endDate) && (
            <button
              type="button"
              onClick={resetFilters}
              title="Reset Filters"
              className="p-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Transactions Table */}
      {filteredTransactions.length === 0 ? (
        <EmptyState
          icon={ArrowLeftRight}
          title="No transactions match your filters"
          description="Try clearing your date range or selecting a different transaction type."
        />
      ) : (
        <div className="finova-card rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="py-3.5 px-5">Transaction ID</th>
                  <th className="py-3.5 px-5">Customer</th>
                  <th className="py-3.5 px-5">Type</th>
                  <th className="py-3.5 px-5">Amount</th>
                  <th className="py-3.5 px-5">Date</th>
                  <th className="py-3.5 px-5">Status</th>
                  <th className="py-3.5 px-5">Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredTransactions.map((txn) => {
                  const isOutflow =
                    txn.type === 'Loan Disbursement' || txn.type === 'Refund';
                  return (
                    <tr key={txn.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3.5 px-5 font-mono text-xs font-semibold text-navy-900 whitespace-nowrap">
                        {txn.id}
                      </td>
                      <td className="py-3.5 px-5">
                        <div className="flex items-center gap-2.5">
                          <AvatarBadge name={txn.customerName} size="sm" />
                          <div>
                            <p className="font-semibold text-navy-900">{txn.customerName}</p>
                            <p className="text-[11px] font-mono text-slate-400">
                              {txn.customerId}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-5 whitespace-nowrap">
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700">
                          {isOutflow ? (
                            <ArrowUpRight className="w-3.5 h-3.5 text-amber-600" />
                          ) : (
                            <ArrowDownLeft className="w-3.5 h-3.5 text-teal-600" />
                          )}
                          {txn.type}
                        </span>
                      </td>
                      <td
                        className={`py-3.5 px-5 font-bold tabular-nums whitespace-nowrap ${
                          isOutflow ? 'text-navy-900' : 'text-teal-700'
                        }`}
                      >
                        {isOutflow ? '-' : '+'}
                        {formatCurrency(txn.amount, currency)}
                      </td>
                      <td className="py-3.5 px-5 text-xs text-slate-600 whitespace-nowrap">
                        {formatDate(txn.date)}
                      </td>
                      <td className="py-3.5 px-5 whitespace-nowrap">
                        <StatusBadge status={txn.status} />
                      </td>
                      <td className="py-3.5 px-5 text-xs text-slate-500 max-w-xs truncate">
                        {txn.notes || '—'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add Transaction Modal */}
      <Modal
        isOpen={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        title="Record Financial Transaction"
        subtitle="Add a manual ledger transaction entry."
      >
        <form onSubmit={handleAddSubmit} noValidate className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Customer *
              </label>
              <select
                value={formValues.customerId}
                onChange={(e) => handleFieldChange('customerId', e.target.value)}
                className={`w-full px-3.5 py-2 rounded-xl border text-sm focus:outline-none focus:border-teal-500 ${
                  formErrors.customerId ? 'border-rose-400' : 'border-slate-200'
                }`}
              >
                <option value="">Select customer...</option>
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.fullName} ({c.id})
                  </option>
                ))}
              </select>
              {formErrors.customerId && (
                <p className="mt-1 text-xs text-rose-600">{formErrors.customerId}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Transaction Type *
              </label>
              <select
                value={formValues.type}
                onChange={(e) => handleFieldChange('type', e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-teal-500"
              >
                {TRANSACTION_TYPES.map((t) => (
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
                Amount *
              </label>
              <input
                type="number"
                min="1"
                step="0.01"
                value={formValues.amount}
                onChange={(e) => handleFieldChange('amount', e.target.value)}
                placeholder="0.00"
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
                Date *
              </label>
              <input
                type="date"
                value={formValues.date}
                onChange={(e) => handleFieldChange('date', e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-teal-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Status *
              </label>
              <select
                value={formValues.status}
                onChange={(e) => handleFieldChange('status', e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-teal-500"
              >
                <option value="Completed">Completed</option>
                <option value="Pending">Pending</option>
                <option value="Failed">Failed</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Notes / Reference
            </label>
            <input
              type="text"
              value={formValues.notes}
              onChange={(e) => handleFieldChange('notes', e.target.value)}
              placeholder="e.g., Wire reference #88412"
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-teal-500"
            />
          </div>

          <div className="pt-3 flex justify-end gap-3 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setAddModalOpen(false)}
              className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl text-sm font-semibold text-white bg-teal-600 hover:bg-teal-700 cursor-pointer"
            >
              Save Transaction
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
