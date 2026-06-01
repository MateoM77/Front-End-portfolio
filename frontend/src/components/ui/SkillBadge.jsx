const CATEGORY_COLORS = {
  frontend: 'bg-indigo-900/50 text-indigo-300 border-indigo-700',
  backend: 'bg-emerald-900/50 text-emerald-300 border-emerald-700',
  tools: 'bg-amber-900/50 text-amber-300 border-amber-700',
  other: 'bg-slate-800 text-slate-300 border-slate-700',
};

export default function SkillBadge({ name, category = 'other' }) {
  const colors = CATEGORY_COLORS[category] ?? CATEGORY_COLORS.other;
  return (
    <span
      className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium border ${colors}`}
    >
      {name}
    </span>
  );
}
