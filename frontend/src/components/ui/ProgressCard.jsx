export default function ProgressCard({ title, value, max = 100, unit = '%', accent = 'bg-royal-500' }) {
  const pct = max ? Math.min(Math.round((value / max) * 100), 100) : 0;
  return (
    <div className="card">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-600">{title}</p>
        <p className="text-sm font-bold text-slate-800">{value}{unit}</p>
      </div>
      <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
        <div className={`h-full rounded-full transition-all duration-500 ${accent}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
