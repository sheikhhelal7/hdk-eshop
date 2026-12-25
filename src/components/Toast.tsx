import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { useToast } from '../context/ToastContext';

export function Toast() {
  const { toast, hideToast } = useToast();

  if (!toast.visible) return null;

  const Icon =
    toast.tone === 'error'
      ? AlertCircle
      : toast.tone === 'info'
        ? Info
        : CheckCircle2;

  const iconColor =
    toast.tone === 'error'
      ? 'text-rose-400'
      : toast.tone === 'info'
        ? 'text-sky-300'
        : 'text-amberbrand-400';

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[60] max-w-[92vw] bg-forest-900 text-white px-5 py-3 rounded-full shadow-2xl flex items-center gap-2.5 text-sm font-medium border border-forest-700 animate-modal-in"
    >
      <Icon className={`w-4 h-4 shrink-0 ${iconColor}`} aria-hidden="true" />
      <span>{toast.message}</span>
      <button
        type="button"
        onClick={hideToast}
        aria-label="বার্তা বন্ধ করুন"
        className="ml-1 text-emerald-200 hover:text-white transition"
      >
        <X className="w-3.5 h-3.5" aria-hidden="true" />
      </button>
    </div>
  );
}
