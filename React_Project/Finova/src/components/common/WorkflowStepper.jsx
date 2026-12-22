import { Check, Clock, XCircle } from 'lucide-react';

const STEPS = [
  { key: 'Applied', label: 'Applied & Proofs' },
  { key: 'Admin Intake', label: 'Admin Intake' },
  { key: 'Verification Team', label: 'Verification Team' },
  { key: 'Loan Officer Review', label: 'Loan Officer Review' },
  { key: 'Approved', label: 'Approved & Disbursed' },
];

function getStepIndex(stage) {
  if (stage === 'Admin Intake') return 1;
  if (stage === 'Verification Team') return 2;
  if (stage === 'Loan Officer Review') return 3;
  if (stage === 'Approved' || stage === 'Active' || stage === 'Completed') return 4;
  if (stage === 'Rejected') return -1;
  return 1;
}

export default function WorkflowStepper({ stage, compact = false }) {
  const isRejected = stage === 'Rejected';
  const currentIdx = getStepIndex(stage);

  if (isRejected) {
    return (
      <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700">
        <XCircle className="w-4 h-4" />
        <span>Application Rejected</span>
      </div>
    );
  }

  return (
    <div className="w-full overflow-x-auto">
      <div className={`flex items-center ${compact ? 'gap-1.5 min-w-[460px]' : 'gap-2 min-w-[540px]'}`}>
        {STEPS.map((step, idx) => {
          const isCompleted =
            idx < currentIdx ||
            (currentIdx === 4 && (stage === 'Active' || stage === 'Completed' || stage === 'Approved') && idx === 4 && (stage === 'Active' || stage === 'Completed'));
          const isCurrent = idx === currentIdx && !(stage === 'Active' || stage === 'Completed');

          return (
            <div key={step.key} className="flex items-center flex-1 last:flex-none">
              <div className="flex items-center gap-2">
                <div
                  className={`w-6.5 h-6.5 rounded-full flex items-center justify-center text-[11px] font-bold shrink-0 transition-colors ${
                    isCompleted
                      ? 'bg-teal-600 text-white'
                      : isCurrent
                        ? 'bg-navy-900 text-teal-300 ring-2 ring-teal-400/50'
                        : 'bg-slate-100 text-slate-400 border border-slate-200'
                  }`}
                >
                  {isCompleted ? (
                    <Check className="w-3.5 h-3.5" />
                  ) : isCurrent ? (
                    <Clock className="w-3.5 h-3.5" />
                  ) : (
                    idx + 1
                  )}
                </div>
                <span
                  className={`text-[11px] font-semibold whitespace-nowrap ${
                    isCompleted
                      ? 'text-teal-700'
                      : isCurrent
                        ? 'text-navy-900 font-bold'
                        : 'text-slate-400'
                  }`}
                >
                  {step.key === 'Approved' && (stage === 'Active' || stage === 'Completed')
                    ? stage
                    : step.label}
                </span>
              </div>
              {idx < STEPS.length - 1 && (
                <div
                  className={`h-0.5 flex-1 mx-2 rounded-full ${
                    idx < currentIdx ? 'bg-teal-500' : 'bg-slate-200'
                  }`}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
