import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  User,
  KeyRound,
  Sliders,
  LogOut,
  RotateCcw,
  Save,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useFinance } from '../context/FinanceContext';
import { useToast } from '../context/ToastContext';
import { validateEmail, validatePhone, validatePasswordForm } from '../utils/validators';
import PageHeader from '../components/common/PageHeader';
import ConfirmDialog from '../components/common/ConfirmDialog';

export default function Settings() {
  const {
    isAdmin,
    isVerifier,
    session,
    adminAccount,
    verifierAccount,
    currency,
    setCurrency,
    updateAdminProfile,
    updateAdminPassword,
    updateVerifierProfile,
    updateVerifierPassword,
    syncCustomerSession,
    resetAdminAccount,
    logout,
  } = useAuth();
  const { customers, updateCustomer, resetDemoData } = useFinance();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const currentCustomer =
    !isAdmin && !isVerifier ? customers.find((c) => c.id === session?.id) : null;

  const [profileForm, setProfileForm] = useState({
    name: '',
    email: '',
    phone: '',
    extra: '',
  });
  const [profileErrors, setProfileErrors] = useState({});

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [passwordErrors, setPasswordErrors] = useState({});

  const [resetDialogOpen, setResetDialogOpen] = useState(false);
  const [logoutDialogOpen, setLogoutDialogOpen] = useState(false);

  useEffect(() => {
    if (isAdmin) {
      setProfileForm({
        name: adminAccount.name || '',
        email: adminAccount.email || '',
        phone: adminAccount.phone || '',
        extra: adminAccount.title || '',
      });
    } else if (isVerifier) {
      setProfileForm({
        name: verifierAccount.name || '',
        email: verifierAccount.email || '',
        phone: verifierAccount.phone || '',
        extra: verifierAccount.title || '',
      });
    } else if (currentCustomer) {
      setProfileForm({
        name: currentCustomer.fullName || '',
        email: currentCustomer.email || '',
        phone: currentCustomer.phone || '',
        extra: currentCustomer.address || '',
      });
    }
  }, [isAdmin, isVerifier, adminAccount, verifierAccount, currentCustomer]);

  const handleProfileSubmit = (e) => {
    e.preventDefault();
    const errs = {};
    if (!profileForm.name.trim() || profileForm.name.trim().length < 2) {
      errs.name = 'Full name is required (min 2 chars).';
    }
    const emailErr = validateEmail(profileForm.email);
    if (emailErr) errs.email = emailErr;

    const phoneErr = validatePhone(profileForm.phone);
    if (phoneErr) errs.phone = phoneErr;

    if (!profileForm.extra.trim()) {
      errs.extra =
        isAdmin || isVerifier ? 'Role title is required.' : 'Address is required.';
    }

    if (Object.keys(errs).length > 0) {
      setProfileErrors(errs);
      return;
    }

    if (isAdmin) {
      updateAdminProfile({
        name: profileForm.name.trim(),
        email: profileForm.email.trim(),
        phone: profileForm.phone.trim(),
        title: profileForm.extra.trim(),
      });
      showToast('Admin profile updated successfully.', 'success');
    } else if (isVerifier) {
      updateVerifierProfile({
        name: profileForm.name.trim(),
        email: profileForm.email.trim(),
        phone: profileForm.phone.trim(),
        title: profileForm.extra.trim(),
      });
      showToast('Verification Officer profile updated successfully.', 'success');
    } else if (currentCustomer) {
      const updated = updateCustomer(currentCustomer.id, {
        fullName: profileForm.name.trim(),
        email: profileForm.email.trim(),
        phone: profileForm.phone.trim(),
        address: profileForm.extra.trim(),
      });
      if (updated) syncCustomerSession(updated);
      showToast('Your personal profile has been updated.', 'success');
    }
  };

  const handlePasswordSubmit = (e) => {
    e.preventDefault();
    const actualPassword = isAdmin
      ? adminAccount.password
      : isVerifier
        ? verifierAccount.password
        : currentCustomer?.password || 'Customer@123';

    const errs = validatePasswordForm(passwordForm, actualPassword);
    if (Object.keys(errs).length > 0) {
      setPasswordErrors(errs);
      return;
    }

    if (isAdmin) {
      updateAdminPassword(passwordForm.newPassword);
    } else if (isVerifier) {
      updateVerifierPassword(passwordForm.newPassword);
    } else if (currentCustomer) {
      updateCustomer(currentCustomer.id, { password: passwordForm.newPassword });
    }

    setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    setPasswordErrors({});
    showToast('Password changed successfully.', 'success');
  };

  const handleResetDemo = () => {
    resetDemoData();
    resetAdminAccount();
    showToast('Demo dataset restored to default Finova records.', 'info');
  };

  const handleLogout = () => {
    logout();
    showToast('Signed out of Finova Finance.', 'info');
    navigate('/login', { replace: true });
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <PageHeader
        title="Settings & Account Profile"
        subtitle="Manage your personal information, security credentials, and portal preferences."
        actions={
          <button
            type="button"
            onClick={() => setLogoutDialogOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-sm font-semibold border border-rose-200 transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout</span>
          </button>
        }
      />

      {/* Profile Header Card */}
      <div className="bg-gradient-to-r from-navy-950 via-navy-900 to-[#113158] bg-grid-pattern text-white rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-lg">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-teal-500/20 border border-teal-400/30 flex items-center justify-center text-teal-300">
            <ShieldCheck className="w-7 h-7" />
          </div>
          <div>
            <h2 className="text-lg font-bold">{session?.name}</h2>
            <p className="text-xs text-slate-300">{session?.email}</p>
            <span className="inline-block mt-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-teal-500/20 text-teal-300 border border-teal-400/30">
              {isAdmin
                ? `Administrator • ${session?.id}`
                : isVerifier
                  ? `Verification Team • ${session?.id}`
                  : `Customer ID • ${session?.id}`}
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Personal Information Form */}
        <div className="finova-card rounded-2xl p-6">
          <div className="flex items-center gap-2.5 mb-5">
            <User className="w-5 h-5 text-teal-600" />
            <h3 className="text-base font-bold text-navy-900">
              {isAdmin
                ? 'Admin Profile Details'
                : isVerifier
                  ? 'Verification Officer Details'
                  : 'Personal Details'}
            </h3>
          </div>

          <form onSubmit={handleProfileSubmit} noValidate className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Full Name *
              </label>
              <input
                type="text"
                value={profileForm.name}
                onChange={(e) => {
                  setProfileForm((p) => ({ ...p, name: e.target.value }));
                  setProfileErrors((p) => ({ ...p, name: '' }));
                }}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-teal-500"
              />
              {profileErrors.name && (
                <p className="mt-1 text-xs text-rose-600">{profileErrors.name}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Email Address *
              </label>
              <input
                type="email"
                value={profileForm.email}
                onChange={(e) => {
                  setProfileForm((p) => ({ ...p, email: e.target.value }));
                  setProfileErrors((p) => ({ ...p, email: '' }));
                }}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-teal-500"
              />
              {profileErrors.email && (
                <p className="mt-1 text-xs text-rose-600">{profileErrors.email}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Phone Number *
              </label>
              <input
                type="text"
                value={profileForm.phone}
                onChange={(e) => {
                  setProfileForm((p) => ({ ...p, phone: e.target.value }));
                  setProfileErrors((p) => ({ ...p, phone: '' }));
                }}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-teal-500"
              />
              {profileErrors.phone && (
                <p className="mt-1 text-xs text-rose-600">{profileErrors.phone}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {isAdmin || isVerifier ? 'Job Title *' : 'Residential Address *'}
              </label>
              <input
                type="text"
                value={profileForm.extra}
                onChange={(e) => {
                  setProfileForm((p) => ({ ...p, extra: e.target.value }));
                  setProfileErrors((p) => ({ ...p, extra: '' }));
                }}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-teal-500"
              />
              {profileErrors.extra && (
                <p className="mt-1 text-xs text-rose-600">{profileErrors.extra}</p>
              )}
            </div>

            <button
              type="submit"
              className="w-full py-2.5 px-4 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>Update Profile</span>
            </button>
          </form>
        </div>

        {/* Security / Change Password */}
        <div className="finova-card rounded-2xl p-6">
          <div className="flex items-center gap-2.5 mb-5">
            <KeyRound className="w-5 h-5 text-navy-900" />
            <h3 className="text-base font-bold text-navy-900">Change Password</h3>
          </div>

          <form onSubmit={handlePasswordSubmit} noValidate className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Current Password *
              </label>
              <input
                type="password"
                value={passwordForm.currentPassword}
                onChange={(e) => {
                  setPasswordForm((p) => ({ ...p, currentPassword: e.target.value }));
                  setPasswordErrors((p) => ({ ...p, currentPassword: '' }));
                }}
                placeholder="Enter current password"
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-teal-500"
              />
              {passwordErrors.currentPassword && (
                <p className="mt-1 text-xs text-rose-600">
                  {passwordErrors.currentPassword}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                New Password *
              </label>
              <input
                type="password"
                value={passwordForm.newPassword}
                onChange={(e) => {
                  setPasswordForm((p) => ({ ...p, newPassword: e.target.value }));
                  setPasswordErrors((p) => ({ ...p, newPassword: '' }));
                }}
                placeholder="Min 6 characters"
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-teal-500"
              />
              {passwordErrors.newPassword && (
                <p className="mt-1 text-xs text-rose-600">{passwordErrors.newPassword}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Confirm New Password *
              </label>
              <input
                type="password"
                value={passwordForm.confirmPassword}
                onChange={(e) => {
                  setPasswordForm((p) => ({ ...p, confirmPassword: e.target.value }));
                  setPasswordErrors((p) => ({ ...p, confirmPassword: '' }));
                }}
                placeholder="Re-enter new password"
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-teal-500"
              />
              {passwordErrors.confirmPassword && (
                <p className="mt-1 text-xs text-rose-600">
                  {passwordErrors.confirmPassword}
                </p>
              )}
            </div>

            <button
              type="submit"
              className="w-full py-2.5 px-4 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              Update Password
            </button>
          </form>
        </div>
      </div>

      {/* Preferences & System Data */}
      <div className="finova-card rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div className="flex items-start gap-3">
          <Sliders className="w-5 h-5 text-teal-600 mt-0.5" />
          <div>
            <h3 className="text-sm font-bold text-navy-900">Display Currency</h3>
            <p className="text-xs text-slate-500">
              Choose your preferred currency symbol across dashboards and ledgers.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <div className="inline-flex rounded-xl bg-slate-100 p-1">
            {['INR', 'USD'].map((curr) => (
              <button
                key={curr}
                type="button"
                onClick={() => {
                  setCurrency(curr);
                  showToast(`Display currency switched to ${curr}.`, 'info');
                }}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                  currency === curr
                    ? 'bg-navy-900 text-white shadow-xs'
                    : 'text-slate-600 hover:text-navy-900'
                }`}
              >
                {curr === 'USD' ? 'USD ($)' : 'INR (₹)'}
              </button>
            ))}
          </div>

          {isAdmin && (
            <button
              type="button"
              onClick={() => setResetDialogOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 hover:border-rose-300 hover:bg-rose-50 text-xs font-semibold text-slate-700 hover:text-rose-700 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Demo Data</span>
            </button>
          )}
        </div>
      </div>

      <ConfirmDialog
        isOpen={resetDialogOpen}
        onClose={() => setResetDialogOpen(false)}
        onConfirm={handleResetDemo}
        title="Reset Demo Dataset"
        message="This will restore all customers, loans, EMI schedules, and transactions in LocalStorage back to the initial Finova demo data. Continue?"
        confirmText="Reset Data"
        variant="danger"
      />

      <ConfirmDialog
        isOpen={logoutDialogOpen}
        onClose={() => setLogoutDialogOpen(false)}
        onConfirm={handleLogout}
        title="Confirm Logout"
        message="Are you sure you want to sign out of Finova Finance?"
        confirmText="Logout"
        variant="danger"
      />
    </div>
  );
}
