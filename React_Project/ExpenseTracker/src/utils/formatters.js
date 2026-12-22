/**
 * Format a numeric amount in Indian Rupees (₹).
 */
export function formatCurrency(amount) {
  const numeric = Number(amount);
  const safeValue = Number.isFinite(numeric) ? numeric : 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(safeValue);
}

/**
 * Format compact currency for chart axes (e.g. ₹12K, ₹1.5L).
 */
export function formatCompactCurrency(amount) {
  const numeric = Number(amount) || 0;
  const abs = Math.abs(numeric);
  const sign = numeric < 0 ? '-' : '';
  if (abs >= 10000000) {
    return `${sign}₹${(abs / 10000000).toFixed(1).replace(/\.0$/, '')}Cr`;
  }
  if (abs >= 100000) {
    return `${sign}₹${(abs / 100000).toFixed(1).replace(/\.0$/, '')}L`;
  }
  if (abs >= 1000) {
    return `${sign}₹${(abs / 1000).toFixed(1).replace(/\.0$/, '')}K`;
  }
  return `${sign}₹${Math.round(abs)}`;
}

/**
 * Format an ISO YYYY-MM-DD date string (or Date) to DD/MM/YYYY.
 */
export function formatDate(dateInput) {
  if (!dateInput) return '—';
  if (typeof dateInput === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(dateInput)) {
    const [year, month, day] = dateInput.split('-');
    return `${day}/${month}/${year}`;
  }
  const date = new Date(dateInput);
  if (Number.isNaN(date.getTime())) return '—';
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();
  return `${day}/${month}/${year}`;
}

/**
 * Return today's date as YYYY-MM-DD in local time.
 */
export function getTodayISO() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Return YYYY-MM for a given YYYY-MM-DD string or current month.
 */
export function getMonthKey(dateStr) {
  if (typeof dateStr === 'string' && /^\d{4}-\d{2}/.test(dateStr)) {
    return dateStr.slice(0, 7);
  }
  return getTodayISO().slice(0, 7);
}

/**
 * Format YYYY-MM to readable month label e.g. "Dec 2026".
 */
export function formatMonthLabel(monthKey, long = false) {
  if (!monthKey || !/^\d{4}-\d{2}$/.test(monthKey)) return monthKey || '';
  const [year, month] = monthKey.split('-').map(Number);
  const date = new Date(year, month - 1, 1);
  return date.toLocaleDateString('en-IN', {
    month: long ? 'long' : 'short',
    year: 'numeric',
  });
}

/**
 * Escape a field for RFC-4180 CSV export.
 */
function escapeCsvCell(value) {
  const text = String(value ?? '');
  if (/[",\r\n]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
}

/**
 * Export transactions array to a downloadable CSV file.
 */
export function exportTransactionsToCSV(transactions, filename) {
  const headers = ['Date (DD/MM/YYYY)', 'Type', 'Category', 'Description', 'Amount (INR)'];
  const rows = transactions.map((tx) => [
    formatDate(tx.date),
    tx.type === 'income' ? 'Income' : 'Expense',
    tx.category,
    tx.description,
    Number(tx.amount).toFixed(2),
  ]);

  const csvLines = [
    headers.map(escapeCsvCell).join(','),
    ...rows.map((row) => row.map(escapeCsvCell).join(',')),
  ];

  const csvContent = `\uFEFF${csvLines.join('\r\n')}`;
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const exportName = filename || `fintrack-transactions-${getTodayISO()}.csv`;
  link.href = url;
  link.setAttribute('download', exportName);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
