import { useEffect, useState } from 'react';
import {
  Database,
  Download,
  Moon,
  RotateCcw,
  Save,
  Sun,
  Trash2,
  User,
} from 'lucide-react';
import ConfirmDialog from '../components/ConfirmDialog';
import { useFinance } from '../context/FinanceContext';
import { exportTransactionsToCSV } from '../utils/formatters';

export default function Settings() {
  const {
    theme,
    setTheme,
    profile,
    updateProfile,
    allTransactions,
    resetDemoData,
    clearAllData,
    notify,
  } = useFinance();

  const [form, setForm] = useState({
    name: profile.name || '',
    email: profile.email || '',
    role: profile.role || '',
  });
  const [confirmAction, setConfirmAction] = useState(null);

  useEffect(() => {
    setForm({
      name: profile.name || '',
      email: profile.email || '',
      role: profile.role || '',
    });
  }, [profile]);

  const handleProfileSave = (e) => {
    e.preventDefault();
    updateProfile(form);
  };

  const handleExport = () => {
    if (allTransactions.length === 0) {
      notify('No transactions available to export.', 'error');
      return;
    }
    exportTransactionsToCSV(allTransactions);
    notify('All transactions exported to CSV.', 'success');
  };

  const handleConfirm = () => {
    if (confirmAction === 'reset') {
      resetDemoData();
    } else if (confirmAction === 'clear') {
      clearAllData();
    }
    setConfirmAction(null);
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Settings & Preferences</h2>
          <p>Personalize your dashboard appearance, profile, and LocalStorage data.</p>
        </div>
      </div>

      <div className="settings-grid">
        {/* Theme Appearance */}
        <section className="card">
          <div className="chart-card-header">
            <div>
              <h3 className="chart-card-title">Appearance & Theme</h3>
              <p className="chart-card-subtitle">
                Switch between light and dark fintech surfaces
              </p>
            </div>
          </div>

          <div className="form-row-2">
            <button
              type="button"
              onClick={() => setTheme('light')}
              className={`theme-preview-card ${theme === 'light' ? 'selected' : ''}`}
            >
              <div className="theme-mockup light">
                <div
                  style={{
                    width: 20,
                    borderRadius: 5,
                    background: '#0f294a',
                  }}
                />
                <div
                  style={{
                    flex: 1,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 5,
                  }}
                >
                  <div
                    style={{
                      height: 12,
                      borderRadius: 4,
                      background: '#ffffff',
                      border: '1px solid #e2e8f0',
                    }}
                  />
                  <div
                    style={{
                      flex: 1,
                      borderRadius: 4,
                      background: '#ffffff',
                      border: '1px solid #e2e8f0',
                    }}
                  />
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Sun size={18} style={{ color: '#F59E0B' }} />
                <span style={{ fontWeight: 700 }}>Light Mode</span>
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                Crisp white & light gray SaaS canvas
              </div>
            </button>

            <button
              type="button"
              onClick={() => setTheme('dark')}
              className={`theme-preview-card ${theme === 'dark' ? 'selected' : ''}`}
            >
              <div className="theme-mockup dark">
                <div
                  style={{
                    width: 20,
                    borderRadius: 5,
                    background: '#070e1c',
                    border: '1px solid #1e293b',
                  }}
                />
                <div
                  style={{
                    flex: 1,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 5,
                  }}
                >
                  <div
                    style={{
                      height: 12,
                      borderRadius: 4,
                      background: '#111827',
                      border: '1px solid #1f2937',
                    }}
                  />
                  <div
                    style={{
                      flex: 1,
                      borderRadius: 4,
                      background: '#111827',
                      border: '1px solid #1f2937',
                    }}
                  />
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Moon size={18} style={{ color: '#8B5CF6' }} />
                <span style={{ fontWeight: 700 }}>Dark Mode</span>
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                Deep slate-navy low-glare workspace
              </div>
            </button>
          </div>
        </section>

        {/* Profile Preferences */}
        <section className="card">
          <div className="chart-card-header">
            <div>
              <h3 className="chart-card-title">User Profile</h3>
              <p className="chart-card-subtitle">
                Displayed in the top navigation bar
              </p>
            </div>
            <User size={20} style={{ color: 'var(--text-muted)' }} />
          </div>

          <form className="form-grid" onSubmit={handleProfileSave}>
            <div className="form-group">
              <label className="form-label" htmlFor="profile-name">
                Full Name
              </label>
              <input
                id="profile-name"
                type="text"
                className="form-control"
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              />
            </div>

            <div className="form-row-2">
              <div className="form-group">
                <label className="form-label" htmlFor="profile-email">
                  Email Address
                </label>
                <input
                  id="profile-email"
                  type="email"
                  className="form-control"
                  value={form.email}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, email: e.target.value }))
                  }
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="profile-role">
                  Account Label
                </label>
                <input
                  id="profile-role"
                  type="text"
                  className="form-control"
                  value={form.role}
                  onChange={(e) => setForm((p) => ({ ...p, role: e.target.value }))}
                />
              </div>
            </div>

            <div>
              <button type="submit" className="btn btn-primary">
                <Save size={16} />
                <span>Save Profile</span>
              </button>
            </div>
          </form>
        </section>

        {/* Data Management */}
        <section className="card" style={{ gridColumn: '1 / -1' }}>
          <div className="chart-card-header">
            <div>
              <h3 className="chart-card-title">Data & Backup Management</h3>
              <p className="chart-card-subtitle">
                All data is stored locally in your browser via LocalStorage ({allTransactions.length}{' '}
                total records).
              </p>
            </div>
            <Database size={20} style={{ color: 'var(--text-muted)' }} />
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
            <button type="button" className="btn btn-primary" onClick={handleExport}>
              <Download size={16} />
              <span>Export All to CSV</span>
            </button>

            <button
              type="button"
              className="btn btn-outline"
              onClick={() => setConfirmAction('reset')}
            >
              <RotateCcw size={16} />
              <span>Restore Sample Demo Data</span>
            </button>

            <button
              type="button"
              className="btn btn-danger"
              onClick={() => setConfirmAction('clear')}
            >
              <Trash2 size={16} />
              <span>Clear All Data</span>
            </button>
          </div>
        </section>
      </div>

      <ConfirmDialog
        isOpen={Boolean(confirmAction)}
        title={
          confirmAction === 'reset'
            ? 'Restore Sample Data'
            : 'Clear All Financial Data'
        }
        message={
          confirmAction === 'reset'
            ? 'This will replace your current records with the built-in sample dataset for demonstration.'
            : 'This will permanently delete all income, expense, and budget records from LocalStorage.'
        }
        confirmLabel={confirmAction === 'reset' ? 'Restore Demo Data' : 'Clear Everything'}
        confirmVariant={confirmAction === 'reset' ? 'primary' : 'danger'}
        onConfirm={handleConfirm}
        onCancel={() => setConfirmAction(null)}
      />
    </div>
  );
}
