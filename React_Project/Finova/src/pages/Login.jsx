import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ShieldCheck,
  Lock,
  Mail,
  Eye,
  EyeOff,
  ArrowRight,
  UserCheck,
  Building2,
  FileCheck2,
  CheckCircle2,
  AlertCircle,
  TrendingUp,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useFinance } from '../context/FinanceContext';
import { useToast } from '../context/ToastContext';

export default function Login() {
  const [roleTab, setRoleTab] = useState('admin');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [authError, setAuthError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { loginAsAdmin, loginAsVerifier, loginAsCustomer, adminAccount, verifierAccount } =
    useAuth();
  const { customers } = useFinance();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const validate = () => {
    const nextErrors = {};
    if (!identifier.trim()) {
      nextErrors.identifier =
        roleTab === 'admin'
          ? 'Administrator email is required.'
          : roleTab === 'verifier'
            ? 'Verification team email is required.'
            : 'Customer email or ID is required.';
    } else if (
      (roleTab === 'admin' || roleTab === 'verifier') &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(identifier.trim())
    ) {
      nextErrors.identifier = 'Enter a valid email address.';
    }

    if (!password) {
      nextErrors.password = 'Password is required.';
    } else if (password.length < 6) {
      nextErrors.password = 'Password must be at least 6 characters.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setAuthError('');
    if (!validate()) return;

    setSubmitting(true);
    setTimeout(() => {
      const result =
        roleTab === 'admin'
          ? loginAsAdmin(identifier, password)
          : roleTab === 'verifier'
            ? loginAsVerifier(identifier, password)
            : loginAsCustomer(identifier, password, customers);

      setSubmitting(false);
      if (result.success) {
        showToast(`Welcome back, ${result.user.name}!`, 'success');
        navigate('/dashboard', { replace: true });
      } else {
        setAuthError(result.error);
      }
    }, 250);
  };

  const fillDemoAdmin = () => {
    setRoleTab('admin');
    setIdentifier(adminAccount.email);
    setPassword(adminAccount.password);
    setErrors({});
    setAuthError('');
  };

  const fillDemoVerifier = () => {
    setRoleTab('verifier');
    setIdentifier(verifierAccount.email);
    setPassword(verifierAccount.password);
    setErrors({});
    setAuthError('');
  };

  const fillDemoCustomer = () => {
    const firstActive = customers.find((c) => c.status === 'Active') || customers[0];
    setRoleTab('customer');
    setIdentifier(firstActive?.email || 'aarav.sharma@kaveri.in');
    setPassword(firstActive?.password || 'Customer@123');
    setErrors({});
    setAuthError('');
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#F4F7FB]">
      {/* Left Brand Showcase */}
      <div className="lg:w-5/12 xl:w-1/2 bg-gradient-to-br from-navy-950 via-navy-900 to-[#113158] text-white p-8 sm:p-12 lg:p-14 xl:p-16 flex flex-col justify-between relative overflow-hidden">
        <div className="absolute inset-0 bg-grid-pattern opacity-70 pointer-events-none" />
        <div className="absolute -top-28 -right-28 w-96 h-96 rounded-full bg-teal-500/15 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-28 -left-24 w-80 h-80 rounded-full bg-sky-400/10 blur-3xl pointer-events-none" />

        <div className="relative z-10">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-teal-400 to-teal-600 flex items-center justify-center shadow-lg shadow-teal-950/60 ring-1 ring-white/20">
              <ShieldCheck className="w-6 h-6 text-white" />
            </div>
            <div>
              <span className="font-display text-2xl font-extrabold tracking-tight block leading-none">
                Finova Finance
              </span>
              <span className="text-[11px] font-semibold text-teal-300 tracking-[0.16em] uppercase mt-1 block">
                Credit &amp; Lending Suite
              </span>
            </div>
          </div>

          <div className="mt-12 lg:mt-16 max-w-lg">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-semibold text-teal-300 mb-5 backdrop-blur-xs">
              <span className="w-1.5 h-1.5 rounded-full bg-teal-400" />
              Mini Finance Operations Platform
            </span>
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight leading-[1.15]">
              Precision Lending, EMI Tracking &amp; Financial Control.
            </h1>
            <p className="mt-4 text-slate-300 text-sm sm:text-base leading-relaxed">
              Manage borrower onboarding, loan underwriting, reducing-balance EMI schedules,
              and financial ledgers in one executive workspace.
            </p>
          </div>

          {/* Glassmorphic Preview Card */}
          <div className="mt-8 hidden sm:block max-w-md rounded-2xl bg-white/[0.06] border border-white/15 backdrop-blur-md p-5 shadow-2xl">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-teal-300">
                  Live Credit Engine
                </p>
                <p className="font-display text-xl font-extrabold text-white mt-0.5 tabular-nums">
                  ₹2,45,000+ Managed
                </p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-teal-500/20 border border-teal-400/30 flex items-center justify-center text-teal-300">
                <TrendingUp className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-4 pt-3.5 border-t border-white/10 grid grid-cols-3 gap-3 text-xs">
              <div>
                <p className="text-slate-400">Loan Types</p>
                <p className="font-bold text-white mt-0.5">4 Lines</p>
              </div>
              <div>
                <p className="text-slate-400">EMI Math</p>
                <p className="font-bold text-teal-300 mt-0.5">Reducing</p>
              </div>
              <div>
                <p className="text-slate-400">Persistence</p>
                <p className="font-bold text-white mt-0.5">Instant Sync</p>
              </div>
            </div>
          </div>
        </div>

        <div className="relative z-10 mt-10 grid grid-cols-1 sm:grid-cols-3 gap-4 pt-7 border-t border-white/10">
          <div className="flex items-start gap-2.5">
            <CheckCircle2 className="w-4.5 h-4.5 text-teal-400 shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-bold text-white">Accurate EMIs</p>
              <p className="text-[11px] text-slate-400">Automated amortization</p>
            </div>
          </div>
          <div className="flex items-start gap-2.5">
            <CheckCircle2 className="w-4.5 h-4.5 text-teal-400 shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-bold text-white">Role Access</p>
              <p className="text-[11px] text-slate-400">Admin &amp; Customer portals</p>
            </div>
          </div>
          <div className="flex items-start gap-2.5">
            <CheckCircle2 className="w-4.5 h-4.5 text-teal-400 shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-bold text-white">Audit Ledger</p>
              <p className="text-[11px] text-slate-400">Real-time KPI updates</p>
            </div>
          </div>
        </div>
      </div>

      {/* Right Authentication Form */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-10 lg:p-16">
        <div className="w-full max-w-md finova-card rounded-3xl p-7 sm:p-9">
          <div className="mb-6">
            <h2 className="font-display text-2xl font-extrabold text-navy-900">
              Sign in to Finova
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Select your portal role and enter your credentials.
            </p>
          </div>

          {/* Role Toggle */}
          <div className="grid grid-cols-3 gap-1.5 p-1.5 bg-slate-100 rounded-2xl mb-6 border border-slate-200/70">
            <button
              type="button"
              onClick={() => {
                setRoleTab('admin');
                setErrors({});
                setAuthError('');
              }}
              className={`flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                roleTab === 'admin'
                  ? 'bg-navy-900 text-white shadow-sm'
                  : 'text-slate-600 hover:text-navy-900'
              }`}
            >
              <Building2 className="w-3.5 h-3.5 shrink-0" />
              <span>Admin</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setRoleTab('verifier');
                setErrors({});
                setAuthError('');
              }}
              className={`flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                roleTab === 'verifier'
                  ? 'bg-indigo-700 text-white shadow-sm'
                  : 'text-slate-600 hover:text-navy-900'
              }`}
            >
              <FileCheck2 className="w-3.5 h-3.5 shrink-0" />
              <span>Verification</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setRoleTab('customer');
                setErrors({});
                setAuthError('');
              }}
              className={`flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                roleTab === 'customer'
                  ? 'bg-teal-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-navy-900'
              }`}
            >
              <UserCheck className="w-3.5 h-3.5 shrink-0" />
              <span>Customer</span>
            </button>
          </div>

          {authError && (
            <div className="mb-5 flex items-start gap-2.5 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{authError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                {roleTab === 'admin'
                  ? 'Loan Officer / Admin Email'
                  : roleTab === 'verifier'
                    ? 'Verification Team Email'
                    : 'Customer Email or ID'}
              </label>
              <div className="relative">
                <Mail className="w-4.5 h-4.5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={roleTab === 'customer' ? 'text' : 'email'}
                  value={identifier}
                  onChange={(e) => {
                    setIdentifier(e.target.value);
                    if (errors.identifier) setErrors((p) => ({ ...p, identifier: '' }));
                  }}
                  placeholder={
                    roleTab === 'admin'
                      ? 'admin@finovafinance.com'
                      : roleTab === 'verifier'
                        ? 'verifier@finovafinance.com'
                        : 'aarav.sharma@kaveri.in or FIN-CUST-1001'
                  }
                  className={`w-full pl-10 pr-4 py-2.5 rounded-xl border text-sm bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 transition-all ${
                    errors.identifier
                      ? 'border-rose-400 focus:ring-rose-200'
                      : 'border-slate-200 focus:border-teal-500 focus:ring-teal-500/20'
                  }`}
                />
              </div>
              {errors.identifier && (
                <p className="mt-1 text-xs text-rose-600 font-medium">{errors.identifier}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4.5 h-4.5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (errors.password) setErrors((p) => ({ ...p, password: '' }));
                  }}
                  placeholder="Enter your password"
                  className={`w-full pl-10 pr-11 py-2.5 rounded-xl border text-sm bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 transition-all ${
                    errors.password
                      ? 'border-rose-400 focus:ring-rose-200'
                      : 'border-slate-200 focus:border-teal-500 focus:ring-teal-500/20'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 cursor-pointer"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && (
                <p className="mt-1 text-xs text-rose-600 font-medium">{errors.password}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full mt-2 py-3 px-4 rounded-xl bg-gradient-to-r from-teal-600 to-teal-500 hover:from-teal-700 hover:to-teal-600 disabled:opacity-60 text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-lg shadow-teal-600/25 transition-all cursor-pointer"
            >
              <span>{submitting ? 'Authenticating...' : 'Sign In to Portal'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Quick Demo Credentials */}
          <div className="mt-7 pt-6 border-t border-slate-100">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-3">
              Demo Quick Access
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <button
                type="button"
                onClick={fillDemoAdmin}
                className="text-left p-2.5 rounded-xl border border-slate-200 hover:border-navy-900 hover:bg-slate-50 transition-all cursor-pointer"
              >
                <p className="text-[11px] font-bold text-navy-900">Admin / Officer</p>
                <p className="text-[10px] text-slate-500 truncate mt-0.5">
                  {adminAccount.email}
                </p>
                <p className="text-[10px] text-teal-700 font-semibold mt-0.5">
                  Autofill →
                </p>
              </button>
              <button
                type="button"
                onClick={fillDemoVerifier}
                className="text-left p-2.5 rounded-xl border border-slate-200 hover:border-indigo-600 hover:bg-indigo-50/40 transition-all cursor-pointer"
              >
                <p className="text-[11px] font-bold text-indigo-800">Verification Team</p>
                <p className="text-[10px] text-slate-500 truncate mt-0.5">
                  {verifierAccount.email}
                </p>
                <p className="text-[10px] text-indigo-700 font-semibold mt-0.5">
                  Autofill →
                </p>
              </button>
              <button
                type="button"
                onClick={fillDemoCustomer}
                className="text-left p-2.5 rounded-xl border border-slate-200 hover:border-teal-600 hover:bg-teal-50/40 transition-all cursor-pointer"
              >
                <p className="text-[11px] font-bold text-teal-800">Customer</p>
                <p className="text-[10px] text-slate-500 truncate mt-0.5">
                  aarav.sharma@kaveri.in
                </p>
                <p className="text-[10px] text-teal-700 font-semibold mt-0.5">
                  Autofill →
                </p>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
