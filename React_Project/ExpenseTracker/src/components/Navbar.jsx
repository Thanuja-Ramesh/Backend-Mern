import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  Bell,
  Calendar,
  CheckCircle2,
  ChevronDown,
  Download,
  Menu,
  Moon,
  Settings,
  Sun,
} from 'lucide-react';
import { useFinance } from '../context/FinanceContext';
import { exportTransactionsToCSV, formatMonthLabel, getMonthKey } from '../utils/formatters';

const ROUTE_TITLES = {
  '/': {
    title: 'Financial Overview',
    subtitle: 'Real-time snapshot of your cash flow, savings, and budgets',
  },
  '/income': {
    title: 'Income Management',
    subtitle: 'Record, edit, and monitor all incoming revenue streams',
  },
  '/expenses': {
    title: 'Expense Management',
    subtitle: 'Track daily spending across categories and stay on budget',
  },
  '/budgets': {
    title: 'Budget Management',
    subtitle: 'Configure monthly and category limits with smart threshold alerts',
  },
  '/transactions': {
    title: 'Transaction History',
    subtitle: 'Complete searchable ledger of all income and expense entries',
  },
  '/analytics': {
    title: 'Analytics & Reports',
    subtitle: 'Visual trends, weekly velocity, and monthly savings insights',
  },
  '/settings': {
    title: 'Settings & Data',
    subtitle: 'Customize appearance, profile details, and data exports',
  },
};

export default function Navbar({ onOpenSidebar }) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const {
    theme,
    toggleTheme,
    profile,
    budgetStatus,
    allTransactions,
    notify,
  } = useFinance();

  const [openMenu, setOpenMenu] = useState(null);
  const navActionsRef = useRef(null);

  const meta = ROUTE_TITLES[pathname] || ROUTE_TITLES['/'];
  const alerts = budgetStatus.alerts;
  const currentMonthLabel = formatMonthLabel(getMonthKey());

  const initials = (profile.name || 'U')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (navActionsRef.current && !navActionsRef.current.contains(e.target)) {
        setOpenMenu(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleQuickExport = () => {
    setOpenMenu(null);
    if (allTransactions.length === 0) {
      notify('No transactions available to export.', 'error');
      return;
    }
    exportTransactionsToCSV(allTransactions);
    notify('Transactions exported to CSV.', 'success');
  };

  return (
    <header className="navbar">
      <div className="navbar-left">
        <button
          type="button"
          className="mobile-menu-btn"
          onClick={onOpenSidebar}
          aria-label="Open navigation menu"
        >
          <Menu size={20} />
        </button>
        <div>
          <h1 className="navbar-title">{meta.title}</h1>
          <p className="navbar-subtitle">{meta.subtitle}</p>
        </div>
      </div>

      <div className="navbar-actions" ref={navActionsRef}>
        <span className="month-pill" title="Active reporting period">
          <Calendar size={14} />
          <span>{currentMonthLabel}</span>
        </span>

        <div className="navbar-divider" />

        <button
          type="button"
          className="icon-btn"
          onClick={toggleTheme}
          title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        <div className="dropdown-wrapper">
          <button
            type="button"
            className="icon-btn"
            onClick={() =>
              setOpenMenu((prev) =>
                prev === 'notifications' ? null : 'notifications'
              )
            }
            title="Budget Notifications"
            aria-label="Notifications"
          >
            <Bell size={18} />
            {alerts.length > 0 && (
              <span className="notification-dot">{alerts.length}</span>
            )}
          </button>

          {openMenu === 'notifications' && (
            <div className="dropdown-panel" role="menu">
              <div className="dropdown-header">
                <span>Budget Alerts</span>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  {alerts.length} active
                </span>
              </div>
              <div className="dropdown-list">
                {alerts.length === 0 ? (
                  <div className="dropdown-item">
                    <CheckCircle2
                      size={18}
                      style={{ color: 'var(--success)', flexShrink: 0, marginTop: 2 }}
                    />
                    <div>
                      <div style={{ fontWeight: 600 }}>All budgets on track</div>
                      <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                        No category has reached the 80% spending threshold.
                      </div>
                    </div>
                  </div>
                ) : (
                  alerts.map((alert) => (
                    <button
                      key={alert.id}
                      type="button"
                      className="dropdown-item"
                      onClick={() => {
                        setOpenMenu(null);
                        navigate('/budgets');
                      }}
                    >
                      <AlertTriangle
                        size={17}
                        style={{
                          color:
                            alert.level === 'danger'
                              ? 'var(--danger)'
                              : 'var(--warning)',
                          flexShrink: 0,
                          marginTop: 2,
                        }}
                      />
                      <div>
                        <div style={{ fontWeight: 600 }}>{alert.category}</div>
                        <div style={{ fontSize: '0.77rem', color: 'var(--text-muted)' }}>
                          {alert.message}
                        </div>
                      </div>
                    </button>
                  ))
                )}
              </div>
              <div className="dropdown-footer">
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => {
                    setOpenMenu(null);
                    navigate('/budgets');
                  }}
                >
                  Manage Budgets
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="dropdown-wrapper">
          <button
            type="button"
            className="profile-pill"
            onClick={() =>
              setOpenMenu((prev) => (prev === 'profile' ? null : 'profile'))
            }
            aria-label="Account menu"
          >
            <div className="avatar-circle">{initials}</div>
            <div className="profile-meta">
              <span className="profile-name">{profile.name}</span>
              <span className="profile-role">{profile.role}</span>
            </div>
            <ChevronDown size={15} style={{ color: 'var(--text-muted)' }} />
          </button>

          {openMenu === 'profile' && (
            <div className="dropdown-panel narrow" role="menu">
              <div className="dropdown-header">
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontWeight: 700, fontSize: '0.86rem' }}>
                    {profile.name}
                  </div>
                  <div
                    style={{
                      fontSize: '0.73rem',
                      color: 'var(--text-muted)',
                      wordBreak: 'break-all',
                    }}
                  >
                    {profile.email}
                  </div>
                </div>
              </div>
              <div className="dropdown-list">
                <button
                  type="button"
                  className="dropdown-item"
                  onClick={handleQuickExport}
                >
                  <Download size={16} />
                  <span>Export CSV Report</span>
                </button>
                <button
                  type="button"
                  className="dropdown-item"
                  onClick={() => {
                    setOpenMenu(null);
                    navigate('/settings');
                  }}
                >
                  <Settings size={16} />
                  <span>Account Settings</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
