import { useEffect, useState } from 'react';
import {
  AlertOctagon,
  AlertTriangle,
  Check,
  CheckCircle2,
  Pencil,
  X,
} from 'lucide-react';
import { formatCurrency } from '../utils/formatters';
import CategoryBadge from './CategoryBadge';

export default function BudgetCard({ item, onSaveLimit }) {
  const [isEditing, setIsEditing] = useState(false);
  const [draftLimit, setDraftLimit] = useState(String(item.limit));

  useEffect(() => {
    setDraftLimit(String(item.limit));
  }, [item.limit]);

  const progressWidth = Math.min(100, Math.max(0, item.percent));
  const barStatus =
    item.status === 'exceeded'
      ? 'exceeded'
      : item.status === 'warning'
      ? 'warning'
      : 'healthy';

  const handleSave = (e) => {
    e.preventDefault();
    const parsed = draftLimit.trim() === '' ? Number.NaN : Number(draftLimit);
    const ok = onSaveLimit(item.category, parsed);
    if (ok) {
      setIsEditing(false);
    }
  };

  return (
    <div
      className="card card-hover"
      style={{ display: 'flex', flexDirection: 'column', gap: 14 }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 10,
        }}
      >
        <CategoryBadge category={item.category} />

        {!isEditing ? (
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => setIsEditing(true)}
            title={`Edit ${item.category} budget`}
          >
            <Pencil size={13} />
            <span>Edit</span>
          </button>
        ) : (
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => {
              setDraftLimit(String(item.limit));
              setIsEditing(false);
            }}
            aria-label="Cancel budget edit"
          >
            <X size={15} />
          </button>
        )}
      </div>

      {isEditing && (
        <form
          onSubmit={handleSave}
          style={{ display: 'flex', gap: 8, alignItems: 'center' }}
        >
          <input
            type="number"
            min="0"
            step="100"
            className="form-control"
            value={draftLimit}
            onChange={(e) => setDraftLimit(e.target.value)}
            aria-label={`${item.category} budget amount`}
          />
          <button
            type="submit"
            className="btn btn-success btn-sm"
            style={{ padding: '10px 12px' }}
          >
            <Check size={16} />
          </button>
        </form>
      )}

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
          gap: 8,
          fontSize: '0.82rem',
          padding: '10px 12px',
          borderRadius: 10,
          background: 'var(--bg-surface-alt)',
          border: '1px solid var(--border-color)',
        }}
      >
        <div>
          <div style={{ color: 'var(--text-muted)', fontSize: '0.74rem' }}>
            Budget
          </div>
          <div className="tnum" style={{ fontWeight: 700, marginTop: 2 }}>
            {formatCurrency(item.limit)}
          </div>
        </div>
        <div>
          <div style={{ color: 'var(--text-muted)', fontSize: '0.74rem' }}>
            Spent
          </div>
          <div className="tnum" style={{ fontWeight: 700, marginTop: 2 }}>
            {formatCurrency(item.spent)}
          </div>
        </div>
        <div>
          <div style={{ color: 'var(--text-muted)', fontSize: '0.74rem' }}>
            {item.remaining < 0 ? 'Overspent' : 'Remaining'}
          </div>
          <div
            className="tnum"
            style={{
              fontWeight: 700,
              marginTop: 2,
              color: item.remaining < 0 ? 'var(--danger)' : 'var(--success-dark)',
            }}
          >
            {formatCurrency(Math.abs(item.remaining))}
          </div>
        </div>
      </div>

      <div>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: '0.78rem',
            marginBottom: 6,
            color: 'var(--text-muted)',
          }}
        >
          <span>Utilization</span>
          <span className="tnum" style={{ fontWeight: 700, color: 'var(--text-primary)' }}>
            {item.limit > 0 ? `${item.percent}%` : 'No limit set'}
          </span>
        </div>
        <div className="progress-track">
          <div
            className={`progress-fill ${barStatus}`}
            style={{ width: `${item.limit > 0 ? progressWidth : 0}%` }}
          />
        </div>
      </div>

      {item.status === 'exceeded' && item.limit > 0 && (
        <div className="status-banner exceeded">
          <AlertOctagon size={15} style={{ flexShrink: 0 }} />
          <span>
            Exceeded by {formatCurrency(Math.abs(item.remaining))}
          </span>
        </div>
      )}

      {item.status === 'warning' && (
        <div className="status-banner warning">
          <AlertTriangle size={15} style={{ flexShrink: 0 }} />
          <span>Warning: {item.percent}% of budget used</span>
        </div>
      )}

      {item.status === 'healthy' && (
        <div className="status-banner healthy">
          <CheckCircle2 size={15} style={{ flexShrink: 0 }} />
          <span>On track within monthly limit</span>
        </div>
      )}
    </div>
  );
}
