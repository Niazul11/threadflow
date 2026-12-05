import { ButtonHTMLAttributes, ReactNode } from 'react';
import { X } from 'lucide-react';
import type { Stage } from '../types';

export function Card({ title, action, children }: { title?: string; action?: ReactNode; children: ReactNode }) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white">
      {title && (
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3">
          <h2 className="font-semibold text-slate-800">{title}</h2>
          {action}
        </div>
      )}
      <div className="p-5">{children}</div>
    </section>
  );
}

export function PageHeader({ title, subtitle, action }: { title: string; subtitle: string; action?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">{title}</h1>
        <p className="text-sm text-slate-500">{subtitle}</p>
      </div>
      {action}
    </div>
  );
}

export function Button({
  children,
  variant = 'primary',
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' }) {
  const style =
    variant === 'primary'
      ? 'bg-indigo-600 text-white hover:bg-indigo-700'
      : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50';
  return (
    <button
      {...props}
      className={`inline-flex items-center gap-2 whitespace-nowrap rounded-lg px-4 py-2 text-sm font-medium disabled:opacity-50 ${style}`}
    >
      {children}
    </button>
  );
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium text-slate-700">{label}</span>
      {children}
    </label>
  );
}

export const inputClass =
  'w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100';

export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-900/40 p-4 sm:items-center">
      <div className="w-full max-w-2xl rounded-xl bg-white shadow-xl" role="dialog" aria-label={title}>
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3">
          <h2 className="font-semibold text-slate-800">{title}</h2>
          <button onClick={onClose} className="rounded p-1 text-slate-500 hover:bg-slate-100" aria-label="Close">
            <X size={18} />
          </button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}

export function ErrorText({ message }: { message: string }) {
  if (!message) return null;
  return <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{message}</p>;
}

const stageColors: Record<Stage, string> = {
  Pending: 'bg-slate-100 text-slate-700',
  'In production': 'bg-amber-100 text-amber-800',
  'Ready to ship': 'bg-sky-100 text-sky-800',
  'Partly shipped': 'bg-violet-100 text-violet-800',
  Shipped: 'bg-emerald-100 text-emerald-800',
};

export function StageBadge({ stage, late }: { stage: Stage; late?: boolean }) {
  return (
    <span className="inline-flex flex-wrap gap-1 whitespace-nowrap">
      <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${stageColors[stage]}`}>{stage}</span>
      {late && <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs font-medium text-red-700">Late</span>}
    </span>
  );
}

export function ResultBadge({ result }: { result: string }) {
  const pass = result === 'Pass';
  return (
    <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${pass ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-700'}`}>
      {result}
    </span>
  );
}

export function Progress({ value, color = 'bg-indigo-500' }: { value: number; color?: string }) {
  return (
    <div className="h-2 w-full rounded-full bg-slate-100">
      <div className={`h-2 rounded-full ${color}`} style={{ width: `${value}%` }} />
    </div>
  );
}

export function Empty({ text }: { text: string }) {
  return <p className="py-6 text-center text-sm text-slate-500">{text}</p>;
}
