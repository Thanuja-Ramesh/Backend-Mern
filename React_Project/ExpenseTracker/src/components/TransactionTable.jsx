import { ArrowDownLeft, ArrowUpRight, FileText, Pencil, Trash2 } from 'lucide-react';
import { formatCurrency, formatDate } from '../utils/formatters';
import CategoryBadge from './CategoryBadge';

export default function TransactionTable({
  transactions = [],
  showType = false,
  defaultType = 'expense',
  onEdit,
  onDelete,
  emptyTitle = 'No transactions found',
  emptyDescription = 'Try adjusting your search or filters, or add a new record.',
}) {
  if (transactions.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-state-icon">
          <FileText size={24} />
        </div>
        <h3>{emptyTitle}</h3>
        <p>{emptyDescription}</p>
      </div>
    );
  }

  return (
    <div className="table-wrapper">
      <table className="data-table">
        <thead>
          <tr>
            <th>Date</th>
            {showType && <th>Type</th>}
            <th>Category</th>
            <th>Description</th>
            <th style={{ textAlign: 'right' }}>Amount</th>
            {(onEdit || onDelete) && (
              <th style={{ textAlign: 'right' }}>Actions</th>
            )}
          </tr>
        </thead>
        <tbody>
          {transactions.map((item) => {
            const txType = item.type || defaultType;
            const isIncome = txType === 'income';

            return (
              <tr key={item.id}>
                <td
                  className="tnum"
                  style={{ whiteSpace: 'nowrap', color: 'var(--text-secondary)' }}
                >
                  {formatDate(item.date)}
                </td>

                {showType && (
                  <td>
                    <span className={`type-badge ${txType}`}>
                      {isIncome ? (
                        <ArrowUpRight size={13} />
                      ) : (
                        <ArrowDownLeft size={13} />
                      )}
                      {isIncome ? 'Income' : 'Expense'}
                    </span>
                  </td>
                )}

                <td>
                  <CategoryBadge category={item.category} />
                </td>

                <td style={{ fontWeight: 500 }}>{item.description}</td>

                <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                  <span className={`amount-text ${txType}`}>
                    {isIncome ? '+' : '-'}
                    {formatCurrency(item.amount)}
                  </span>
                </td>

                {(onEdit || onDelete) && (
                  <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                    <div
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 6,
                      }}
                    >
                      {onEdit && (
                        <button
                          type="button"
                          className="action-icon-btn edit"
                          onClick={() => onEdit(item)}
                          title="Edit record"
                          aria-label={`Edit ${item.description}`}
                        >
                          <Pencil size={14} />
                        </button>
                      )}
                      {onDelete && (
                        <button
                          type="button"
                          className="action-icon-btn delete"
                          onClick={() => onDelete(item)}
                          title="Delete record"
                          aria-label={`Delete ${item.description}`}
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>
                  </td>
                )}
              </tr>
            );
          })}
        </tbody>
      </table>
      <div className="table-footer">
        <span>
          Showing <strong>{transactions.length}</strong>{' '}
          {transactions.length === 1 ? 'entry' : 'entries'}
        </span>
        <span>Dates formatted in DD/MM/YYYY</span>
      </div>
    </div>
  );
}
