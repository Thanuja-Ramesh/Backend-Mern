import { useEffect, useState } from 'react';
import {
  AlertOctagon,
  AlertTriangle,
  CheckCircle2,
  PiggyBank,
  Save,
} from 'lucide-react';
import BudgetCard from '../components/BudgetCard';
import { useFinance } from '../context/FinanceContext';
import { formatCurrency, formatMonthLabel } from '../utils/formatters';

export default function Budgets() {
  const {
    budgets,
    budgetStatus,
    updateMonthlyBudget,
    updateCategoryBudget,
  } = useFinance();

  const [monthlyInput, setMonthlyInput] = useState(
    String(budgets.monthlyBudget ?? 0)
  );
  const [categoryFilter, setCategoryFilter] = useState('all');

  useEffect(() => {
    setMonthlyInput(String(budgets.monthlyBudget ?? 0));
  }, [budgets.monthlyBudget]);

  const handleSaveMonthly = (e) => {
    e.preventDefault();
    const parsed = monthlyInput.trim() === '' ? Number.NaN : Number(monthlyInput);
    updateMonthlyBudget(parsed);
  };

  const { overall, categories, alerts, monthKey } = budgetStatus;
  const monthLabel = formatMonthLabel(monthKey, true);
  const overallProgress = Math.min(100, Math.max(0, overall.percent));
  const totalCategoryBudgets = categories.reduce(
    (sum, item) => sum + Number(item.limit || 0),
    0
  );

  const filteredCategories = categories.filter((item) => {
    if (categoryFilter === 'alerts') {
      return (
        (item.status === 'warning' || item.status === 'exceeded') &&
        item.limit > 0
      );
    }
    if (categoryFilter === 'healthy') {
      return item.status === 'healthy';
    }
    return true;
  });

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Budget Planning ({monthLabel})</h2>
          <p>
            Set overall and category-wise spending caps. Alerts trigger at 80% usage.
          </p>
        </div>
      </div>

      {/* Active Threshold Alerts */}
      {alerts.length > 0 && (
        <div style={{ marginBottom: 20 }}>
          {alerts.map((alert) => (
            <div
              key={alert.id}
              className={`alert-strip ${
                alert.level === 'danger' ? 'danger' : 'warning'
              }`}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                {alert.level === 'danger' ? (
                  <AlertOctagon size={19} style={{ flexShrink: 0 }} />
                ) : (
                  <AlertTriangle size={19} style={{ flexShrink: 0 }} />
                )}
                <div>
                  <strong style={{ marginRight: 6 }}>{alert.category}:</strong>
                  <span>{alert.message}</span>
                </div>
              </div>
              <span
                style={{
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.04em',
                }}
              >
                {alert.level === 'danger' ? 'Exceeded' : '80%+ Warning'}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Monthly Overall Budget Card */}
      <section className="card" style={{ marginBottom: 24 }}>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 18,
            marginBottom: 18,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div className="summary-icon navy">
              <PiggyBank size={22} />
            </div>
            <div>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>
                Overall Monthly Budget
              </h3>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                Combined category limits total {formatCurrency(totalCategoryBudgets)}
              </p>
            </div>
          </div>

          <form
            onSubmit={handleSaveMonthly}
            style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}
          >
            <label
              htmlFor="monthly-budget-input"
              style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--text-secondary)' }}
            >
              Monthly Cap (₹):
            </label>
            <input
              id="monthly-budget-input"
              type="number"
              min="0"
              step="500"
              className="form-control"
              style={{ width: 160 }}
              value={monthlyInput}
              onChange={(e) => setMonthlyInput(e.target.value)}
            />
            <button type="submit" className="btn btn-primary">
              <Save size={16} />
              <span>Save Budget</span>
            </button>
          </form>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
            gap: 14,
            marginBottom: 16,
          }}
        >
          <div className="highlight-metric">
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              Monthly Budget
            </div>
            <div className="tnum" style={{ fontSize: '1.25rem', fontWeight: 800, marginTop: 4 }}>
              {formatCurrency(overall.limit)}
            </div>
          </div>

          <div className="highlight-metric">
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              Spent This Month
            </div>
            <div className="tnum" style={{ fontSize: '1.25rem', fontWeight: 800, marginTop: 4 }}>
              {formatCurrency(overall.spent)}
            </div>
          </div>

          <div className="highlight-metric">
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              {overall.remaining < 0 ? 'Exceeded By' : 'Remaining Budget'}
            </div>
            <div
              className="tnum"
              style={{
                fontSize: '1.25rem',
                fontWeight: 800,
                marginTop: 4,
                color:
                  overall.remaining < 0 ? 'var(--danger)' : 'var(--success-dark)',
              }}
            >
              {formatCurrency(Math.abs(overall.remaining))}
            </div>
          </div>

          <div className="highlight-metric">
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              Utilization
            </div>
            <div className="tnum" style={{ fontSize: '1.25rem', fontWeight: 800, marginTop: 4 }}>
              {overall.limit > 0 ? `${overall.percent}%` : '—'}
            </div>
          </div>
        </div>

        <div className="progress-track" style={{ height: 12 }}>
          <div
            className={`progress-fill ${
              overall.status === 'exceeded'
                ? 'exceeded'
                : overall.status === 'warning'
                ? 'warning'
                : 'healthy'
            }`}
            style={{ width: `${overall.limit > 0 ? overallProgress : 0}%` }}
          />
        </div>

        <div style={{ marginTop: 12 }}>
          {overall.status === 'exceeded' && overall.limit > 0 ? (
            <div className="status-banner exceeded">
              <AlertOctagon size={16} />
              <span>
                Alert: You have exceeded your overall monthly budget by{' '}
                {formatCurrency(Math.abs(overall.remaining))}.
              </span>
            </div>
          ) : overall.status === 'warning' ? (
            <div className="status-banner warning">
              <AlertTriangle size={16} />
              <span>
                Warning: You have consumed {overall.percent}% of your overall monthly budget.
              </span>
            </div>
          ) : (
            <div className="status-banner healthy">
              <CheckCircle2 size={16} />
              <span>Overall monthly spending is well within your target limit.</span>
            </div>
          )}
        </div>
      </section>

      {/* Category-wise Budgets */}
      <div className="page-header" style={{ marginBottom: 16 }}>
        <div>
          <h3 style={{ fontSize: '1.15rem', fontWeight: 700 }}>
            Category-wise Budgets
          </h3>
          <p>Click Edit on any category card to adjust its monthly spending limit.</p>
        </div>

        <div className="segmented-tabs" role="tablist" aria-label="Filter budget categories">
          <button
            type="button"
            className={`segmented-tab ${categoryFilter === 'all' ? 'active' : ''}`}
            onClick={() => setCategoryFilter('all')}
          >
            All ({categories.length})
          </button>
          <button
            type="button"
            className={`segmented-tab ${categoryFilter === 'alerts' ? 'active' : ''}`}
            onClick={() => setCategoryFilter('alerts')}
          >
            Alerts (
            {
              categories.filter(
                (c) => (c.status === 'warning' || c.status === 'exceeded') && c.limit > 0
              ).length
            }
            )
          </button>
          <button
            type="button"
            className={`segmented-tab ${categoryFilter === 'healthy' ? 'active' : ''}`}
            onClick={() => setCategoryFilter('healthy')}
          >
            On Track ({categories.filter((c) => c.status === 'healthy').length})
          </button>
        </div>
      </div>

      {filteredCategories.length === 0 ? (
        <div className="card empty-state">
          <div className="empty-state-icon">
            <CheckCircle2 size={24} style={{ color: 'var(--success)' }} />
          </div>
          <h3>No categories match this filter</h3>
          <p>Switch back to All Categories to view all budget allocations.</p>
        </div>
      ) : (
        <div className="budget-grid">
          {filteredCategories.map((item) => (
            <BudgetCard
              key={item.category}
              item={item}
              onSaveLimit={updateCategoryBudget}
            />
          ))}
        </div>
      )}
    </div>
  );
}
