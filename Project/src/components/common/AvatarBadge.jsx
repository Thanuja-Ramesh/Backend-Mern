const AVATAR_TONES = [
  'bg-navy-900 text-teal-300',
  'bg-teal-700 text-white',
  'bg-sky-700 text-white',
  'bg-indigo-800 text-indigo-100',
  'bg-emerald-700 text-white',
  'bg-slate-800 text-teal-200',
];

export default function AvatarBadge({ name = '', size = 'md' }) {
  const clean = String(name || 'FF').trim();
  const initials = clean
    .split(/\s+/)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const charSum = clean
    .split('')
    .reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const tone = AVATAR_TONES[charSum % AVATAR_TONES.length];

  const sizeClasses =
    size === 'sm'
      ? 'w-7 h-7 text-[11px] rounded-lg'
      : size === 'lg'
        ? 'w-11 h-11 text-sm rounded-xl'
        : 'w-9 h-9 text-xs rounded-xl';

  return (
    <div
      className={`inline-flex items-center justify-center font-bold shrink-0 shadow-xs ${tone} ${sizeClasses}`}
      aria-hidden="true"
    >
      {initials || 'FF'}
    </div>
  );
}
