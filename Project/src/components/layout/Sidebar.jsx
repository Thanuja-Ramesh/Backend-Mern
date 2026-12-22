import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  FileText,
  Landmark,
  CalendarCheck2,
  ArrowLeftRight,
  BarChart3,
  Settings,
  LogOut,
  ShieldCheck,
  FileCheck2,
  X,
  Activity,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useFinance } from '../../context/FinanceContext';

export default function Sidebar({ isOpen, onClose, onLogoutClick }) {
  const { isAdmin, isVerifier } = useAuth();
  const { stats } = useFinance();

  const adminSections = [
    {
      heading: 'Overview',
      items: [{ to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard }],
    },
    {
      heading: 'Lending Operations',
      items: [
        { to: '/customers', label: 'Customers', icon: Users },
        {
          to: '/loan-applications',
          label: 'Loan Applications',
          icon: FileText,
          badge: stats.pendingLoansCount > 0 ? stats.pendingLoansCount : null,
          badgeTone: 'amber',
        },
        {
          to: '/loan-verification',
          label: 'Verification & Docs',
          icon: FileCheck2,
          badge:
            stats.pendingVerificationsCount > 0
              ? stats.pendingVerificationsCount
              : null,
          badgeTone: 'amber',
        },
        { to: '/active-loans', label: 'Active Loans', icon: Landmark },
        {
          to: '/emi-payments',
          label: 'EMI Payments',
          icon: CalendarCheck2,
          badge: stats.overdueEmisCount > 0 ? stats.overdueEmisCount : null,
          badgeTone: 'rose',
        },
        { to: '/transactions', label: 'Transactions', icon: ArrowLeftRight },
      ],
    },
    {
      heading: 'Intelligence & System',
      items: [
        { to: '/reports', label: 'Reports', icon: BarChart3 },
        { to: '/settings', label: 'Settings', icon: Settings },
      ],
    },
  ];

  const verifierSections = [
    {
      heading: 'Verification Desk',
      items: [
        { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
        {
          to: '/loan-verification',
          label: 'Verification Queue',
          icon: FileCheck2,
          badge: stats.verificationTeamCount > 0 ? stats.verificationTeamCount : null,
          badgeTone: 'amber',
        },
        { to: '/loan-applications', label: 'Loan Applications', icon: FileText },
      ],
    },
    {
      heading: 'Account',
      items: [{ to: '/settings', label: 'Settings', icon: Settings }],
    },
  ];

  const customerSections = [
    {
      heading: 'My Account',
      items: [
        { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { to: '/loan-applications', label: 'Loan Applications', icon: FileText },
        { to: '/loan-verification', label: 'Verification & Docs', icon: FileCheck2 },
        { to: '/active-loans', label: 'Active Loans', icon: Landmark },
        { to: '/emi-payments', label: 'EMI Payments', icon: CalendarCheck2 },
        { to: '/transactions', label: 'Transactions', icon: ArrowLeftRight },
      ],
    },
    {
      heading: 'Preferences',
      items: [{ to: '/settings', label: 'Settings', icon: Settings }],
    },
  ];

  const sections = isAdmin
    ? adminSections
    : isVerifier
      ? verifierSections
      : customerSections;

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-navy-950/65 backdrop-blur-xs lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed top-0 left-0 z-50 h-screen w-68 bg-gradient-to-b from-[#061326] via-[#0B1F3A] to-[#0E2747] text-slate-200 flex flex-col border-r border-white/10 transition-transform duration-300 lg:translate-x-0 lg:sticky lg:shrink-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="flex items-center justify-between px-5 h-17 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-9.5 h-9.5 rounded-xl bg-gradient-to-br from-teal-400 to-teal-600 flex items-center justify-center shadow-lg shadow-teal-950/50 ring-1 ring-white/20">
              <ShieldCheck className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="font-display text-lg font-extrabold tracking-tight text-white block leading-none">
                Finova
              </span>
              <span className="text-[10px] font-semibold text-teal-300 tracking-[0.16em] uppercase mt-0.5 block">
                Finance Portal
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10"
            aria-label="Close sidebar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Sections */}
        <div className="flex-1 overflow-y-auto px-3 py-5 space-y-6">
          {sections.map((section) => (
            <div key={section.heading}>
              <p className="px-3 mb-2 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400/80">
                {section.heading}
              </p>
              <nav className="space-y-1">
                {section.items.map(({ to, label, icon: Icon, badge, badgeTone }) => (
                  <NavLink
                    key={to}
                    to={to}
                    onClick={onClose}
                    className={({ isActive }) =>
                      `group relative flex items-center justify-between px-3.5 py-2.5 rounded-xl text-[13.5px] font-medium transition-all duration-150 ${
                        isActive
                          ? 'bg-gradient-to-r from-teal-600 to-teal-500 text-white shadow-md shadow-teal-950/40'
                          : 'text-slate-300 hover:bg-white/[0.07] hover:text-white'
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <span className="flex items-center gap-3">
                          <Icon
                            className={`w-4.5 h-4.5 transition-colors ${
                              isActive
                                ? 'text-white'
                                : 'text-slate-400 group-hover:text-teal-300'
                            }`}
                          />
                          <span>{label}</span>
                        </span>
                        {badge !== null && badge !== undefined && (
                          <span
                            className={`px-2 py-0.5 text-[10px] font-bold rounded-full tabular-nums ${
                              badgeTone === 'rose'
                                ? 'bg-rose-500 text-white'
                                : badgeTone === 'amber'
                                  ? isActive
                                    ? 'bg-white/25 text-white'
                                    : 'bg-amber-400/20 text-amber-300'
                                  : 'bg-teal-500/20 text-teal-300'
                            }`}
                          >
                            {badge}
                          </span>
                        )}
                      </>
                    )}
                  </NavLink>
                ))}
              </nav>
            </div>
          ))}
        </div>

        {/* Bottom Status & Logout */}
        <div className="p-3 border-t border-white/10 space-y-2.5">
          {isAdmin && (
            <div className="px-3.5 py-2.5 rounded-xl bg-white/[0.05] border border-white/10 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Activity className="w-4 h-4 text-teal-400" />
                <div>
                  <p className="text-[11px] font-semibold text-white">Active Portfolio</p>
                  <p className="text-[10px] text-slate-400">
                    {stats.activeLoansCount} active • {stats.totalCustomers} borrowers
                  </p>
                </div>
              </div>
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            </div>
          )}

          <button
            type="button"
            onClick={onLogoutClick}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-300 hover:bg-rose-500/15 hover:text-rose-300 transition-colors cursor-pointer"
          >
            <LogOut className="w-4.5 h-4.5" />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
}
