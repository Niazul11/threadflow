// Short confirmation messages ("Added to cart"). Screen readers announce them through aria-live.
import { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import { CircleCheck, X } from 'lucide-react';

interface Toast {
  id: number;
  message: string;
  action?: { label: string; onClick: () => void };
}

const ToastContext = createContext<(message: string, action?: Toast['action']) => void>(() => {});

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<Toast | null>(null);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 5000);
    return () => clearTimeout(timer);
  }, [toast]);

  return (
    <ToastContext.Provider value={(message, action) => setToast({ id: Date.now(), message, action })}>
      {children}
      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-4 z-[60] flex justify-center px-4">
        {toast && (
          <div
            key={toast.id}
            className="pointer-events-auto flex items-center gap-3 rounded-xl bg-loom py-2.5 pr-2 pl-4 text-sm text-loom-ink shadow-lg shadow-black/20"
          >
            <CircleCheck size={18} className="shrink-0 text-chalk" aria-hidden />
            <span>{toast.message}</span>
            {toast.action && (
              <button
                onClick={() => {
                  toast.action!.onClick();
                  setToast(null);
                }}
                className="rounded-lg px-2.5 py-1 font-semibold text-chalk hover:bg-loom-raised"
              >
                {toast.action.label}
              </button>
            )}
            <button onClick={() => setToast(null)} className="rounded-lg p-1 text-loom-muted hover:bg-loom-raised" aria-label="Dismiss">
              <X size={16} />
            </button>
          </div>
        )}
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);
