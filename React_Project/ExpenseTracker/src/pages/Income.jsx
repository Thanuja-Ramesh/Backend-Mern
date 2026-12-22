import { useMemo, useState } from 'react';
import { ArrowUpCircle, Search } from 'lucide-react';
import ConfirmDialog from '../components/ConfirmDialog';
import IncomeForm from '../components/IncomeForm';
import TransactionTable from '../components/TransactionTable';
import { useFinance } from '../context/FinanceContext';
import { INCOME_CATEGORIES } from '../utils/constants';
import { formatCurrency } from '../utils/formatters';

export default function Income() {
  const { incomes, addIncome, updateIncome, deleteIncome } = useFinance();

  const [editingIncome, setEditingIncome] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [sortBy, setSortBy] = useState('newest');

  const filteredIncomes = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();

    return incomes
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
  }, [incomes, searchTerm, selectedCategory, sortBy]);

  const filteredTotal = useMemo(
    () => filteredIncomes.reduce((acc, item) => acc + Number(item.amount || 0), 0),
    [filteredIncomes]
  );

  const handleFormSubmit = (payload) => {
    if (editingIncome) {
      const ok = updateIncome(editingIncome.id, payload);
      if (ok) setEditingIncome(null);
      return ok;
    }
    return addIncome(payload);
  };

  const handleEditClick = (record) => {
    setEditingIncome(record);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleConfirmDelete = () => {
    if (deleteTarget) {
      if (editingIncome && editingIncome.id === deleteTarget.id) {
        setEditingIncome(null);
      }
      deleteIncome(deleteTarget.id);
      setDeleteTarget(null);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Income Records</h2>
          <p>Manage salary, freelancing, business revenue, and investment returns.</p>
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
          <ArrowUpCircle size={20} style={{ color: 'var(--success)' }} />
          <div>
            <div style={{ fontSize: '0.73rem', color: 'var(--text-muted)' }}>
              Filtered Income Total ({filteredIncomes.length})
            </div>
            <div
              className="tnum"
              style={{
                fontWeight: 800,
                fontSize: '1.05rem',
                color: 'var(--success-dark)',
              }}
            >
              {formatCurrency(filteredTotal)}
            </div>
          </div>
        </div>
      </div>

      <div className="crud-layout">
        <div className="sticky-panel">
          <IncomeForm
            editingIncome={editingIncome}
            onSubmit={handleFormSubmit}
            onCancelEdit={() => setEditingIncome(null)}
          />
        </div>

        <section className="card">
          <div className="filters-bar">
            <div className="search-input-wrap">
              <Search size={16} />
              <input
                type="text"
                className="form-control"
                placeholder="Search income by description or source..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <select
              className="form-control filter-select"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              aria-label="Filter by income source"
            >
              <option value="all">All Sources</option>
              {INCOME_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            <select
              className="form-control filter-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort income records"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="highest">Highest Amount</option>
              <option value="lowest">Lowest Amount</option>
            </select>
          </div>

          <TransactionTable
            transactions={filteredIncomes}
            defaultType="income"
            onEdit={handleEditClick}
            onDelete={setDeleteTarget}
            emptyTitle="No income records found"
            emptyDescription="Add a new income entry using the form or clear your active search filters."
          />
        </section>
      </div>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title="Delete Income Record"
        message={
          deleteTarget
            ? `Are you sure you want to delete "${deleteTarget.description}" (${formatCurrency(
                deleteTarget.amount
              )})? This action cannot be undone.`
            : ''
        }
        confirmLabel="Delete Income"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
