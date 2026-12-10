export default function LoadingSpinner({ fullPage = false, label = 'Loading…' }) {
  const spinner = (
    <div className="flex flex-col items-center justify-center gap-3">
      <div className="h-10 w-10 animate-spin rounded-full border-4 border-royal-500 border-t-transparent" />
      <p className="text-sm text-slate-500">{label}</p>
    </div>
  );
  if (fullPage) return <div className="flex min-h-[60vh] items-center justify-center">{spinner}</div>;
  return <div className="py-10">{spinner}</div>;
}
