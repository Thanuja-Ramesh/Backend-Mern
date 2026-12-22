import { useMemo, useState } from 'react';
import { Calendar, Download, Flame, PiggyBank, TrendingDown } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import ChartCard from '../components/ChartCard';
import SummaryCard from '../components/SummaryCard';
import { useFinance } from '../context/FinanceContext';
import {
  getCategoryExpenseBreakdown,
  getHighestSpendingCategory,
  getMonthlySeries,
  getWeeklySpendingSeries,
} from '../utils/calculations';
import {
  exportTransactionsToCSV,
  formatCompactCurrency,
  formatCurrency,
  formatMonthLabel,
  getMonthKey,
} from '../utils/formatters';

function AnalyticsTooltip({ active, payload, label }) {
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

export default function Analytics() {
  const { incomes, expenses, allTransactions, summary, notify } = useFinance();
  const [pieScope, setPieScope] = useState('month');
  const [monthWindow, setMonthWindow] = useState(6);

  const currentMonthKey = getMonthKey();
  const currentMonthLabel = formatMonthLabel(currentMonthKey, true);

  const monthlySeries = useMemo(
    () => getMonthlySeries(incomes, expenses, monthWindow),
    [incomes, expenses, monthWindow]
  );

  const weeklySeries = useMemo(
    () => getWeeklySpendingSeries(expenses),
    [expenses]
  );

  const categoryBreakdown = useMemo(
    () =>
      getCategoryExpenseBreakdown(
        expenses,
        pieScope === 'month' ? currentMonthKey : null
      ),
    [expenses, pieScope, currentMonthKey]
  );

  const pieTotal = useMemo(
    () => categoryBreakdown.reduce((sum, item) => sum + item.value, 0),
    [categoryBreakdown]
  );

  const highestCategory = useMemo(
    () => getHighestSpendingCategory(expenses, currentMonthKey),
    [expenses, currentMonthKey]
  );

  const weeklyTotal = useMemo(
    () => weeklySeries.reduce((sum, day) => sum + day.amount, 0),
    [weeklySeries]
  );

  const avgDailyMonthlySpend = useMemo(() => {
    const dayOfMonth = Math.max(1, new Date().getDate());
    return summary.monthlyExpenses / dayOfMonth;
  }, [summary.monthlyExpenses]);

  const handleExport = () => {
    if (allTransactions.length === 0) {
      notify('No transactions to export.', 'error');
      return;
    }
    exportTransactionsToCSV(allTransactions, 'fintrack-analytics-report.csv');
    notify('Financial report exported to CSV.', 'success');
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Analytics & Insights</h2>
          <p>
            Interactive financial reports generated dynamically from your real transactions.
          </p>
        </div>
        <div className="header-actions">
          <div className="segmented-tabs" role="tablist" aria-label="Timeframe selector">
            <button
              type="button"
              className={`segmented-tab ${monthWindow === 3 ? 'active' : ''}`}
              onClick={() => setMonthWindow(3)}
            >
              3 Months
            </button>
            <button
              type="button"
              className={`segmented-tab ${monthWindow === 6 ? 'active' : ''}`}
              onClick={() => setMonthWindow(6)}
            >
              6 Months
            </button>
          </div>
          <button type="button" className="btn btn-primary" onClick={handleExport}>
            <Download size={16} />
            <span>Download CSV</span>
          </button>
        </div>
      </div>

      {/* Key Analytical Metrics */}
      <div className="summary-grid">
        <SummaryCard
          title="Total Monthly Expenses"
          value={formatCurrency(summary.monthlyExpenses)}
          tone="red"
          icon={TrendingDown}
          subtext={`Recorded in ${currentMonthLabel}`}
        />

        <SummaryCard
          title="Highest Spending Category"
          value={highestCategory ? highestCategory.category : 'None'}
          tone="purple"
          icon={Flame}
          subtext={
            highestCategory
              ? `${formatCurrency(highestCategory.value)} (${highestCategory.percentage}%)`
              : 'No expenses this month'
          }
        />

        <SummaryCard
          title="Monthly Savings"
          value={formatCurrency(summary.monthlySavings)}
          tone="green"
          icon={PiggyBank}
          valueColor={
            summary.monthlySavings < 0 ? 'var(--danger)' : 'var(--success-dark)'
          }
          subtext="Net surplus this month"
          trend={{
            tone: summary.savingsRate >= 20 ? 'positive' : 'neutral',
            text: `${summary.savingsRate}% rate`,
          }}
        />

        <SummaryCard
          title="Avg Daily Spend (Month)"
          value={formatCurrency(avgDailyMonthlySpend)}
          tone="navy"
          icon={Calendar}
          subtext={`Last 7 days: ${formatCurrency(weeklyTotal)}`}
        />
      </div>

      {/* Charts Row 1 */}
      <div className="charts-grid-2">
        <ChartCard
          title="Monthly Income vs Expense"
          subtitle={`${monthWindow}-month comparative cash flow`}
        >
          <div className="chart-container tall">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlySeries}>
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
                  content={<AnalyticsTooltip />}
                />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar
                  dataKey="income"
                  name="Income"
                  fill="#10B981"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={30}
                />
                <Bar
                  dataKey="expense"
                  name="Expense"
                  fill="#EF4444"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={30}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard
          title="Category-wise Expense Distribution"
          subtitle={
            pieScope === 'month'
              ? `Breakdown for ${currentMonthLabel}`
              : 'All-time expense breakdown'
          }
          action={
            <div className="segmented-tabs">
              <button
                type="button"
                className={`segmented-tab ${pieScope === 'month' ? 'active' : ''}`}
                onClick={() => setPieScope('month')}
              >
                This Month
              </button>
              <button
                type="button"
                className={`segmented-tab ${pieScope === 'all' ? 'active' : ''}`}
                onClick={() => setPieScope('all')}
              >
                All Time
              </button>
            </div>
          }
        >
          {categoryBreakdown.length === 0 ? (
            <div className="empty-state" style={{ padding: '70px 16px' }}>
              <h3>No expense data</h3>
              <p>Add expenses to view your category distribution pie chart.</p>
            </div>
          ) : (
            <div className="analytics-pie-layout">
              <div className="donut-wrapper" style={{ height: 260 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categoryBreakdown}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={62}
                      outerRadius={94}
                      paddingAngle={3}
                    >
                      {categoryBreakdown.map((item) => (
                        <Cell key={item.name} fill={item.color} />
                      ))}
                    </Pie>
                    <Tooltip content={<AnalyticsTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="donut-center">
                  <span className="donut-center-label">Total</span>
                  <span className="donut-center-value">
                    {formatCompactCurrency(pieTotal)}
                  </span>
                </div>
              </div>

              <div className="pie-legend" style={{ marginTop: 0 }}>
                {categoryBreakdown.map((item) => (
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
                        {item.percentage}%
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

      {/* Charts Row 2 */}
      <div className="charts-grid-2">
        <ChartCard
          title="Weekly Spending Trend"
          subtitle="Daily expenditure over the last 7 days"
        >
          <div className="chart-container tall">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={weeklySeries}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="var(--border-color)"
                />
                <XAxis
                  dataKey="shortDay"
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
                <Tooltip content={<AnalyticsTooltip />} />
                <Line
                  type="monotone"
                  dataKey="amount"
                  name="Daily Spend"
                  stroke="#7C3AED"
                  strokeWidth={3}
                  dot={{ r: 4, fill: '#7C3AED', strokeWidth: 2, stroke: '#fff' }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard
          title="Monthly Savings Analysis"
          subtitle="Net monthly surplus (Income minus Expenses)"
        >
          <div className="chart-container tall">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlySeries}>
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
                  content={<AnalyticsTooltip />}
                />
                <Bar
                  dataKey="savings"
                  name="Net Savings"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={36}
                >
                  {monthlySeries.map((entry) => (
                    <Cell
                      key={entry.monthKey}
                      fill={entry.savings >= 0 ? '#1E3A8A' : '#EF4444'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>
      </div>
    </div>
  );
}
