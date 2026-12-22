import { useMemo } from 'react';
import { Download, TrendingUp, Users, CalendarCheck2, AlertTriangle } from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { useFinance } from '../context/FinanceContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { formatCurrency, formatCompactCurrency, exportToCsv } from '../utils/formatters';
import PageHeader from '../components/common/PageHeader';
import StatCard from '../components/common/StatCard';

const MONTHS = [
  { key: '2026-05', label: 'May' },
  { key: '2026-06', label: 'Jun' },
  { key: '2026-07', label: 'Jul' },
  { key: '2026-08', label: 'Aug' },
  { key: '2026-09', label: 'Sep' },
  { key: '2026-10', label: 'Oct' },
  { key: '2026-11', label: 'Nov' },
  { key: '2026-12', label: 'Dec' },
];

const COLORS = ['#0B1F3A', '#0D9488', '#38BDF8', '#F59E0B'];

export default function Reports() {
  const { customers, loans, emiSchedules, transactions, stats } = useFinance();
  const { currency } = useAuth();
  const { showToast } = useToast();

  // Monthly Loan & EMI Collection Report
  const monthlyPerformance = useMemo(() => {
    return MONTHS.map((m) => {
      const monthDisbursed = transactions
        .filter((t) => t.type === 'Loan Disbursement' && t.date.startsWith(m.key))
        .reduce((s, t) => s + Number(t.amount || 0), 0);

      const monthCollected = transactions
        .filter((t) => t.type === 'EMI Payment' && t.date.startsWith(m.key))
        .reduce((s, t) => s + Number(t.amount || 0), 0);

      const monthFees = transactions
        .filter((t) => t.type === 'Processing Fee' && t.date.startsWith(m.key))
        .reduce((s, t) => s + Number(t.amount || 0), 0);

      return {
        month: m.label,
        Disbursed: Math.round(monthDisbursed),
        Collected: Math.round(monthCollected),
        Fees: Math.round(monthFees),
      };
    });
  }, [transactions]);

  // Customer Growth Report
  const customerGrowth = useMemo(() => {
    let runningTotal = 0;
    return MONTHS.map((m) => {
      const newCount = customers.filter((c) =>
        String(c.registrationDate || '').startsWith(m.key)
      ).length;
      runningTotal += newCount;
      return {
        month: m.label,
        NewCustomers: newCount,
        TotalCustomers: runningTotal,
      };
    });
  }, [customers]);

  // Outstanding Loan Report by Loan Type
  const outstandingByType = useMemo(() => {
    const loanMap = new Map(loans.map((l) => [l.id, l]));
    const grouped = {};

    emiSchedules
      .filter((e) => e.status !== 'Paid')
      .forEach((e) => {
        const loan = loanMap.get(e.loanId);
        const type = loan?.loanType || 'Other';
        grouped[type] = (grouped[type] || 0) + Number(e.principalComponent || 0);
      });

    return Object.entries(grouped).map(([name, value]) => ({
      name,
      value: Math.round(value),
    }));
  }, [loans, emiSchedules]);

  // EMI Collection Health Breakdown
  const emiHealth = useMemo(() => {
    const paid = emiSchedules
      .filter((e) => e.status === 'Paid')
      .reduce((s, e) => s + Number(e.amount || 0), 0);
    const pending = emiSchedules
      .filter((e) => e.status === 'Pending')
      .reduce((s, e) => s + Number(e.amount || 0), 0);
    const overdue = emiSchedules
      .filter((e) => e.status === 'Overdue')
      .reduce((s, e) => s + Number(e.amount || 0), 0);

    return [
      { category: 'Collected (Paid)', amount: Math.round(paid) },
      { category: 'Scheduled (Pending)', amount: Math.round(pending) },
      { category: 'Past Due (Overdue)', amount: Math.round(overdue) },
    ];
  }, [emiSchedules]);

  const collectionRate = useMemo(() => {
    const dueEmis = emiSchedules.filter(
      (e) => e.status === 'Paid' || e.status === 'Overdue'
    );
    if (dueEmis.length === 0) return 100;
    const paidCount = dueEmis.filter((e) => e.status === 'Paid').length;
    return Math.round((paidCount / dueEmis.length) * 100);
  }, [emiSchedules]);

  const handleExportCsv = () => {
    const rows = loans.map((l) => ({
      LoanID: l.id,
      CustomerID: l.customerId,
      CustomerName: l.customerName,
      LoanType: l.loanType,
      PrincipalAmount: l.amount,
      InterestRate: `${l.interestRate}%`,
      DurationMonths: l.durationMonths,
      MonthlyEMI: l.monthlyEmi,
      Status: l.status,
      AppliedDate: l.applicationDate,
    }));
    exportToCsv('finova-loan-portfolio-report.csv', rows);
    showToast('Exported finova-loan-portfolio-report.csv', 'success');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reports & Financial Analytics"
        subtitle="Comprehensive monthly loan performance, customer acquisition, EMI collection, and exposure reports."
        actions={
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4 text-teal-300" />
            <span>Export Portfolio CSV</span>
          </button>
        }
      />

      {/* Executive Report Highlights */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Portfolio Disbursed"
          value={formatCurrency(stats.totalLoanAmount, currency)}
          subtitle={`${stats.activeLoansCount} active loans`}
          icon={TrendingUp}
          accent="navy"
        />
        <StatCard
          title="EMI Collection Rate"
          value={`${collectionRate}%`}
          subtitle="On-time / settled vs overdue"
          icon={CalendarCheck2}
          accent="teal"
        />
        <StatCard
          title="Customer Base"
          value={stats.totalCustomers}
          subtitle="Total registered borrowers"
          icon={Users}
          accent="sky"
        />
        <StatCard
          title="Outstanding Exposure"
          value={formatCurrency(stats.outstandingLoanAmount, currency)}
          subtitle={`${stats.overdueEmisCount} overdue installments`}
          icon={AlertTriangle}
          accent="rose"
        />
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Monthly Loan & Collection Performance */}
        <div className="finova-card rounded-2xl p-6">
          <h2 className="text-base font-bold text-navy-900">
            Monthly Loan &amp; Collection Report
          </h2>
          <p className="text-xs text-slate-500 mb-4">
            Disbursements, EMI inflows, and origination fees across 2026
          </p>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyPerformance}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="month" axisLine={false} tickLine={false} fontSize={12} />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  fontSize={12}
                  tickFormatter={(v) => formatCompactCurrency(v, currency)}
                />
                <Tooltip formatter={(val) => formatCurrency(val, currency)} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="Disbursed" fill="#0B1F3A" radius={[5, 5, 0, 0]} />
                <Bar dataKey="Collected" fill="#0D9488" radius={[5, 5, 0, 0]} />
                <Bar dataKey="Fees" fill="#38BDF8" radius={[5, 5, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Customer Growth Report */}
        <div className="finova-card rounded-2xl p-6">
          <h2 className="text-base font-bold text-navy-900">Customer Growth Report</h2>
          <p className="text-xs text-slate-500 mb-4">
            Cumulative borrower accounts &amp; monthly onboarding trend
          </p>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={customerGrowth}>
                <defs>
                  <linearGradient id="custGrowthGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0D9488" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#0D9488" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="month" axisLine={false} tickLine={false} fontSize={12} />
                <YAxis axisLine={false} tickLine={false} fontSize={12} allowDecimals={false} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Area
                  type="monotone"
                  dataKey="TotalCustomers"
                  name="Total Customers"
                  stroke="#0D9488"
                  strokeWidth={2.5}
                  fill="url(#custGrowthGrad)"
                />
                <Area
                  type="monotone"
                  dataKey="NewCustomers"
                  name="New Signups"
                  stroke="#0B1F3A"
                  strokeWidth={2}
                  fill="transparent"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* EMI Collection Report */}
        <div className="finova-card rounded-2xl p-6">
          <h2 className="text-base font-bold text-navy-900">EMI Collection Status Report</h2>
          <p className="text-xs text-slate-500 mb-4">
            Comparison of collected, scheduled, and overdue EMI amounts
          </p>
          <div className="h-68 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={emiHealth} layout="vertical" margin={{ left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" horizontal={false} />
                <XAxis
                  type="number"
                  axisLine={false}
                  tickLine={false}
                  fontSize={12}
                  tickFormatter={(v) => formatCompactCurrency(v, currency)}
                />
                <YAxis
                  type="category"
                  dataKey="category"
                  axisLine={false}
                  tickLine={false}
                  width={130}
                  fontSize={12}
                />
                <Tooltip formatter={(val) => formatCurrency(val, currency)} />
                <Bar dataKey="amount" name="Amount" radius={[0, 6, 6, 0]} barSize={28}>
                  {emiHealth.map((entry, idx) => (
                    <Cell
                      key={entry.category}
                      fill={idx === 0 ? '#0D9488' : idx === 1 ? '#F59E0B' : '#E11D48'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Outstanding Loan Report */}
        <div className="finova-card rounded-2xl p-6 flex flex-col">
          <h2 className="text-base font-bold text-navy-900">
            Outstanding Loan Principal by Type
          </h2>
          <p className="text-xs text-slate-500 mb-4">
            Remaining principal exposure segmented by loan category
          </p>
          <div className="h-56 w-full flex-1">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={outstandingByType}
                  cx="50%"
                  cy="50%"
                  innerRadius={52}
                  outerRadius={80}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {outstandingByType.map((entry, idx) => (
                    <Cell key={entry.name} fill={COLORS[idx % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(val) => formatCurrency(val, currency)} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 gap-2 pt-3 border-t border-slate-100">
            {outstandingByType.map((item, idx) => (
              <div key={item.name} className="flex items-center justify-between text-xs px-2">
                <span className="flex items-center gap-1.5 text-slate-600 truncate">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: COLORS[idx % COLORS.length] }}
                  />
                  {item.name}
                </span>
                <span className="font-bold text-navy-900 tabular-nums">
                  {formatCurrency(item.value, currency)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
