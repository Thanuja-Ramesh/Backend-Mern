export default function LoadingSpinner({ label = 'Loading Finova Finance...' }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 gap-3">
      <div className="w-9 h-9 border-3 border-slate-200 border-t-teal-600 rounded-full animate-spin" />
      <p className="text-sm font-medium text-slate-500">{label}</p>
    </div>
  );
}
