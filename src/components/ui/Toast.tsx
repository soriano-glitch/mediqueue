import { useEffect, useState } from 'react';
import { useToast, type Toast as ToastItem, type ToastType } from '../../contexts/ToastContext';

const TOAST_STYLES: Record<ToastType, { bg: string; border: string; icon: string; iconColor: string }> = {
  success: { bg: 'bg-white', border: 'border-emerald-200', icon: '✓', iconColor: 'text-emerald-600 bg-emerald-50' },
  error:   { bg: 'bg-white', border: 'border-red-200',     icon: '✕', iconColor: 'text-red-600 bg-red-50' },
  warning: { bg: 'bg-white', border: 'border-amber-200',   icon: '⚠', iconColor: 'text-amber-600 bg-amber-50' },
  info:    { bg: 'bg-white', border: 'border-sky-200',     icon: 'ℹ', iconColor: 'text-sky-600 bg-sky-50' },
};

function ToastItem({ toast, onDismiss }: { toast: ToastItem; onDismiss: () => void }) {
  const [visible, setVisible] = useState(false);
  const style = TOAST_STYLES[toast.type];

  useEffect(() => {
    const show = requestAnimationFrame(() => setVisible(true));
    return () => cancelAnimationFrame(show);
  }, []);

  const handleDismiss = () => {
    setVisible(false);
    setTimeout(onDismiss, 300);
  };

  return (
    <div
      role="alert"
      aria-live="assertive"
      className={[
        'flex items-start gap-3 px-4 py-3.5 rounded-xl border shadow-lg max-w-sm w-full transition-all duration-300',
        style.bg, style.border,
        visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2',
      ].join(' ')}
    >
      <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0 mt-0.5 ${style.iconColor}`}>
        {style.icon}
      </span>
      <p className="flex-1 text-sm text-slate-700 font-medium leading-snug">{toast.message}</p>
      <button
        onClick={handleDismiss}
        aria-label="Dismiss notification"
        className="text-slate-400 hover:text-slate-600 transition-colors shrink-0 text-lg leading-none mt-0.5"
      >
        ×
      </button>
    </div>
  );
}

export default function ToastContainer() {
  const { toasts, dismiss } = useToast();

  return (
    <div
      aria-label="Notifications"
      className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 items-end pointer-events-none"
    >
      {toasts.map(t => (
        <div key={t.id} className="pointer-events-auto">
          <ToastItem toast={t} onDismiss={() => dismiss(t.id)} />
        </div>
      ))}
    </div>
  );
}
