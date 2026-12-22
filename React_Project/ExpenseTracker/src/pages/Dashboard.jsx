import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertOctagon,
  AlertTriangle,
  ArrowDownCircle,
  ArrowRight,
  ArrowUpCircle,
  CheckCircle2,
  Flame,
  PiggyBank,
  TrendingDown,
  TrendingUp,
  Wallet,
  X,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import CategoryBadge from '../components/CategoryBadge';
import ChartCard from '../components/ChartCard';
import ExpenseForm from '../components/ExpenseForm';
import IncomeForm from '../components/IncomeForm';
import SummaryCard from '../components/SummaryCard';
import TransactionTable from '../components/TransactionTable';
import { useFinance } from '../context/FinanceContext';
import {
  getCategoryExpenseBreakdown,
  getCurrentMonthDailySpending,
  getHighestSpendingCategory,
  getMonthlySeries,
} from '../utils/calculations';
import {
  formatCompactCurrency,
  formatCurrency,
  formatMonthLabel,
  getMonthKey,
} from '../utils/formatters';

function CurrencyTooltip({ active, payload, label }) {
  if (!active || !payload || payload.length === 0) return null;
  return (
    <div
      style={{
        background: 'var(--bg-surface)',
        border: '1px solid var(--border-color)',
        borderRadius: 10,
        padding: '10px 14px',
        boxShadow: 'var(--shadow-md)',
        fontSize: '0.82rem',
      }}
    >
      {label && (
        <div style={{ fontWeight: 700, marginBottom: 6, color: 'var(--text-primary)' }}>
          {label}
        </div>
      )}
      {payload.map((entry) => (
        <div
          key={entry.name}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 14,
            marginBottom: 2,
          }}
        >
          <span style={{ color: 'var(--text-secondary)' }}>{entry.name}:</span>
          <strong className="tnum" style={{ color: entry.color || 'var(--text-primary)' }}>
            {formatCurrency(entry.value)}
          </strong>
        </div>
      ))}
    </div>
  );
}

export default function Dashboard() {
  const {
    incomes,
    expenses,
    allTransactions,
    summary,
    budgetStatus,
    profile,
    isLoading,
    addIncome,
    addExpense,
  } = useFinance();

  const [quickModal, setQuickModal] = useState(null);

  const currentMonthKey = getMonthKey();
  const currentMonthLabel = formatMonthLabel(currentMonthKey, true);
  const firstName = (profile.name || 'User').split(' ')[0];

  const monthlySeries = useMemo(
    () => getMonthlySeries(incomes, expenses, 6),
    [incomes, expenses]
  );

  const dailySpending = useMemo(
    () => getCurrentMonthDailySpending(expenses, currentMonthKey),
    [expenses, currentMonthKey]
  );

  const categoryBreakdown = useMemo(
    () => getCategoryExpenseBreakdown(expenses, currentMonthKey),
    [expenses, currentMonthKey]
  );

  const highestCategory = useMemo(
    () => getHighestSpendingCategory(expenses, currentMonthKey),
    [expenses, currentMonthKey]
  );

  const recentTransactions = useMemo(
    () => allTransactions.slice(0, 6),
    [allTransactions]
  );

  if (isLoading) {
    return (
      <div>
        <div className="skeleton-grid">
          <div className="skeleton-box" />
          <div className="skeleton-box" />
          <div className="skeleton-box" />
          <div className="skeleton-box" />
        </div>
        <div className="charts-grid-2">
          <div className="skeleton-box" style={{ height: 340 }} />
          <div className="skeleton-box" style={{ height: 340 }} />
        </div>
      </div>
    );
  }

  const overallBudget = budgetStatus.overall;
  const overallWidth = Math.min(100, Math.max(0, overallBudget.percent));

  const incomeTrend =
    summary.incomeChangePct !== null
      ? {
          direction: summary.incomeChangePct >= 0 ? 'up' : 'down',
          tone: summary.incomeChangePct >= 0 ? 'positive' : 'negative',
          text: `${summary.incomeChangePct >= 0 ? '+' : ''}${summary.incomeChangePct}% MoM`,
        }
      : null;

  const expenseTrend =
    summary.expenseChangePct !== null
      ? {
          direction: summary.expenseChangePct >= 0 ? 'up' : 'down',
          tone: summary.expenseChangePct <= 0 ? 'positive' : 'negative',
          text: `${summary.expenseChangePct >= 0 ? '+' : ''}${summary.expenseChangePct}% MoM`,
        }
      : null;

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Welcome back, {firstName}</h2>
          <p>Executive snapshot of your cash flow and budgets for {currentMonthLabel}.</p>
        </div>
        <div className="header-actions">
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setQuickModal('income')}
          >
            <ArrowUpCircle size={17} />
            <span>Add Income</span>
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => setQuickModal('expense')}
          >
            <ArrowDownCircle size={17} />
            <span>Add Expense</span>
          </button>
        </div>
      </div>

      {/* 4 Summary Cards */}
      <div className="summary-grid">
        <SummaryCard
          title="Total Balance"
          value={formatCurrency(summary.totalBalance)}
          tone="navy"
          icon={Wallet}
          valueColor={summary.totalBalance < 0 ? 'var(--danger)' : undefined}
          subtext={<span>Cumulative net balance</span>}
          trend={{
            tone: summary.totalBalance >= 0 ? 'positive' : 'negative',
            text: summary.totalBalance >= 0 ? 'Positive' : 'Deficit',
          }}
        />

        <SummaryCard
          title="Total Income"
          value={formatCurrency(summary.totalIncome)}
          tone="green"
          icon={TrendingUp}
          subtext={
            <>
              <strong className="tnum" style={{ color: 'var(--success-dark)' }}>
                {formatCurrency(summary.monthlyIncome)}
              </strong>
              <span>this month</span>
            </>
          }
          trend={incomeTrend}
        />

        <SummaryCard
          title="Total Expenses"
          value={formatCurrency(summary.totalExpenses)}
          tone="red"
          icon={TrendingDown}
          subtext={
            <>
              <strong className="tnum" style={{ color: 'var(--danger)' }}>
                {formatCurrency(summary.monthlyExpenses)}
              </strong>
              <span>this month</span>
            </>
          }
          trend={expenseTrend}
        />

        <SummaryCard
          title="Monthly Savings"
          value={formatCurrency(summary.monthlySavings)}
          tone="purple"
          icon={PiggyBank}
          valueColor={
            summary.monthlySavings < 0 ? 'var(--danger)' : 'var(--success-dark)'
          }
          subtext={<span>{formatMonthLabel(currentMonthKey)} net surplus</span>}
          trend={{
            tone: summary.savingsRate >= 20 ? 'positive' : 'neutral',
            text: `${summary.savingsRate}% saved`,
          }}
        />
      </div>

      {/* Row 1: Income vs Expense & Category Pie */}
      <div className="charts-grid-asymmetric">
        <ChartCard
          title="Income vs Expense"
          subtitle="6-month cash flow comparison"
          action={
            <Link to="/analytics" className="btn btn-outline btn-sm">
              <span>Full Reports</span>
              <ArrowRight size={14} />
            </Link>
          }
        >
          <div className="chart-container">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={monthlySeries}
                margin={{ top: 8, right: 10, left: 0, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="var(--border-color)"
                />
                <XAxis
                  dataKey="month"
                  tick={{ fill: 'var(--text-muted)', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tickFormatter={formatCompactCurrency}
                  tick={{ fill: 'var(--text-muted)', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                  width={60}
                />
                <Tooltip
                  cursor={{ fill: 'var(--primary-soft)' }}
                  content={<CurrencyTooltip />}
                />
                <Legend wrapperStyle={{ fontSize: 12, paddingTop: 8 }} />
                <Bar
                  dataKey="income"
                  name="Income"
                  fill="#10B981"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={28}
                />
                <Bar
                  dataKey="expense"
                  name="Expense"
                  fill="#EF4444"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={28}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard
          title="Category-wise Expenses"
          subtitle={`Spending split for ${currentMonthLabel}`}
        >
          {categoryBreakdown.length === 0 ? (
            <div className="empty-state" style={{ padding: '56px 16px' }}>
              <h3>No expenses this month</h3>
              <p>Add an expense entry to visualize your category breakdown.</p>
            </div>
          ) : (
            <div>
              <div className="donut-wrapper">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categoryBreakdown}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={58}
                      outerRadius={86}
                      paddingAngle={3}
                    >
                      {categoryBreakdown.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip content={<CurrencyTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="donut-center">
                  <span className="donut-center-label">Month Spend</span>
                  <span className="donut-center-value">
                    {formatCompactCurrency(summary.monthlyExpenses)}
                  </span>
                </div>
              </div>

              <div className="pie-legend">
                {categoryBreakdown.slice(0, 4).map((item) => (
                  <div key={item.name} className="pie-legend-item">
                    <div className="pie-legend-row">
                      <span className="pie-legend-left">
                        <span
                          className="category-dot"
                          style={{ backgroundColor: item.color }}
                        />
                        <span>{item.name}</span>
                      </span>
                      <span className="tnum" style={{ fontWeight: 600 }}>
                        {formatCurrency(item.value)}{' '}
                        <span style={{ color: 'var(--text-muted)', fontWeight: 500 }}>
                          ({item.percentage}%)
                        </span>
                      </span>
                    </div>
                    <div className="legend-progress-track">
                      <div
                        className="legend-progress-fill"
                        style={{
                          width: `${Math.min(100, item.percentage)}%`,
                          backgroundColor: item.color,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </ChartCard>
      </div>

      {/* Row 2: Monthly Spending Overview & Budget + Highest Spending */}
      <div className="charts-grid-asymmetric">
        <ChartCard
          title="Monthly Spending Overview"
          subtitle={`Cumulative expense pace during ${currentMonthLabel}`}
        >
          <div className="chart-container">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={dailySpending}
                margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="spendingGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#7C3AED" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#7C3AED" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="var(--border-color)"
                />
                <XAxis
                  dataKey="label"
                  tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  minTickGap={18}
                />
                <YAxis
                  tickFormatter={formatCompactCurrency}
                  tick={{ fill: 'var(--text-muted)', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                  width={60}
                />
                <Tooltip content={<CurrencyTooltip />} />
                <Area
                  type="monotone"
                  dataKey="cumulative"
                  name="Cumulative Spend"
                  stroke="#7C3AED"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#spendingGradient)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Monthly Budget Progress Card */}
          <section className="card">
            <div className="chart-card-header" style={{ marginBottom: 12 }}>
              <div>
                <h3 className="chart-card-title">Monthly Budget Progress</h3>
                <p className="chart-card-subtitle">{currentMonthLabel}</p>
              </div>
              <Link to="/budgets" className="btn btn-outline btn-sm">
                Manage
              </Link>
            </div>

            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'baseline',
                marginBottom: 8,
              }}
            >
              <span className="tnum" style={{ fontSize: '1.25rem', fontWeight: 800 }}>
                {formatCurrency(overallBudget.spent)}
              </span>
              <span className="tnum" style={{ fontSize: '0.83rem', color: 'var(--text-muted)' }}>
                of {formatCurrency(overallBudget.limit)} limit
              </span>
            </div>

            <div className="progress-track">
              <div
                className={`progress-fill ${
                  overallBudget.status === 'exceeded'
                    ? 'exceeded'
                    : overallBudget.status === 'warning'
                    ? 'warning'
                    : 'healthy'
                }`}
                style={{ width: `${overallBudget.limit > 0 ? overallWidth : 0}%` }}
              />
            </div>

            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: '0.8rem',
                color: 'var(--text-muted)',
                marginTop: 8,
                marginBottom: 8,
              }}
            >
              <span className="tnum">{overallBudget.percent}% utilized</span>
              <span className="tnum">
                {overallBudget.remaining >= 0
                  ? `${formatCurrency(overallBudget.remaining)} left`
                  : `${formatCurrency(Math.abs(overallBudget.remaining))} over`}
              </span>
            </div>

            {overallBudget.status === 'exceeded' && overallBudget.limit > 0 ? (
              <div className="status-banner exceeded">
                <AlertOctagon size={15} />
                <span>Monthly budget limit exceeded!</span>
              </div>
            ) : overallBudget.status === 'warning' ? (
              <div className="status-banner warning">
                <AlertTriangle size={15} />
                <span>Approaching limit ({overallBudget.percent}% used).</span>
              </div>
            ) : (
              <div className="status-banner healthy">
                <CheckCircle2 size={15} />
                <span>
                  {budgetStatus.alerts.length > 0
                    ? `${budgetStatus.alerts.length} category alert(s) active`
                    : 'Spending is within healthy range'}
                </span>
              </div>
            )}
          </section>

          {/* Highest Spending Category Card */}
          <section className="card highest-category-box">
            <div className="chart-card-header" style={{ marginBottom: 0 }}>
              <div>
                <h3 className="chart-card-title">Highest Spending Category</h3>
                <p className="chart-card-subtitle">Top expense driver this month</p>
              </div>
              <div className="summary-icon red" style={{ width: 38, height: 38 }}>
                <Flame size={19} />
              </div>
            </div>

            {highestCategory ? (
              <div className="highlight-metric">
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 12,
                  }}
                >
                  <CategoryBadge category={highestCategory.category} />
                  <span className="tnum" style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    {highestCategory.percentage}% share
                  </span>
                </div>
                <div
                  className="tnum"
                  style={{
                    fontSize: '1.42rem',
                    fontWeight: 800,
                    marginTop: 10,
                    color: 'var(--text-primary)',
                  }}
                >
                  {formatCurrency(highestCategory.value)}
                </div>
              </div>
            ) : (
              <div style={{ color: 'var(--text-muted)', fontSize: '0.86rem' }}>
                No expenses recorded yet for {currentMonthLabel}.
              </div>
            )}
          </section>
        </div>
      </div>

      {/* Recent Transactions */}
      <ChartCard
        title="Recent Transactions"
        subtitle="Latest income and expense activity"
        action={
          <Link to="/transactions" className="btn btn-outline btn-sm">
            <span>View All</span>
            <ArrowRight size={14} />
          </Link>
        }
      >
        <TransactionTable
          transactions={recentTransactions}
          showType
          emptyTitle="No transactions yet"
          emptyDescription="Start by adding your first income or expense record."
        />
      </ChartCard>

      {/* Quick Add Modal */}
      {quickModal && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div style={{ width: '100%', maxWidth: 480, position: 'relative' }}>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              style={{ position: 'absolute', top: 16, right: 16, zIndex: 2 }}
              onClick={() => setQuickModal(null)}
              aria-label="Close quick add modal"
            >
              <X size={18} />
            </button>
            {quickModal === 'income' ? (
              <IncomeForm
                onSubmit={(payload) => {
                  const ok = addIncome(payload);
                  if (ok) setQuickModal(null);
                  return ok;
                }}
                onCancelEdit={() => setQuickModal(null)}
              />
            ) : (
              <ExpenseForm
                onSubmit={(payload) => {
                  const ok = addExpense(payload);
                  if (ok) setQuickModal(null);
                  return ok;
                }}
                onCancelEdit={() => setQuickModal(null)}
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
