import { useMemo, useState } from 'react';
import { Download, RotateCcw, Search, X } from 'lucide-react';
import ConfirmDialog from '../components/ConfirmDialog';
import ExpenseForm from '../components/ExpenseForm';
import IncomeForm from '../components/IncomeForm';
import TransactionTable from '../components/TransactionTable';
import { useFinance } from '../context/FinanceContext';
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '../utils/constants';
import { exportTransactionsToCSV, formatCurrency } from '../utils/formatters';

export default function Transactions() {
  const {
    allTransactions,
    updateIncome,
    deleteIncome,
    updateExpense,
    deleteExpense,
    notify,
  } = useFinance();

  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [sortBy, setSortBy] = useState('newest');

  const [editingItem, setEditingItem] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const availableCategories = useMemo(() => {
    if (typeFilter === 'income') return INCOME_CATEGORIES;
    if (typeFilter === 'expense') return EXPENSE_CATEGORIES;
    return Array.from(new Set([...INCOME_CATEGORIES, ...EXPENSE_CATEGORIES]));
  }, [typeFilter]);

  const handleTypeChange = (nextType) => {
    setTypeFilter(nextType);
    setCategoryFilter('all');
  };

  const filteredTransactions = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();

    return allTransactions
      .filter((tx) => {
        if (typeFilter !== 'all' && tx.type !== typeFilter) return false;
        if (categoryFilter !== 'all' && tx.category !== categoryFilter) return false;
        if (startDate && tx.date < startDate) return false;
        if (endDate && tx.date > endDate) return false;
        if (query && !tx.description.toLowerCase().includes(query)) return false;
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'oldest') {
          if (a.date !== b.date) return a.date.localeCompare(b.date);
          return (a.createdAt || 0) - (b.createdAt || 0);
        }
        if (sortBy === 'highest') {
          return Number(b.amount) - Number(a.amount);
        }
        if (sortBy === 'lowest') {
          return Number(a.amount) - Number(b.amount);
        }
        if (a.date !== b.date) return b.date.localeCompare(a.date);
        return (b.createdAt || 0) - (a.createdAt || 0);
      });
  }, [allTransactions, typeFilter, categoryFilter, startDate, endDate, searchTerm, sortBy]);

  const totals = useMemo(() => {
    return filteredTransactions.reduce(
      (acc, tx) => {
        const amt = Number(tx.amount) || 0;
        if (tx.type === 'income') acc.income += amt;
        else acc.expense += amt;
        return acc;
      },
      { income: 0, expense: 0 }
    );
  }, [filteredTransactions]);

  const hasActiveFilters =
    searchTerm ||
    typeFilter !== 'all' ||
    categoryFilter !== 'all' ||
    startDate ||
    endDate ||
    sortBy !== 'newest';

  const resetFilters = () => {
    setSearchTerm('');
    setTypeFilter('all');
    setCategoryFilter('all');
    setStartDate('');
    setEndDate('');
    setSortBy('newest');
  };

  const handleExportCSV = () => {
    if (filteredTransactions.length === 0) {
      notify('No matching transactions to export.', 'error');
      return;
    }
    exportTransactionsToCSV(filteredTransactions);
    notify(
      `Exported ${filteredTransactions.length} transaction(s) to CSV.`,
      'success'
    );
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    if (deleteTarget.type === 'income') {
      deleteIncome(deleteTarget.id);
    } else {
      deleteExpense(deleteTarget.id);
    }
    setDeleteTarget(null);
  };

  const handleEditSubmit = (payload) => {
    if (!editingItem) return false;
    const ok =
      editingItem.type === 'income'
        ? updateIncome(editingItem.id, payload)
        : updateExpense(editingItem.id, payload);
    if (ok) setEditingItem(null);
    return ok;
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>All Transactions</h2>
          <p>
            Search, filter by date range or category, sort, and export your financial ledger.
          </p>
        </div>
        <div className="header-actions">
          {hasActiveFilters && (
            <button
              type="button"
              className="btn btn-outline"
              onClick={resetFilters}
            >
              <RotateCcw size={16} />
              <span>Reset Filters</span>
            </button>
          )}
          <button
            type="button"
            className="btn btn-primary"
            onClick={handleExportCSV}
          >
            <Download size={16} />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Summary Strip */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: 14,
          marginBottom: 20,
        }}
      >
        <div className="card" style={{ padding: '14px 18px' }}>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
            Matching Records
          </div>
          <div className="tnum" style={{ fontSize: '1.25rem', fontWeight: 800, marginTop: 2 }}>
            {filteredTransactions.length}
          </div>
        </div>
        <div className="card" style={{ padding: '14px 18px' }}>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
            Filtered Income
          </div>
          <div
            className="tnum"
            style={{
              fontSize: '1.25rem',
              fontWeight: 800,
              marginTop: 2,
              color: 'var(--success-dark)',
            }}
          >
            +{formatCurrency(totals.income)}
          </div>
        </div>
        <div className="card" style={{ padding: '14px 18px' }}>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
            Filtered Expenses
          </div>
          <div
            className="tnum"
            style={{
              fontSize: '1.25rem',
              fontWeight: 800,
              marginTop: 2,
              color: 'var(--danger)',
            }}
          >
            -{formatCurrency(totals.expense)}
          </div>
        </div>
        <div className="card" style={{ padding: '14px 18px' }}>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
            Net Cash Flow
          </div>
          <div className="tnum" style={{ fontSize: '1.25rem', fontWeight: 800, marginTop: 2 }}>
            {formatCurrency(totals.income - totals.expense)}
          </div>
        </div>
      </div>

      {/* Filters & Table */}
      <section className="card">
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            marginBottom: 16,
          }}
        >
          <div className="segmented-tabs" role="tablist" aria-label="Transaction type tabs">
            <button
              type="button"
              className={`segmented-tab ${typeFilter === 'all' ? 'active' : ''}`}
              onClick={() => handleTypeChange('all')}
            >
              All Transactions
            </button>
            <button
              type="button"
              className={`segmented-tab ${typeFilter === 'income' ? 'active' : ''}`}
              onClick={() => handleTypeChange('income')}
            >
              Income
            </button>
            <button
              type="button"
              className={`segmented-tab ${typeFilter === 'expense' ? 'active' : ''}`}
              onClick={() => handleTypeChange('expense')}
            >
              Expenses
            </button>
          </div>
        </div>

        <div className="filters-bar">
          <div className="search-input-wrap">
            <Search size={16} />
            <input
              type="text"
              className="form-control"
              placeholder="Search by description..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <select
            className="form-control filter-select"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            aria-label="Filter by category"
          >
            <option value="all">All Categories</option>
            {availableCategories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <select
            className="form-control filter-select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            aria-label="Sort transactions"
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="highest">Highest Amount</option>
            <option value="lowest">Lowest Amount</option>
          </select>
        </div>

        <div className="filters-bar" style={{ marginTop: -4 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <label
              htmlFor="filter-start-date"
              style={{ fontSize: '0.82rem', color: 'var(--text-muted)', fontWeight: 600 }}
            >
              From:
            </label>
            <input
              id="filter-start-date"
              type="date"
              className="form-control"
              style={{ width: 'auto' }}
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
            />
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <label
              htmlFor="filter-end-date"
              style={{ fontSize: '0.82rem', color: 'var(--text-muted)', fontWeight: 600 }}
            >
              To:
            </label>
            <input
              id="filter-end-date"
              type="date"
              className="form-control"
              style={{ width: 'auto' }}
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
            />
          </div>
        </div>

        <TransactionTable
          transactions={filteredTransactions}
          showType
          onEdit={setEditingItem}
          onDelete={setDeleteTarget}
          emptyTitle="No matching transactions"
          emptyDescription="Try clearing date filters or searching for another description."
        />
      </section>

      {/* Edit Modal */}
      {editingItem && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div style={{ width: '100%', maxWidth: 480, position: 'relative' }}>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              style={{ position: 'absolute', top: 16, right: 16, zIndex: 2 }}
              onClick={() => setEditingItem(null)}
              aria-label="Close edit modal"
            >
              <X size={18} />
            </button>
            {editingItem.type === 'income' ? (
              <IncomeForm
                editingIncome={editingItem}
                onSubmit={handleEditSubmit}
                onCancelEdit={() => setEditingItem(null)}
              />
            ) : (
              <ExpenseForm
                editingExpense={editingItem}
                onSubmit={handleEditSubmit}
                onCancelEdit={() => setEditingItem(null)}
              />
            )}
          </div>
        </div>
      )}

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title="Delete Transaction"
        message={
          deleteTarget
            ? `Are you sure you want to delete "${deleteTarget.description}" (${formatCurrency(
                deleteTarget.amount
              )})?`
            : ''
        }
        confirmLabel="Delete"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
