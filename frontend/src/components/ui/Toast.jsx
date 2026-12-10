import { useEffect } from 'react';
import { CheckCircle2, XCircle } from 'lucide-react';

/** Lightweight toast: <Toast type="success|error" message="..." onClose={fn} /> */
export default function Toast({ type = 'success', message, onClose, duration = 3500 }) {
  useEffect(() => {
    if (!message) return;
    const t = setTimeout(onClose, duration);
    return () => clearTimeout(t);
  }, [message, onClose, duration]);

  if (!message) return null;
  const success = type === 'success';
  return (
    <div className={`fixed bottom-6 right-6 z-[60] flex items-center gap-3 rounded-lg px-4 py-3 shadow-lg ${success ? 'bg-emerald-600' : 'bg-red-600'} text-white`}>
      {success ? <CheckCircle2 className="h-5 w-5" /> : <XCircle className="h-5 w-5" />}
      <span className="text-sm font-medium">{message}</span>
    </div>
  );
}
