import { NavLink } from 'react-router-dom';
import {
  ArrowDownCircle,
  ArrowUpCircle,
  BarChart3,
  History,
  LayoutDashboard,
  PiggyBank,
  Settings,
  ShieldCheck,
  X,
} from 'lucide-react';
import logoUrl from '../assets/fintrack-logo.svg';
import { useFinance } from '../context/FinanceContext';
import { formatCurrency } from '../utils/formatters';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/income', label: 'Income', icon: ArrowUpCircle },
  { to: '/expenses', label: 'Expenses', icon: ArrowDownCircle },
  { to: '/budgets', label: 'Budgets', icon: PiggyBank, showAlerts: true },
  { to: '/transactions', label: 'Transactions', icon: History },
  { to: '/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export default function Sidebar({ isOpen, onClose }) {
  const { summary, budgetStatus } = useFinance();
  const alertCount = budgetStatus.alerts.length;
  const savingsFill = Math.min(100, Math.max(0, summary.savingsRate));

  return (
    <>
      <div
        className={`sidebar-backdrop ${isOpen ? 'open' : ''}`}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className={`sidebar ${isOpen ? 'open' : ''}`} aria-label="Main Navigation">
        <div className="sidebar-header">
          <div className="brand-lockup">
            <img src={logoUrl} alt="FinTrack Logo" className="brand-logo" />
            <div>
              <span className="brand-name">FinTrack</span>
              <span className="brand-tagline">Wealth & Expense OS</span>
            </div>
          </div>
          <button
            type="button"
            className="sidebar-close-btn"
            onClick={onClose}
            aria-label="Close navigation menu"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="sidebar-nav">
          <div className="sidebar-section-label">Workspace</div>
          {NAV_ITEMS.map(({ to, label, icon: Icon, end, showAlerts }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={onClose}
              className={({ isActive }) =>
                `sidebar-link ${isActive ? 'active' : ''}`
              }
            >
              <Icon size={18} />
              <span>{label}</span>
              {showAlerts && alertCount > 0 && (
                <span className="sidebar-badge" title={`${alertCount} budget alert(s)`}>
                  {alertCount}
                </span>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-balance-card">
            <div className="sidebar-balance-label">
              <span>Net Balance</span>
              <ShieldCheck size={14} style={{ color: '#34D399' }} />
            </div>
            <div className="sidebar-balance-value">
              {formatCurrency(summary.totalBalance)}
            </div>
            <div className="sidebar-mini-bar">
              <div
                className="sidebar-mini-fill"
                style={{ width: `${savingsFill}%` }}
              />
            </div>
            <div className="sidebar-mini-meta">
              <span>Monthly Savings</span>
              <span className="tnum" style={{ fontWeight: 600, color: '#ffffff' }}>
                {summary.savingsRate}%
              </span>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
