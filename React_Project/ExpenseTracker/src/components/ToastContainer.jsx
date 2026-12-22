import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { useFinance } from '../context/FinanceContext';

export default function ToastContainer() {
  const { toasts, dismissToast } = useFinance();

  if (toasts.length === 0) return null;

  const renderIcon = (type) => {
    if (type === 'error') {
      return <AlertCircle size={18} style={{ color: 'var(--danger)', flexShrink: 0 }} />;
    }
    if (type === 'info') {
      return <Info size={18} style={{ color: 'var(--primary-light)', flexShrink: 0 }} />;
    }
    return <CheckCircle2 size={18} style={{ color: 'var(--success)', flexShrink: 0 }} />;
  };

  return (
    <div className="toast-stack" aria-live="polite">
      {toasts.map((toast) => (
        <div key={toast.id} className={`toast-item ${toast.type}`}>
          {renderIcon(toast.type)}
          <span style={{ flex: 1 }}>{toast.message}</span>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            style={{ padding: 4 }}
            onClick={() => dismissToast(toast.id)}
            aria-label="Dismiss notification"
          >
            <X size={14} />
          </button>
        </div>
      ))}
    </div>
  );
}
