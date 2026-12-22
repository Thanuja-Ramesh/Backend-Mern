import { useEffect, useState } from 'react';
import { PlusCircle, Save, X } from 'lucide-react';
import { EXPENSE_CATEGORIES } from '../utils/constants';
import { getTodayISO } from '../utils/formatters';

const INITIAL_FORM = {
  category: EXPENSE_CATEGORIES[0],
  amount: '',
  date: getTodayISO(),
  description: '',
};

export default function ExpenseForm({
  editingExpense,
  onSubmit,
  onCancelEdit,
}) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (editingExpense) {
      setForm({
        category: editingExpense.category || EXPENSE_CATEGORIES[0],
        amount: String(editingExpense.amount ?? ''),
        date: editingExpense.date || getTodayISO(),
        description: editingExpense.description || '',
      });
      setErrors({});
    } else {
      setForm({
        ...INITIAL_FORM,
        date: getTodayISO(),
      });
      setErrors({});
    }
  }, [editingExpense]);

  const validate = () => {
    const nextErrors = {};
    const num = Number(form.amount);
    if (!form.category) nextErrors.category = 'Please select a category.';
    if (!form.amount || !Number.isFinite(num) || num <= 0) {
      nextErrors.amount = 'Enter a valid amount greater than ₹0.';
    }
    if (!form.date) nextErrors.date = 'Select a transaction date.';
    if (!form.description.trim()) {
      nextErrors.description = 'Enter a brief description.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    const ok = onSubmit({
      category: form.category,
      amount: Number(form.amount),
      date: form.date,
      description: form.description.trim(),
    });
    if (ok && !editingExpense) {
      setForm({
        ...INITIAL_FORM,
        date: getTodayISO(),
      });
    }
  };

  return (
    <section className="card">
      <div className="chart-card-header" style={{ marginBottom: 14 }}>
        <div>
          <h3 className="chart-card-title">
            {editingExpense ? 'Edit Expense' : 'Add New Expense'}
          </h3>
          <p className="chart-card-subtitle">
            {editingExpense
              ? 'Update details for the selected expense'
              : 'Record spending and track category budgets'}
          </p>
        </div>
        {editingExpense && onCancelEdit && (
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={onCancelEdit}
            aria-label="Cancel edit"
          >
            <X size={16} />
          </button>
        )}
      </div>

      <form className="form-grid" onSubmit={handleSubmit} noValidate>
        <div className="form-group">
          <label className="form-label" htmlFor="expense-category">
            Expense Category
          </label>
          <select
            id="expense-category"
            className={`form-control ${errors.category ? 'error' : ''}`}
            value={form.category}
            onChange={(e) => handleChange('category', e.target.value)}
          >
            {EXPENSE_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
          {errors.category && <span className="form-error">{errors.category}</span>}
        </div>

        <div className="form-row-2">
          <div className="form-group">
            <label className="form-label" htmlFor="expense-amount">
              Amount (₹)
            </label>
            <input
              id="expense-amount"
              type="number"
              min="1"
              step="0.01"
              placeholder="e.g. 1250"
              className={`form-control ${errors.amount ? 'error' : ''}`}
              value={form.amount}
              onChange={(e) => handleChange('amount', e.target.value)}
            />
            {errors.amount && <span className="form-error">{errors.amount}</span>}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="expense-date">
              Date
            </label>
            <input
              id="expense-date"
              type="date"
              className={`form-control ${errors.date ? 'error' : ''}`}
              value={form.date}
              onChange={(e) => handleChange('date', e.target.value)}
            />
            {errors.date && <span className="form-error">{errors.date}</span>}
          </div>
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="expense-description">
            Description
          </label>
          <input
            id="expense-description"
            type="text"
            maxLength={120}
            placeholder="e.g. Weekly Supermarket Groceries"
            className={`form-control ${errors.description ? 'error' : ''}`}
            value={form.description}
            onChange={(e) => handleChange('description', e.target.value)}
          />
          {errors.description && (
            <span className="form-error">{errors.description}</span>
          )}
        </div>

        <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
          <button
            type="submit"
            className="btn btn-secondary"
            style={{ flex: 1 }}
          >
            {editingExpense ? <Save size={17} /> : <PlusCircle size={17} />}
            <span>{editingExpense ? 'Update Expense' : 'Add Expense'}</span>
          </button>
          {editingExpense && onCancelEdit && (
            <button
              type="button"
              className="btn btn-outline"
              onClick={onCancelEdit}
            >
              Cancel
            </button>
          )}
        </div>
      </form>
    </section>
  );
}
