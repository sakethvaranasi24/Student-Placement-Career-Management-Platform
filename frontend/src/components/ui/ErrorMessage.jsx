import { AlertTriangle } from 'lucide-react';

export default function ErrorMessage({ message, onRetry }) {
  if (!message) return null;
  return (
    <div className="flex flex-col items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-2 text-sm font-medium text-red-700">
        <AlertTriangle className="h-5 w-5" />
        {message}
      </div>
      {onRetry && (
        <button onClick={onRetry} className="text-sm font-semibold text-red-700 underline hover:text-red-900">
          Retry
        </button>
      )}
    </div>
  );
}
