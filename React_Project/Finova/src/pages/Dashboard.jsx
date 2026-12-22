import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  FileText,
  Landmark,
  Clock,
  DollarSign,
  IndianRupee,
  TrendingUp,
  AlertTriangle,
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  Plus,
  CreditCard,
  FileCheck2,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { useAuth } from '../context/AuthContext';
import { useFinance } from '../context/FinanceContext';
import { formatCurrency, formatCompactCurrency, formatDate } from '../utils/formatters';
import StatCard from '../components/common/StatCard';
import StatusBadge from '../components/common/StatusBadge';
import PageHeader from '../components/common/PageHeader';
import AvatarBadge from '../components/common/AvatarBadge';
import WorkflowStepper from '../components/common/WorkflowStepper';

const PIE_COLORS = ['#0B1F3A', '#0D9488', '#38BDF8', '#F59E0B'];

export default function Dashboard() {
  const { isAdmin, isVerifier, session, currency } = useAuth();
  const { loans, emiSchedules, transactions, verifications, stats } = useFinance();

  const CurrencyIcon = currency === 'INR' ? IndianRupee : DollarSign;

  const monthlyData = useMemo(() => {
    const months = [
      { key: '2026-06', label: 'Jun' },
      { key: '2026-07', label: 'Jul' },
      { key: '2026-08', label: 'Aug' },
      { key: '2026-09', label: 'Sep' },
      { key: '2026-10', label: 'Oct' },
      { key: '2026-11', label: 'Nov' },
      { key: '2026-12', label: 'Dec' },
    ];

    return months.map((m) => {
      const monthTxns = transactions.filter((t) => String(t.date || '').startsWith(m.key));
      const disbursed = monthTxns
        .filter((t) => t.type === 'Loan Disbursement')
        .reduce((sum, t) => sum + Number(t.amount || 0), 0);
      const emiCollected = monthTxns
        .filter((t) => t.type === 'EMI Payment')
        .reduce((sum, t) => sum + Number(t.amount || 0), 0);

      return {
        month: m.label,
        Disbursed: Math.round(disbursed),
        Collected: Math.round(emiCollected),
      };
    });
  }, [transactions]);

  const loanTypeData = useMemo(() => {
    const grouped = {};
    loans.forEach((l) => {
      if (l.status === 'Rejected') return;
      grouped[l.loanType] = (grouped[l.loanType] || 0) + Number(l.amount || 0);
    });
    return Object.entries(grouped).map(([name, value]) => ({
      name,
      value: Math.round(value),
    }));
  }, [loans]);

  if (isVerifier) {
    return <VerifierDashboard session={session} currency={currency} />;
  }

  if (!isAdmin) {
    return <CustomerDashboard session={session} currency={currency} />;
  }

  const pendingApplications = loans.filter((l) => l.status === 'Pending').slice(0, 5);
  const overdueEmis = emiSchedules.filter((e) => e.status === 'Overdue').slice(0, 5);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Executive Financial Dashboard"
        subtitle="Real-time overview of Finova Finance portfolio, disbursements, EMI collections, and credit risk."
        actions={
          <>
            <Link
              to="/loan-applications"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-sm font-semibold shadow-sm transition-colors"
            >
              <Plus className="w-4 h-4 text-teal-300" />
              <span>New Loan Application</span>
            </Link>
            <Link
              to="/emi-payments"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-gradient-to-r from-teal-600 to-teal-500 hover:from-teal-700 hover:to-teal-600 text-white text-sm font-semibold shadow-md shadow-teal-600/20 transition-all"
            >
              <CreditCard className="w-4 h-4" />
              <span>Record EMI Payment</span>
            </Link>
          </>
        }
      />

      {/* Row 1: 3 Primary Financial KPI Cards (Symmetrical Featured Row) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatCard
          featured
          title="Total Loan Amount"
          value={formatCurrency(stats.totalLoanAmount, currency)}
          trend="Disbursed"
          subtitle="Active & completed principal"
          icon={CurrencyIcon}
          accent="navy"
        />
        <StatCard
          featured
          title="Total EMI Collected"
          value={formatCurrency(stats.totalEmiCollected, currency)}
          trend="Inflow"
          subtitle="Cumulative installments settled"
          icon={TrendingUp}
          accent="teal"
        />
        <StatCard
          featured
          title="Outstanding Loan Amount"
          value={formatCurrency(stats.outstandingLoanAmount, currency)}
          trend={stats.overdueEmisCount > 0 ? `${stats.overdueEmisCount} Overdue` : 'Healthy'}
          subtitle={`${formatCurrency(stats.overdueAmount, currency)} overdue`}
          icon={AlertTriangle}
          accent="rose"
        />
      </div>

      {/* Row 2: 4 Operational KPI Cards (Balanced 4-Column Row) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="Total Customers"
          value={stats.totalCustomers}
          subtitle="Registered borrower profiles"
          icon={Users}
          accent="navy"
        />
        <StatCard
          title="Total Loans"
          value={stats.totalLoans}
          subtitle={`${stats.completedLoansCount} completed loans`}
          icon={FileText}
          accent="sky"
        />
        <StatCard
          title="Active Loans"
          value={stats.activeLoansCount}
          subtitle="Currently under repayment"
          icon={Landmark}
          accent="emerald"
        />
        <StatCard
          title="Pending Applications"
          value={stats.pendingLoansCount}
          subtitle={`${stats.approvedLoansCount} approved awaiting disbursal`}
          icon={Clock}
          accent="amber"
        />
      </div>

      {/* Analytics Charts Row */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Monthly Financial Analytics Bar Chart */}
        <div className="xl:col-span-2 finova-card rounded-2xl p-6">
          <div className="flex items-center justify-between gap-4 mb-5">
            <div>
              <h2 className="font-display text-base font-bold text-navy-900">
                Monthly Financial Analytics
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Loan disbursements vs. EMI collections (2026)
              </p>
            </div>
            <Link
              to="/reports"
              className="text-xs font-semibold text-teal-700 hover:text-teal-800 inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-teal-50 hover:bg-teal-100 transition-colors"
            >
              Full Reports <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="h-76 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="finovaNavyBar" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#173B69" />
                    <stop offset="100%" stopColor="#0B1F3A" />
                  </linearGradient>
                  <linearGradient id="finovaTealBar" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#14B8A6" />
                    <stop offset="100%" stopColor="#0D9488" />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis
                  dataKey="month"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#64748B', fontSize: 12 }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#64748B', fontSize: 12 }}
                  tickFormatter={(v) => formatCompactCurrency(v, currency)}
                />
                <Tooltip
                  formatter={(value) => formatCurrency(value, currency)}
                  cursor={{ fill: 'rgba(15, 41, 74, 0.04)' }}
                  contentStyle={{
                    borderRadius: '14px',
                    border: '1px solid #E2E8F0',
                    boxShadow: '0 12px 24px -6px rgba(11, 31, 58, 0.14)',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                <Bar
                  dataKey="Disbursed"
                  name="Loan Disbursed"
                  fill="url(#finovaNavyBar)"
                  radius={[7, 7, 0, 0]}
                  maxBarSize={36}
                />
                <Bar
                  dataKey="Collected"
                  name="EMI Collected"
                  fill="url(#finovaTealBar)"
                  radius={[7, 7, 0, 0]}
                  maxBarSize={36}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Loan Portfolio Pie Chart */}
        <div className="finova-card rounded-2xl p-6 flex flex-col">
          <div className="mb-4">
            <h2 className="font-display text-base font-bold text-navy-900">
              Portfolio by Loan Type
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Principal distribution across product lines
            </p>
          </div>
          <div className="h-60 w-full flex-1">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={loanTypeData}
                  cx="50%"
                  cy="50%"
                  innerRadius={58}
                  outerRadius={86}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {loanTypeData.map((entry, idx) => (
                    <Cell
                      key={entry.name}
                      fill={PIE_COLORS[idx % PIE_COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(val) => formatCurrency(val, currency)}
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid #E2E8F0',
                    fontSize: '12px',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-2.5 mt-2 pt-3 border-t border-slate-100">
            {loanTypeData.map((item, idx) => (
              <div key={item.name} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }}
                  />
                  <span className="font-medium text-slate-700">{item.name}</span>
                </div>
                <span className="font-bold text-navy-900 tabular-nums">
                  {formatCurrency(item.value, currency)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Action Queues Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pending Applications Queue */}
        <div className="finova-card rounded-2xl overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
            <div>
              <h3 className="font-display text-base font-bold text-navy-900">
                Pending Loan Applications
              </h3>
              <p className="text-xs text-slate-500">Applications awaiting underwriting</p>
            </div>
            <Link
              to="/loan-applications"
              className="text-xs font-semibold text-teal-700 hover:text-teal-800 inline-flex items-center gap-1"
            >
              Manage <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="divide-y divide-slate-100">
            {pendingApplications.length === 0 ? (
              <div className="p-8 text-center text-sm text-slate-500">
                No pending loan applications right now.
              </div>
            ) : (
              pendingApplications.map((loan) => (
                <div
                  key={loan.id}
                  className="px-6 py-3.5 flex items-center justify-between gap-4 hover:bg-slate-50/70 transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <AvatarBadge name={loan.customerName} size="md" />
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-navy-900 truncate">
                          {loan.customerName}
                        </span>
                        <span className="text-[11px] text-slate-400 font-mono">
                          {loan.id}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {loan.loanType} • {loan.durationMonths} mos @ {loan.interestRate}%
                      </p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-sm font-bold text-navy-900 tabular-nums mb-1">
                      {formatCurrency(loan.amount, currency)}
                    </p>
                    <StatusBadge status={loan.workflowStage || loan.status} />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Overdue EMIs Watchlist */}
        <div className="finova-card rounded-2xl overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
            <div>
              <h3 className="font-display text-base font-bold text-navy-900">
                Overdue EMI Watchlist
              </h3>
              <p className="text-xs text-slate-500">Installments past due date</p>
            </div>
            <Link
              to="/emi-payments"
              className="text-xs font-semibold text-teal-700 hover:text-teal-800 inline-flex items-center gap-1"
            >
              Collect EMIs <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="divide-y divide-slate-100">
            {overdueEmis.length === 0 ? (
              <div className="p-8 text-center text-sm text-slate-500 flex flex-col items-center gap-2">
                <CheckCircle2 className="w-7 h-7 text-emerald-500" />
                <span>Zero overdue EMIs! Portfolio health is 100%.</span>
              </div>
            ) : (
              overdueEmis.map((emi) => (
                <div
                  key={emi.id}
                  className="px-6 py-3.5 flex items-center justify-between gap-4 hover:bg-rose-50/30 transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <AvatarBadge name={emi.customerName} size="md" />
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-navy-900 truncate">
                          {emi.customerName}
                        </span>
                        <span className="text-[11px] text-slate-400 font-mono">
                          {emi.loanId}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5">
                        EMI #{emi.installmentNumber} • Due {formatDate(emi.dueDate)}
                      </p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-sm font-bold text-rose-600 tabular-nums mb-1">
                      {formatCurrency(emi.amount, currency)}
                    </p>
                    <StatusBadge status={emi.status} />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Admin Uploaded Verification Documents & Pipeline Summary */}
      <div className="finova-card rounded-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div className="flex items-center gap-2.5">
            <FileCheck2 className="w-5 h-5 text-teal-600" />
            <div>
              <h3 className="font-display text-base font-bold text-navy-900">
                Submitted Verification Documents &amp; Pipeline
              </h3>
              <p className="text-xs text-slate-500">
                {stats.adminIntakeCount} at Admin Intake • {stats.verificationTeamCount} with Verification Team • {stats.loanOfficerReviewCount} returned for Approval
              </p>
            </div>
          </div>
          <Link
            to="/loan-verification"
            className="text-xs font-semibold text-teal-700 hover:text-teal-800 inline-flex items-center gap-1"
          >
            Review Docs <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
        <div className="divide-y divide-slate-100">
          {verifications.slice(0, 5).map((ver) => {
            const linkedLoan = loans.find((l) => l.id === ver.loanId);
            const stage = linkedLoan?.workflowStage || linkedLoan?.status || 'Pending';
            return (
              <div
                key={ver.id}
                className="px-6 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/70 transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <AvatarBadge name={ver.applicantName} size="md" />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-semibold text-navy-900">
                        {ver.applicantName}
                      </span>
                      <span className="text-[11px] font-mono text-slate-400">
                        {ver.id} • {ver.loanId}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5 truncate">
                      ID: {ver.documents?.identityProof?.fileName} • Addr:{' '}
                      {ver.documents?.addressProof?.fileName} • Inc:{' '}
                      {ver.documents?.incomeProof?.fileName}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0 flex-wrap">
                  <StatusBadge status={stage} />
                  <StatusBadge status={ver.overallStatus} />
                  <Link
                    to="/loan-verification"
                    className="px-3 py-1 rounded-lg bg-slate-100 hover:bg-navy-900 hover:text-white text-navy-900 text-xs font-semibold transition-colors"
                  >
                    Open Review
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function CustomerDashboard({ session, currency }) {
  const { loans, emiSchedules } = useFinance();

  const CurrencyIcon = currency === 'INR' ? IndianRupee : DollarSign;
  const myLoans = loans.filter((l) => l.customerId === session?.id);
  const myEmis = emiSchedules.filter((e) => e.customerId === session?.id);

  const activeCount = myLoans.filter((l) => l.status === 'Active').length;
  const totalBorrowed = myLoans
    .filter((l) => l.status === 'Active' || l.status === 'Completed')
    .reduce((sum, l) => sum + Number(l.amount || 0), 0);
  const totalPaid = myEmis
    .filter((e) => e.status === 'Paid')
    .reduce((sum, e) => sum + Number(e.amount || 0), 0);
  const remainingBalance = myEmis
    .filter((e) => e.status !== 'Paid')
    .reduce((sum, e) => sum + Number(e.principalComponent || 0), 0);

  const upcomingOrOverdue = myEmis
    .filter((e) => e.status !== 'Paid')
    .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
    .slice(0, 4);

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Welcome back, ${session?.name}`}
        subtitle="Track your Finova loans, upcoming EMI dates, and payment history."
        actions={
          <Link
            to="/loan-applications"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-gradient-to-r from-teal-600 to-teal-500 hover:from-teal-700 hover:to-teal-600 text-white text-sm font-semibold shadow-md shadow-teal-600/20 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Apply for a Loan</span>
          </Link>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          featured
          title="My Active Loans"
          value={activeCount}
          subtitle={`${myLoans.length} total applications`}
          icon={Landmark}
          accent="navy"
        />
        <StatCard
          featured
          title="Total Borrowed"
          value={formatCurrency(totalBorrowed, currency)}
          subtitle="Approved & disbursed principal"
          icon={CurrencyIcon}
          accent="sky"
        />
        <StatCard
          featured
          title="Total EMI Paid"
          value={formatCurrency(totalPaid, currency)}
          subtitle="Completed installments"
          icon={TrendingUp}
          accent="teal"
        />
        <StatCard
          featured
          title="Outstanding Principal"
          value={formatCurrency(remainingBalance, currency)}
          subtitle="Remaining principal balance"
          icon={CalendarClock}
          accent="amber"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="finova-card rounded-2xl overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
            <h3 className="font-display text-base font-bold text-navy-900">
              Upcoming &amp; Due EMIs
            </h3>
            <Link
              to="/emi-payments"
              className="text-xs font-semibold text-teal-700 hover:text-teal-800"
            >
              Pay Now →
            </Link>
          </div>
          <div className="divide-y divide-slate-100">
            {upcomingOrOverdue.length === 0 ? (
              <div className="p-8 text-center text-sm text-slate-500">
                You have no pending EMI installments.
              </div>
            ) : (
              upcomingOrOverdue.map((emi) => (
                <div
                  key={emi.id}
                  className="px-6 py-3.5 flex items-center justify-between gap-4 hover:bg-slate-50/70 transition-colors"
                >
                  <div>
                    <p className="text-sm font-semibold text-navy-900">
                      {emi.loanId} • Installment #{emi.installmentNumber}
                    </p>
                    <p className="text-xs text-slate-500">
                      Due Date: {formatDate(emi.dueDate)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-navy-900 tabular-nums mb-1">
                      {formatCurrency(emi.amount, currency)}
                    </p>
                    <StatusBadge status={emi.status} />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="finova-card rounded-2xl overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
            <h3 className="font-display text-base font-bold text-navy-900">
              My Loan Accounts
            </h3>
            <Link
              to="/active-loans"
              className="text-xs font-semibold text-teal-700 hover:text-teal-800"
            >
              View All →
            </Link>
          </div>
          <div className="divide-y divide-slate-100">
            {myLoans.length === 0 ? (
              <div className="p-8 text-center text-sm text-slate-500">
                No loans found. Click &ldquo;Apply for a Loan&rdquo; to get started.
              </div>
            ) : (
              myLoans.map((loan) => (
                <div
                  key={loan.id}
                  className="px-6 py-3.5 flex items-center justify-between gap-4 hover:bg-slate-50/70 transition-colors"
                >
                  <div>
                    <p className="text-sm font-semibold text-navy-900">
                      {loan.loanType}{' '}
                      <span className="text-xs font-mono text-slate-400">({loan.id})</span>
                    </p>
                    <p className="text-xs text-slate-500">
                      {loan.durationMonths} months @ {loan.interestRate}% • EMI{' '}
                      {formatCurrency(loan.monthlyEmi, currency)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-navy-900 tabular-nums mb-1">
                      {formatCurrency(loan.amount, currency)}
                    </p>
                    <StatusBadge status={loan.status} />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Customer Live Application Pipeline Tracker */}
      {myLoans.length > 0 && (
        <div className="finova-card rounded-2xl overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
            <div className="flex items-center gap-2.5">
              <FileCheck2 className="w-5 h-5 text-teal-600" />
              <div>
                <h3 className="font-display text-base font-bold text-navy-900">
                  My Loan Application &amp; Verification Pipeline
                </h3>
                <p className="text-xs text-slate-500">
                  Track your applications from Admin Intake through Verification Team to Approval
                </p>
              </div>
            </div>
            <Link
              to="/loan-verification"
              className="text-xs font-semibold text-teal-700 hover:text-teal-800 inline-flex items-center gap-1"
            >
              Manage Proofs <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="divide-y divide-slate-100">
            {myLoans.slice(0, 3).map((loan) => (
              <div key={loan.id} className="px-6 py-4 space-y-3">
                <div className="flex items-center justify-between gap-4 flex-wrap">
                  <div>
                    <span className="font-mono text-xs font-bold text-navy-900">
                      {loan.id}
                    </span>
                    <span className="mx-2 text-slate-300">•</span>
                    <span className="text-sm font-semibold text-navy-900">
                      {loan.loanType}
                    </span>
                    <span className="ml-2 text-xs text-slate-500 tabular-nums">
                      ({formatCurrency(loan.amount, currency)})
                    </span>
                  </div>
                  <StatusBadge status={loan.workflowStage || loan.status} />
                </div>
                <WorkflowStepper stage={loan.workflowStage || loan.status} compact />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function VerifierDashboard({ session, currency }) {
  const { loans, verifications, stats } = useFinance();

  const assignedCases = verifications.filter((v) => {
    const linked = loans.find((l) => l.id === v.loanId);
    return (linked?.workflowStage || linked?.status) === 'Verification Team';
  });

  const returnedCases = verifications.filter((v) => {
    const linked = loans.find((l) => l.id === v.loanId);
    return (linked?.workflowStage || linked?.status) === 'Loan Officer Review';
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Verification Desk — ${session?.name}`}
        subtitle="Review customer identity, address, and income proofs forwarded by Admin, then return verified cases to Loan Officers."
        actions={
          <Link
            to="/loan-verification"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-teal-600 text-white text-sm font-semibold shadow-md transition-all"
          >
            <FileCheck2 className="w-4 h-4" />
            <span>Open Verification Queue</span>
          </Link>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          featured
          title="Assigned to Team"
          value={stats.verificationTeamCount}
          subtitle="Forwarded by Admin Intake"
          icon={FileCheck2}
          accent="navy"
        />
        <StatCard
          featured
          title="Pending Doc Reviews"
          value={stats.pendingVerificationsCount}
          subtitle="Awaiting document verification"
          icon={Clock}
          accent="amber"
        />
        <StatCard
          featured
          title="Returned to Officer"
          value={stats.loanOfficerReviewCount}
          subtitle="Ready for final approval"
          icon={CheckCircle2}
          accent="teal"
        />
        <StatCard
          featured
          title="Awaiting Admin Forward"
          value={stats.adminIntakeCount}
          subtitle="New applications at Admin Intake"
          icon={FileText}
          accent="sky"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="finova-card rounded-2xl overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
            <div>
              <h3 className="font-display text-base font-bold text-navy-900">
                Active Verification Queue
              </h3>
              <p className="text-xs text-slate-500">
                Forwarded by Admin — verify proofs &amp; return to Loan Officer
              </p>
            </div>
            <Link
              to="/loan-verification"
              className="text-xs font-semibold text-teal-700 hover:underline"
            >
              Review All →
            </Link>
          </div>
          <div className="divide-y divide-slate-100">
            {assignedCases.length === 0 ? (
              <div className="p-8 text-center text-sm text-slate-500">
                No cases currently waiting with the Verification Team.
              </div>
            ) : (
              assignedCases.map((ver) => {
                const loan = loans.find((l) => l.id === ver.loanId);
                return (
                  <div
                    key={ver.id}
                    className="px-6 py-3.5 flex items-center justify-between gap-4 hover:bg-slate-50/70"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <AvatarBadge name={ver.applicantName} size="md" />
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-navy-900 truncate">
                          {ver.applicantName}{' '}
                          <span className="text-xs font-mono text-slate-400">
                            ({ver.loanId})
                          </span>
                        </p>
                        <p className="text-xs text-slate-500">
                          {loan?.loanType} • {formatCurrency(loan?.amount || 0, currency)}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <StatusBadge status={ver.overallStatus} />
                      <Link
                        to="/loan-verification"
                        className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold"
                      >
                        Verify
                      </Link>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        <div className="finova-card rounded-2xl overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
            <div>
              <h3 className="font-display text-base font-bold text-navy-900">
                Returned to Loan Officer &amp; Admin
              </h3>
              <p className="text-xs text-slate-500">
                Verified packages awaiting final sanction &amp; disbursement
              </p>
            </div>
          </div>
          <div className="divide-y divide-slate-100">
            {returnedCases.length === 0 ? (
              <div className="p-8 text-center text-sm text-slate-500">
                No verified cases pending Loan Officer approval.
              </div>
            ) : (
              returnedCases.map((ver) => {
                const loan = loans.find((l) => l.id === ver.loanId);
                return (
                  <div
                    key={ver.id}
                    className="px-6 py-3.5 flex items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <AvatarBadge name={ver.applicantName} size="md" />
                      <div>
                        <p className="text-sm font-semibold text-navy-900">
                          {ver.applicantName}
                        </p>
                        <p className="text-xs text-slate-500 font-mono">
                          {ver.id} • {ver.loanId} ({formatCurrency(loan?.amount || 0, currency)})
                        </p>
                      </div>
                    </div>
                    <StatusBadge status="Loan Officer Review" />
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
