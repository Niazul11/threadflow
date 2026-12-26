// Shared building blocks used by every page.
import { ButtonHTMLAttributes, ReactNode, useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import type { Stage } from '../types';
import { formatNumber, percent } from '../format';

export function Card({ title, action, children, flush = false }: { title?: string; action?: ReactNode; children: ReactNode; flush?: boolean }) {
  return (
    <section className="rise rounded-2xl border border-line bg-surface">
      {title && (
        <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-3.5">
          <h2 className="text-base font-semibold">{title}</h2>
          {action}
        </div>
      )}
      <div className={flush ? '' : 'p-5'}>{children}</div>
    </section>
  );
}

export function PageHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: ReactNode }) {
  return (
    <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 id="page-title" tabIndex={-1} className="text-3xl font-bold sm:text-[2.1rem]">
          {title}
        </h1>
        {subtitle && <p className="mt-1 max-w-2xl text-sm text-muted">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

const BUTTONS = {
  primary: 'bg-brand text-on-brand hover:bg-brand-strong',
  secondary: 'border border-line bg-surface text-ink hover:border-brand hover:text-brand',
  quiet: 'text-ink hover:bg-sunken',
};

export function Button({ children, variant = 'primary', className = '', ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: keyof typeof BUTTONS }) {
  return (
    <button
      {...props}
      className={`inline-flex h-10 items-center justify-center gap-2 rounded-[10px] px-4 text-sm font-semibold whitespace-nowrap disabled:cursor-not-allowed disabled:opacity-50 ${BUTTONS[variant]} ${className}`}
    >
      {children}
    </button>
  );
}

export function Field({ label, hint, children }: { label: string; hint?: ReactNode; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-semibold">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-muted">{hint}</span>}
    </label>
  );
}

export const inputClass = 'h-10 w-full rounded-[10px] border border-line bg-surface px-3 text-sm text-ink placeholder:text-muted focus:border-brand';

// A dialog that keeps keyboard focus inside, closes on Escape and returns focus when it closes.
export function Modal({ title, onClose, children, placement = 'center' }: { title: string; onClose: () => void; children: ReactNode; placement?: 'center' | 'right' }) {
  const panel = useRef<HTMLDivElement>(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    const focusable = () =>
      [...panel.current!.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input:not([disabled]), select, textarea')].filter((el) => el.offsetParent !== null);
    (focusable()[1] ?? focusable()[0])?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeRef.current();
      if (e.key !== 'Tab') return;
      const list = focusable();
      const first = list[0];
      const last = list[list.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
      before?.focus();
    };
  }, []);

  const right = placement === 'right';
  return (
    <div className={`fixed inset-0 z-50 flex ${right ? 'justify-end' : 'items-end justify-center sm:items-center sm:p-4'}`}>
      <div className="absolute inset-0 bg-[#06100f]/55" onClick={onClose} aria-hidden />
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby="dialog-title"
        className={`relative flex w-full flex-col bg-surface shadow-2xl ${right ? 'slide-in h-full max-w-sm' : 'rise-fast max-h-[92vh] max-w-2xl rounded-t-2xl sm:rounded-2xl'}`}
      >
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <h2 id="dialog-title" className="text-lg font-semibold">
            {title}
          </h2>
          <button onClick={onClose} className="flex h-9 w-9 items-center justify-center rounded-[10px] hover:bg-sunken" aria-label="Close">
            <X size={20} />
          </button>
        </div>
        <div className="overflow-y-auto p-5">{children}</div>
      </div>
    </div>
  );
}

export function ErrorText({ message }: { message: string }) {
  if (!message) return null;
  return (
    <p role="alert" className="rounded-[10px] bg-danger-soft px-3 py-2 text-sm font-medium text-danger">
      {message}
    </p>
  );
}

// Each stage has its own colour, from waiting (grey) to shipped (green).
const STAGE_STYLE: Record<Stage, string> = {
  Pending: 'bg-sunken text-muted',
  'In production': 'bg-warn-soft text-warn',
  'Ready to ship': 'bg-brand-soft text-brand',
  'Partly shipped': 'bg-ship-soft text-ship',
  Shipped: 'bg-ok-soft text-ok',
};

export function StageBadge({ stage, late, atRisk }: { stage: Stage; late?: boolean; atRisk?: boolean }) {
  return (
    <span className="inline-flex flex-wrap gap-1.5 whitespace-nowrap">
      <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ${STAGE_STYLE[stage]}`}>
        <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden />
        {stage}
      </span>
      {late && <span className="rounded-full bg-danger-soft px-2.5 py-0.5 text-xs font-semibold text-danger">Late</span>}
      {atRisk && <span className="rounded-full border border-danger px-2.5 text-xs leading-5 font-semibold text-danger">At risk</span>}
    </span>
  );
}

export function ResultBadge({ result }: { result: string }) {
  const pass = result === 'Pass';
  return (
    <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${pass ? 'bg-ok-soft text-ok' : 'bg-danger-soft text-danger'}`}>{pass ? 'Passed' : 'Failed'}</span>
  );
}

// The "seam": the stitched (solid) part is done, the dashed part is still to do.
export function Seam({ done, total, tone = 'brand', label }: { done: number; total: number; tone?: 'brand' | 'warn' | 'ok' | 'ship'; label: string }) {
  const value = percent(done, total);
  const color = { brand: 'var(--tf-brand)', warn: 'var(--tf-warn)', ok: 'var(--tf-ok)', ship: 'var(--tf-ship)' }[tone];
  return (
    <div role="meter" aria-label={label} aria-valuenow={value} aria-valuemin={0} aria-valuemax={100} aria-valuetext={`${formatNumber(done)} of ${formatNumber(total)} pieces, ${value}%`} className="relative h-3 w-full">
      <span className="absolute inset-x-0 top-1/2 border-t-2 border-dashed border-line" aria-hidden />
      <span className="seam-line absolute top-1/2 left-0 h-[3px] -translate-y-1/2 rounded-full" style={{ width: `${value}%`, background: color }} aria-hidden />
      {value > 0 && value < 100 && (
        <span className="seam-knot absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 bg-surface" style={{ left: `${value}%`, borderColor: color }} aria-hidden />
      )}
    </div>
  );
}

export function Empty({ text, children }: { text: string; children?: ReactNode }) {
  return (
    <div className="py-10 text-center">
      <p className="text-sm text-muted">{text}</p>
      {children}
    </div>
  );
}

export function Loading({ rows = 4 }: { rows?: number }) {
  return (
    <div className="space-y-3" aria-label="Loading">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="skeleton h-10 rounded-lg bg-sunken" />
      ))}
    </div>
  );
}

// Segmented radio buttons and a switch, used in the display settings.
export function Segmented<T extends string>({ legend, value, options, onChange }: { legend: string; value: T; options: { value: T; label: string; icon?: ReactNode }[]; onChange: (v: T) => void }) {
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-semibold">{legend}</legend>
      <div className="grid gap-1 rounded-xl bg-sunken p-1" style={{ gridTemplateColumns: `repeat(${options.length}, 1fr)` }}>
        {options.map((o) => (
          <label
            key={o.value}
            className={`flex cursor-pointer items-center justify-center gap-1.5 rounded-[9px] px-2 py-2 text-sm font-medium has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-brand ${
              value === o.value ? 'bg-surface text-ink shadow-sm' : 'text-muted hover:text-ink'
            }`}
          >
            <input type="radio" className="sr-only" name={legend} checked={value === o.value} onChange={() => onChange(o.value)} />
            {o.icon}
            {o.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function Switch({ checked, onChange, label, description }: { checked: boolean; onChange: (v: boolean) => void; label: string; description?: string }) {
  return (
    <button role="switch" aria-checked={checked} onClick={() => onChange(!checked)} className="flex w-full items-start justify-between gap-4 rounded-[10px] py-2.5 text-left">
      <span>
        <span className="block text-sm font-semibold">{label}</span>
        {description && <span className="mt-0.5 block text-xs text-muted">{description}</span>}
      </span>
      <span className={`mt-0.5 flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition-colors ${checked ? 'bg-brand' : 'bg-line'}`} aria-hidden>
        <span className={`h-5 w-5 rounded-full bg-surface shadow transition-transform ${checked ? 'translate-x-5' : ''}`} />
      </span>
    </button>
  );
}
