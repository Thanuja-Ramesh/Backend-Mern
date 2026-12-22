import { useMemo, useState } from 'react';
import { ArrowDownCircle, Search } from 'lucide-react';
import ConfirmDialog from '../components/ConfirmDialog';
import ExpenseForm from '../components/ExpenseForm';
import TransactionTable from '../components/TransactionTable';
import { useFinance } from '../context/FinanceContext';
import { EXPENSE_CATEGORIES } from '../utils/constants';
import { formatCurrency } from '../utils/formatters';

export default function Expenses() {
  const { expenses, addExpense, updateExpense, deleteExpense } = useFinance();

  const [editingExpense, setEditingExpense] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [sortBy, setSortBy] = useState('newest');

  const filteredExpenses = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();

    return expenses
      .filter((item) => {
        const matchesCategory =
          selectedCategory === 'all' || item.category === selectedCategory;
        const matchesSearch =
          !query ||
          item.description.toLowerCase().includes(query) ||
          item.category.toLowerCase().includes(query);
        return matchesCategory && matchesSearch;
      })
      .sort((a, b) => {
        if (sortBy === 'oldest') {
          return a.date.localeCompare(b.date);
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
  }, [expenses, searchTerm, selectedCategory, sortBy]);

  const filteredTotal = useMemo(
    () =>
      filteredExpenses.reduce((acc, item) => acc + Number(item.amount || 0), 0),
    [filteredExpenses]
  );

  const handleFormSubmit = (payload) => {
    if (editingExpense) {
      const ok = updateExpense(editingExpense.id, payload);
      if (ok) setEditingExpense(null);
      return ok;
    }
    return addExpense(payload);
  };

  const handleEditClick = (record) => {
    setEditingExpense(record);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleConfirmDelete = () => {
    if (deleteTarget) {
      if (editingExpense && editingExpense.id === deleteTarget.id) {
        setEditingExpense(null);
      }
      deleteExpense(deleteTarget.id);
      setDeleteTarget(null);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Expense Records</h2>
          <p>Log daily spending, filter by category, and keep expenses under control.</p>
        </div>
        <div
          className="card"
          style={{
            padding: '10px 16px',
            display: 'flex',
            alignItems: 'center',
            gap: 10,
          }}
        >
          <ArrowDownCircle size={20} style={{ color: 'var(--danger)' }} />
          <div>
            <div style={{ fontSize: '0.73rem', color: 'var(--text-muted)' }}>
              Filtered Expense Total ({filteredExpenses.length})
            </div>
            <div
              className="tnum"
              style={{
                fontWeight: 800,
                fontSize: '1.05rem',
                color: 'var(--danger)',
              }}
            >
              {formatCurrency(filteredTotal)}
            </div>
          </div>
        </div>
      </div>

      <div className="crud-layout">
        <div className="sticky-panel">
          <ExpenseForm
            editingExpense={editingExpense}
            onSubmit={handleFormSubmit}
            onCancelEdit={() => setEditingExpense(null)}
          />
        </div>

        <section className="card">
          <div className="filters-bar">
            <div className="search-input-wrap">
              <Search size={16} />
              <input
                type="text"
                className="form-control"
                placeholder="Search expenses by description or category..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <select
              className="form-control filter-select"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              aria-label="Filter by expense category"
            >
              <option value="all">All Categories</option>
              {EXPENSE_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            <select
              className="form-control filter-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort expense records"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="highest">Highest Amount</option>
              <option value="lowest">Lowest Amount</option>
            </select>
          </div>

          <TransactionTable
            transactions={filteredExpenses}
            defaultType="expense"
            onEdit={handleEditClick}
            onDelete={setDeleteTarget}
            emptyTitle="No expense records found"
            emptyDescription="Add a new expense using the form or clear your active filters."
          />
        </section>
      </div>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title="Delete Expense Record"
        message={
          deleteTarget
            ? `Are you sure you want to delete "${deleteTarget.description}" (${formatCurrency(
                deleteTarget.amount
              )})? This action cannot be undone.`
            : ''
        }
        confirmLabel="Delete Expense"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
