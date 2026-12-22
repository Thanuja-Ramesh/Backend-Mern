import { useState, useRef, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Menu,
  Bell,
  ChevronDown,
  Settings,
  LogOut,
  AlertCircle,
  Clock,
  CheckCircle2,
  Search,
  Calendar,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useFinance } from '../../context/FinanceContext';
import { formatCurrency, formatDate } from '../../utils/formatters';

const PAGE_TITLES = {
  '/dashboard': 'Executive Overview',
  '/customers': 'Customer Management',
  '/loan-applications': 'Loan Applications',
  '/loan-verification': 'Loan Verification & Documentation',
  '/active-loans': 'Active & Completed Loans',
  '/emi-payments': 'EMI Payment Management',
  '/transactions': 'Financial Transactions',
  '/reports': 'Reports & Analytics',
  '/settings': 'Settings & Profile',
};

export default function Topbar({ onMenuClick, onLogoutClick }) {
  const { session, isAdmin, isVerifier, currency } = useAuth();
  const { loans, emiSchedules, customers } = useFinance();
  const navigate = useNavigate();
  const location = useLocation();

  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [quickQuery, setQuickQuery] = useState('');
  const [quickOpen, setQuickOpen] = useState(false);

  const notifRef = useRef(null);
  const profileRef = useRef(null);
  const searchRef = useRef(null);

  useEffect(() => {
    function handleOutside(e) {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setQuickOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  // Quick-jump search results (Admin searches customers & loans; Customer searches own loans)
  const quickResults = (() => {
    const q = quickQuery.trim().toLowerCase();
    if (!q) return [];
    const results = [];

    if (isAdmin) {
      customers
        .filter(
          (c) =>
            c.fullName.toLowerCase().includes(q) ||
            c.id.toLowerCase().includes(q)
        )
        .slice(0, 3)
        .forEach((c) =>
          results.push({
            id: c.id,
            title: c.fullName,
            subtitle: `Customer • ${c.id}`,
            to: '/customers',
          })
        );
    }

    const loanPool = isAdmin
      ? loans
      : loans.filter((l) => l.customerId === session?.id);

    loanPool
      .filter(
        (l) =>
          l.id.toLowerCase().includes(q) ||
          l.customerName.toLowerCase().includes(q) ||
          l.loanType.toLowerCase().includes(q)
      )
      .slice(0, 3)
      .forEach((l) =>
        results.push({
          id: l.id,
          title: `${l.id} — ${l.loanType}`,
          subtitle: `${l.customerName} • ${formatCurrency(l.amount, currency)} (${l.status})`,
          to:
            l.status === 'Active' || l.status === 'Completed'
              ? '/active-loans'
              : '/loan-applications',
        })
      );

    return results;
  })();

  const notifications = [];
  if (isAdmin) {
    loans
      .filter((l) => l.status === 'Pending')
      .forEach((l) => {
        notifications.push({
          id: `notif-loan-${l.id}`,
          type: 'pending',
          title: `Pending Loan Application (${l.id})`,
          desc: `${l.customerName} requested ${formatCurrency(l.amount, currency)} (${l.loanType})`,
          to: '/loan-applications',
        });
      });

    emiSchedules
      .filter((e) => e.status === 'Overdue')
      .slice(0, 5)
      .forEach((e) => {
        notifications.push({
          id: `notif-emi-${e.id}`,
          type: 'overdue',
          title: `Overdue EMI #${e.installmentNumber} (${e.customerName})`,
          desc: `${formatCurrency(e.amount, currency)} was due ${formatDate(e.dueDate)}`,
          to: '/emi-payments',
        });
      });
  } else {
    emiSchedules
      .filter((e) => e.customerId === session?.id && e.status !== 'Paid')
      .slice(0, 5)
      .forEach((e) => {
        notifications.push({
          id: `notif-cust-${e.id}`,
          type: e.status === 'Overdue' ? 'overdue' : 'pending',
          title:
            e.status === 'Overdue'
              ? `Overdue EMI #${e.installmentNumber}`
              : `Upcoming EMI #${e.installmentNumber}`,
          desc: `${formatCurrency(e.amount, currency)} due ${formatDate(e.dueDate)}`,
          to: '/emi-payments',
        });
      });
  }

  const initials = (session?.name || 'FF')
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const currentPageLabel = PAGE_TITLES[location.pathname] || 'Finova Finance';

  return (
    <header className="sticky top-0 z-30 h-17 bg-white/85 backdrop-blur-md border-b border-slate-200/80 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onMenuClick}
          className="lg:hidden p-2 rounded-xl text-slate-600 hover:bg-slate-100 cursor-pointer"
          aria-label="Open menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="min-w-0">
          <div className="flex items-center gap-2.5">
            <span className="font-display text-sm sm:text-base font-bold text-navy-900 truncate">
              {currentPageLabel}
            </span>
            <span className="hidden sm:inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-teal-50 text-teal-700 border border-teal-200/80">
              {isAdmin
                ? 'Admin / Loan Officer'
                : isVerifier
                  ? 'Verification Team'
                  : 'Member Portal'}
            </span>
          </div>
          <p className="text-[11px] text-slate-500 hidden sm:flex items-center gap-1.5 mt-0.5">
            <Calendar className="w-3 h-3 text-slate-400" />
            <span>Finova Credit &amp; Lending Operations</span>
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2.5 sm:gap-3">
        {/* Global Quick Search */}
        <div className="relative hidden md:block w-64 xl:w-72" ref={searchRef}>
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={quickQuery}
            onFocus={() => setQuickOpen(true)}
            onChange={(e) => {
              setQuickQuery(e.target.value);
              setQuickOpen(true);
            }}
            placeholder={isAdmin ? 'Quick jump: customer or loan ID...' : 'Search my loans...'}
            className="w-full pl-9 pr-3 py-1.5 rounded-xl bg-slate-100/80 border border-slate-200/70 text-xs text-slate-800 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/15 transition-all"
          />
          {quickOpen && quickQuery.trim() && (
            <div className="absolute left-0 right-0 mt-2 bg-white rounded-2xl border border-slate-200 shadow-xl overflow-hidden z-50">
              {quickResults.length === 0 ? (
                <div className="px-4 py-3 text-xs text-slate-500">
                  No matching customers or loans.
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {quickResults.map((item) => (
                    <button
                      key={`${item.to}-${item.id}`}
                      type="button"
                      onClick={() => {
                        setQuickOpen(false);
                        setQuickQuery('');
                        navigate(item.to);
                      }}
                      className="w-full text-left px-4 py-2.5 hover:bg-slate-50 transition-colors cursor-pointer"
                    >
                      <p className="text-xs font-bold text-navy-900 truncate">{item.title}</p>
                      <p className="text-[11px] text-slate-500 truncate">{item.subtitle}</p>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Notifications Bell */}
        <div className="relative" ref={notifRef}>
          <button
            type="button"
            onClick={() => {
              setNotifOpen((prev) => !prev);
              setProfileOpen(false);
            }}
            className="relative p-2.5 rounded-xl border border-slate-200/80 bg-white text-slate-600 hover:text-navy-900 hover:border-slate-300 transition-colors cursor-pointer"
            aria-label="Notifications"
          >
            <Bell className="w-4.5 h-4.5" />
            {notifications.length > 0 && (
              <span className="absolute -top-1 -right-1 min-w-4.5 h-4.5 px-1 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center ring-2 ring-white">
                {notifications.length > 9 ? '9+' : notifications.length}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden z-50 animate-fadeIn">
              <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between bg-slate-50">
                <span className="text-sm font-bold text-navy-900">Action Alerts</span>
                <span className="text-xs font-semibold text-teal-700 bg-teal-50 px-2.5 py-0.5 rounded-full">
                  {notifications.length} Active
                </span>
              </div>
              <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
                {notifications.length === 0 ? (
                  <div className="py-8 px-4 text-center">
                    <CheckCircle2 className="w-8 h-8 text-teal-500 mx-auto mb-2" />
                    <p className="text-sm font-medium text-slate-700">All caught up!</p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      No pending approvals or overdue installments.
                    </p>
                  </div>
                ) : (
                  notifications.map((n) => (
                    <button
                      key={n.id}
                      type="button"
                      onClick={() => {
                        setNotifOpen(false);
                        navigate(n.to);
                      }}
                      className="w-full text-left px-4 py-3 hover:bg-slate-50 transition-colors flex items-start gap-3 cursor-pointer"
                    >
                      <div
                        className={`mt-0.5 w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                          n.type === 'overdue'
                            ? 'bg-rose-50 text-rose-600'
                            : 'bg-amber-50 text-amber-600'
                        }`}
                      >
                        {n.type === 'overdue' ? (
                          <AlertCircle className="w-4 h-4" />
                        ) : (
                          <Clock className="w-4 h-4" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold text-navy-900 truncate">
                          {n.title}
                        </p>
                        <p className="text-xs text-slate-500 mt-0.5">{n.desc}</p>
                      </div>
                    </button>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Profile Dropdown */}
        <div className="relative" ref={profileRef}>
          <button
            type="button"
            onClick={() => {
              setProfileOpen((prev) => !prev);
              setNotifOpen(false);
            }}
            className="flex items-center gap-2.5 pl-1.5 pr-3 py-1.5 rounded-xl border border-slate-200/80 bg-white hover:border-slate-300 hover:bg-slate-50 transition-colors cursor-pointer"
          >
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-navy-900 to-navy-700 text-teal-300 font-bold text-xs flex items-center justify-center shadow-xs">
              {initials}
            </div>
            <div className="hidden sm:block text-left">
              <p className="text-xs font-bold text-navy-900 leading-tight">
                {session?.name}
              </p>
              <p className="text-[11px] text-slate-500 leading-tight">{session?.title}</p>
            </div>
            <ChevronDown className="w-4 h-4 text-slate-400" />
          </button>

          {profileOpen && (
            <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl border border-slate-200 shadow-2xl py-1.5 z-50 animate-fadeIn">
              <div className="px-4 py-2.5 border-b border-slate-100">
                <p className="text-xs font-bold text-navy-900 truncate">{session?.name}</p>
                <p className="text-[11px] text-slate-500 truncate">{session?.email}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setProfileOpen(false);
                  navigate('/settings');
                }}
                className="w-full flex items-center gap-2.5 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
              >
                <Settings className="w-4 h-4 text-slate-400" />
                <span>Profile &amp; Settings</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setProfileOpen(false);
                  onLogoutClick();
                }}
                className="w-full flex items-center gap-2.5 px-4 py-2 text-sm text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>Logout</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
