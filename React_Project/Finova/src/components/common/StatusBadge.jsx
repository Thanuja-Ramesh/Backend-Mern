const STATUS_STYLES = {
  Active: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Paid: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Approved: 'bg-teal-50 text-teal-700 border-teal-200',
  Verified: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Eligible: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Completed: 'bg-sky-50 text-sky-700 border-sky-200',
  Pending: 'bg-amber-50 text-amber-700 border-amber-200',
  'Review Required': 'bg-amber-50 text-amber-700 border-amber-200',
  'Admin Intake': 'bg-slate-100 text-navy-900 border-slate-300',
  'Verification Team': 'bg-indigo-50 text-indigo-700 border-indigo-200',
  'Loan Officer Review': 'bg-cyan-50 text-cyan-800 border-cyan-200',
  'Action Required': 'bg-rose-50 text-rose-700 border-rose-200',
  'Not Eligible': 'bg-rose-50 text-rose-700 border-rose-200',
  Inactive: 'bg-slate-100 text-slate-600 border-slate-200',
  Rejected: 'bg-rose-50 text-rose-700 border-rose-200',
  Overdue: 'bg-rose-50 text-rose-700 border-rose-200',
  Suspended: 'bg-rose-50 text-rose-700 border-rose-200',
  Failed: 'bg-rose-50 text-rose-700 border-rose-200',
};

const DOT_STYLES = {
  Active: 'bg-emerald-500',
  Paid: 'bg-emerald-500',
  Approved: 'bg-teal-500',
  Verified: 'bg-emerald-500',
  Eligible: 'bg-emerald-500',
  Completed: 'bg-sky-500',
  Pending: 'bg-amber-500',
  'Review Required': 'bg-amber-500',
  'Admin Intake': 'bg-navy-900',
  'Verification Team': 'bg-indigo-500',
  'Loan Officer Review': 'bg-cyan-600',
  'Action Required': 'bg-rose-500',
  'Not Eligible': 'bg-rose-500',
  Inactive: 'bg-slate-400',
  Rejected: 'bg-rose-500',
  Overdue: 'bg-rose-500',
  Suspended: 'bg-rose-500',
  Failed: 'bg-rose-500',
};

export default function StatusBadge({ status }) {
  const pillStyle = STATUS_STYLES[status] || 'bg-slate-100 text-slate-700 border-slate-200';
  const dotStyle = DOT_STYLES[status] || 'bg-slate-400';

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${pillStyle}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${dotStyle}`} />
      {status}
    </span>
  );
}
