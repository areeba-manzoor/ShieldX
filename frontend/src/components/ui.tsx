import {
  createContext, useCallback, useContext, useEffect, useRef, useState,
  type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes,
} from 'react';
import {
  AlertTriangle, CheckCircle2, ChevronLeft, ChevronRight, Copy, Info, Search, X, XCircle,
} from 'lucide-react';
import type { FindingStatus, ScanStatus, Severity } from '../types';
import { navigate } from '../lib/router';

/* --------------------------------- Toasts -------------------------------- */

interface Toast { id: number; kind: 'success' | 'error' | 'info'; message: string; }
const ToastCtx = createContext<(kind: Toast['kind'], message: string) => void>(() => undefined);
export const useToast = () => useContext(ToastCtx);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const timers = useRef(new Map<number, number>());
  const dismiss = useCallback((id: number) => {
    const t = timers.current.get(id);
    if (t) { window.clearTimeout(t); timers.current.delete(id); }
    setToasts((x) => x.filter((y) => y.id !== id));
  }, []);
  const push = useCallback((kind: Toast['kind'], message: string) => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t.slice(-3), { id, kind, message }]);
    timers.current.set(id, window.setTimeout(() => dismiss(id), 4200));
  }, [dismiss]);
  useEffect(() => () => { timers.current.forEach((t) => window.clearTimeout(t)); }, []);
  const icon = (k: Toast['kind']) =>
    k === 'success' ? <CheckCircle2 size={17} className="text-emerald-400" />
    : k === 'error' ? <XCircle size={17} className="text-red-400" />
    : <Info size={17} className="text-[#22D3EE]" />;
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="no-print pointer-events-none fixed inset-x-4 bottom-4 z-[90] flex max-w-[calc(100vw-2rem)] flex-col gap-2 sm:inset-x-auto sm:right-4 sm:w-[360px]" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className="sx-toast-in pointer-events-auto flex min-w-0 items-start gap-2.5 rounded-xl border border-[#2B3D5C] bg-[#17243A] px-3.5 py-3 text-sm text-[#F1F5F9] shadow-2xl">
            <span className="mt-0.5 shrink-0">{icon(t.kind)}</span>
            <span className="min-w-0 flex-1 break-words">{t.message}</span>
            <button type="button" aria-label="Dismiss notification" className="-my-2 -mr-2 flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-[#94A3B8] transition duration-150 hover:text-white"
              onClick={() => dismiss(t.id)}><X size={15} /></button>
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}

/* -------------------------------- Buttons -------------------------------- */

type BtnVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'cyan';
const btnStyles: Record<BtnVariant, string> = {
  primary: 'bg-[#3B82F6] text-white hover:bg-[#2563EB]',
  cyan: 'bg-[#22D3EE] text-[#06202B] hover:bg-[#67E8F9] font-semibold',
  secondary: 'bg-[#17243A] text-[#F1F5F9] border border-[#2B3D5C] hover:border-[#3B82F6] hover:bg-[#1B2C47]',
  ghost: 'text-[#94A3B8] hover:text-white hover:bg-white/5',
  danger: 'bg-red-500/15 text-red-300 border border-red-500/40 hover:bg-red-500/25',
};
export function Button({ variant = 'primary', className = '', ...props }:
  ButtonHTMLAttributes<HTMLButtonElement> & { variant?: BtnVariant }) {
  return (
    <button type="button" {...props}
      className={`inline-flex min-h-11 max-w-full items-center justify-center gap-2 rounded-[10px] px-4 py-2.5 text-center text-sm font-medium transition duration-150 disabled:cursor-not-allowed disabled:opacity-50 ${btnStyles[variant]} ${className}`} />
  );
}
export function LinkButton({ to, variant = 'primary', className = '', children }: {
  to: string; variant?: BtnVariant; className?: string; children: ReactNode;
}) {
  return (
    <a href={`#${to}`} className={`inline-flex min-h-11 max-w-full items-center justify-center gap-2 rounded-[10px] px-4 py-2.5 text-center text-sm font-medium transition duration-150 ${btnStyles[variant]} ${className}`}>
      {children}
    </a>
  );
}

/* --------------------------------- Inputs -------------------------------- */

const inputCls = 'min-h-11 w-full min-w-0 max-w-full rounded-[10px] border border-[#2B3D5C] bg-[#0D1423] px-3.5 py-2.5 text-[16px] text-[#F1F5F9] placeholder:text-[#5B6B85] transition duration-150 focus:border-[#3B82F6] focus:outline-none disabled:opacity-50 sm:text-sm';
export function Field({ label, error, hint, children, htmlFor }: {
  label: string; error?: string; hint?: string; children: ReactNode; htmlFor?: string;
}) {
  return (
    <div className="min-w-0">
      <label htmlFor={htmlFor} className="mb-1.5 block text-[13px] font-medium break-words text-[#CBD5E1]">{label}</label>
      {children}
      {error ? <p role="alert" className="mt-1.5 text-[13px] text-red-400">{error}</p>
        : hint ? <p className="mt-1.5 text-[13px] text-[#94A3B8]">{hint}</p> : null}
    </div>
  );
}
export function Input({ className = '', invalid, ...props }:
  InputHTMLAttributes<HTMLInputElement> & { invalid?: boolean }) {
  return <input {...props} aria-invalid={invalid || undefined}
    className={`${inputCls} ${invalid ? 'border-red-500/70' : ''} ${className}`} />;
}
export function Select({ className = '', children, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select {...props} className={`${inputCls} appearance-none pr-9 ${className}`}
      style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='%2394A3B8' stroke-width='2'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")", backgroundRepeat: 'no-repeat', backgroundPosition: 'right 12px center' }}>
      {children}
    </select>
  );
}
export function SearchInput({ value, onChange, placeholder, label }: {
  value: string; onChange: (v: string) => void; placeholder?: string; label: string;
}) {
  return (
    <div className="relative w-full min-w-0">
      <Search size={16} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[#94A3B8]" aria-hidden />
      <input type="search" aria-label={label} value={value} placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)} className={`${inputCls} pl-9`} />
    </div>
  );
}
export function Checkbox({ checked, onChange, children, invalid }: {
  checked: boolean; onChange: (v: boolean) => void; children: ReactNode; invalid?: boolean;
}) {
  return (
    <label className={`flex min-h-11 cursor-pointer items-start gap-3 rounded-[10px] border p-3.5 text-sm transition duration-150 ${invalid ? 'border-red-500/60 bg-red-500/5' : 'border-[#2B3D5C] bg-[#0D1423] hover:border-[#3B82F6]/60'}`}>
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)}
        className="mt-0.5 h-4 w-4 shrink-0 accent-[#3B82F6]" />
      <span className="min-w-0 break-words text-[#CBD5E1]">{children}</span>
    </label>
  );
}

/* ---------------------------------- Card --------------------------------- */

export function Card({ className = '', children }: { className?: string; children: ReactNode }) {
  return <section className={`sx-card min-w-0 max-w-full ${className}`}>{children}</section>;
}
export function CardHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#1E2C44] px-4 py-4 sm:px-5">
      <div className="min-w-0 flex-1">
        <h2 className="sx-h2 break-words text-[#F1F5F9]">{title}</h2>
        {subtitle && <p className="mt-0.5 text-[13px] break-words text-[#94A3B8]">{subtitle}</p>}
      </div>
      {action && <div className="max-w-full shrink-0">{action}</div>}
    </div>
  );
}

/* ------------------------------ Badges/status ---------------------------- */

const severityCls: Record<Severity, string> = {
  Critical: 'bg-red-500/15 text-red-300 border-red-500/45',
  High: 'bg-orange-500/15 text-orange-300 border-orange-500/45',
  Medium: 'bg-amber-500/15 text-amber-300 border-amber-500/45',
  Low: 'bg-blue-500/15 text-blue-300 border-blue-500/45',
  Informational: 'bg-slate-500/15 text-slate-300 border-slate-500/45',
};
export const severityDot: Record<Severity, string> = {
  Critical: '#EF4444', High: '#F97316', Medium: '#F59E0B', Low: '#3B82F6', Informational: '#94A3B8',
};
export function SeverityBadge({ severity }: { severity: Severity }) {
  return (
    <Tooltip label={`${severity} severity`}>
      <span className={`inline-flex max-w-full shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold whitespace-nowrap ${severityCls[severity]}`}>
        <span className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: severityDot[severity] }} aria-hidden />
        {severity}
      </span>
    </Tooltip>
  );
}
export function StatusPill({ status }: { status: ScanStatus | FindingStatus }) {
  const map: Record<string, string> = {
    Pending: 'bg-slate-500/12 text-slate-300 border-slate-500/40',
    Running: 'bg-cyan-500/12 text-cyan-300 border-cyan-500/40',
    Completed: 'bg-emerald-500/12 text-emerald-300 border-emerald-500/40',
    Partial: 'bg-amber-500/12 text-amber-300 border-amber-500/40',
    Failed: 'bg-red-500/12 text-red-300 border-red-500/40',
    Open: 'bg-amber-500/12 text-amber-300 border-amber-500/40',
    Fixed: 'bg-emerald-500/12 text-emerald-300 border-emerald-500/40',
    Accepted: 'bg-slate-500/12 text-slate-300 border-slate-500/40',
    Ignored: 'bg-slate-500/12 text-slate-300 border-slate-500/40',
    'False Positive': 'bg-slate-500/12 text-slate-300 border-slate-500/40',
  };
  const cls = map[status] ?? 'bg-cyan-500/12 text-cyan-300 border-cyan-500/40';
  const live = status === 'Running';
  return (
    <span className={`inline-flex max-w-full shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium whitespace-nowrap ${cls}`}>
      <span className={`h-1.5 w-1.5 shrink-0 rounded-full bg-current ${live ? 'sx-pulse-dot' : ''}`} aria-hidden />
      {status}
    </span>
  );
}

export function ScannerStatusBadge({ status }: { status: string }) {
  const normalized = status.toLowerCase();
  const cls = normalized === 'completed'
    ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
    : normalized === 'failed'
      ? 'border-red-500/40 bg-red-500/10 text-red-300'
      : normalized === 'skipped'
        ? 'border-amber-500/40 bg-amber-500/10 text-amber-200'
        : 'border-slate-500/40 bg-slate-500/10 text-slate-300';
  const label = status ? `${status[0]?.toUpperCase()}${status.slice(1)}` : 'Unknown';
  return (
    <span className={`inline-flex shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${cls}`}>
      {label}
    </span>
  );
}

/* -------------------------------- Tooltip -------------------------------- */

export function Tooltip({ label, children }: { label: string; children: ReactNode }) {
  const [show, setShow] = useState(false);
  return (
    <span className="relative inline-flex shrink-0"
      onMouseEnter={() => setShow(true)} onMouseLeave={() => setShow(false)}
      onFocus={() => setShow(true)} onBlur={() => setShow(false)}>
      {children}
      {show && (
        <span role="tooltip" className="sx-fade-in pointer-events-none absolute bottom-full left-1/2 z-50 mb-2 max-w-[calc(100vw-2rem)] -translate-x-1/2 rounded-lg border border-[#2B3D5C] bg-[#17243A] px-2.5 py-1.5 text-center text-xs break-words whitespace-normal text-[#F1F5F9] shadow-xl sm:whitespace-nowrap">
          {label}
        </span>
      )}
    </span>
  );
}

/* -------------------------------- Dropdown ------------------------------- */

export function Dropdown({ trigger, children, align = 'right', label }: {
  trigger: ReactNode; children: (close: () => void) => ReactNode;
  align?: 'left' | 'right'; label: string;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { setOpen(false); triggerRef.current?.focus(); }
    };
    document.addEventListener('mousedown', onDoc);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('mousedown', onDoc); document.removeEventListener('keydown', onKey); };
  }, [open]);
  return (
    <div ref={ref} className="relative min-w-0 shrink-0">
      <button ref={triggerRef} type="button" aria-haspopup="menu" aria-expanded={open} aria-label={label}
        onClick={() => setOpen((o) => !o)} className="flex min-h-11 min-w-11 items-center justify-center">{trigger}</button>
      {open && (
        <div role="menu" className={`sx-pop-in absolute z-50 mt-2 max-h-[min(70dvh,32rem)] min-w-56 overflow-x-hidden overflow-y-auto rounded-xl border border-[#2B3D5C] bg-[#111B2D] shadow-2xl [max-width:calc(100vw-2rem)] ${align === 'right' ? 'right-0' : 'left-0'}`}>
          {children(() => setOpen(false))}
        </div>
      )}
    </div>
  );
}
export function MenuItem({ children, onClick, danger }: { children: ReactNode; onClick: () => void; danger?: boolean }) {
  return (
    <button type="button" role="menuitem" onClick={onClick}
      className={`flex min-h-11 w-full min-w-0 items-center gap-2.5 px-4 py-2.5 text-left text-sm break-words transition duration-150 hover:bg-white/5 ${danger ? 'text-red-300' : 'text-[#E2E8F0]'}`}>
      {children}
    </button>
  );
}

/* ----------------------------- Dialog / confirm -------------------------- */

export function Dialog({ open, onClose, title, children, wide }: {
  open: boolean; onClose: () => void; title: string; children: ReactNode; wide?: boolean;
}) {
  const panelRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const panel = panelRef.current;
    const focusables = () => panel
      ? [...panel.querySelectorAll<HTMLElement>('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])')]
          .filter((el) => !el.hasAttribute('disabled'))
      : [];
    focusables()[0]?.focus();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'Tab') {
        const items = focusables();
        if (items.length === 0) return;
        const first = items[0]; const last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last?.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first?.focus(); }
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
      previouslyFocused?.focus?.();
    };
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="sx-fade-in fixed inset-0 z-[80] flex items-end justify-center bg-black/65 backdrop-blur-sm sm:items-center sm:p-4"
      role="dialog" aria-modal="true" aria-label={title} onClick={onClose}>
      <div ref={panelRef}
        className={`sx-card sx-pop-in max-h-[92dvh] w-full min-w-0 overflow-y-auto overscroll-contain rounded-b-none sm:max-h-[88dvh] sm:rounded-b-[12px] ${wide ? 'sm:max-w-2xl' : 'sm:max-w-md'}`}
        onClick={(e) => e.stopPropagation()}>
        <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-[#1E2C44] bg-[#111B2D] px-4 py-3 sm:px-5 sm:py-4">
          <h2 className="sx-h2 min-w-0 break-words">{title}</h2>
          <button type="button" aria-label="Close dialog" onClick={onClose}
            className="-my-1 -mr-2 flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-[#94A3B8] transition duration-150 hover:bg-white/5 hover:text-white"><X size={18} /></button>
        </div>
        <div className="min-w-0 px-4 py-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:px-5">{children}</div>
      </div>
    </div>
  );
}
export function ConfirmDialog({ open, title, body, confirmLabel, onConfirm, onClose, busy, busyLabel = 'Working…' }: {
  open: boolean; title: string; body: ReactNode; confirmLabel: string;
  onConfirm: () => void; onClose: () => void; busy?: boolean; busyLabel?: string;
}) {
  return (
    <Dialog open={open} onClose={onClose} title={title}>
      <div className="text-sm leading-relaxed text-[#CBD5E1]">{body}</div>
      <div className="mt-5 flex flex-wrap justify-end gap-2.5">
        <Button variant="secondary" className="flex-1 sm:flex-none" onClick={onClose} disabled={busy}>Cancel</Button>
        <Button className="flex-1 sm:flex-none" onClick={onConfirm} disabled={busy}>{busy ? busyLabel : confirmLabel}</Button>
      </div>
    </Dialog>
  );
}

/* ---------------------------------- Tabs --------------------------------- */

export function Tabs<T extends string>({ tabs, value, onChange, label }: {
  tabs: { value: T; label: string }[]; value: T; onChange: (v: T) => void; label: string;
}) {
  return (
    <div role="tablist" aria-label={label} className="sx-no-scrollbar flex max-w-full snap-x snap-mandatory gap-1 overflow-x-auto rounded-[10px] border border-[#2B3D5C] bg-[#0D1423] p-1">
      {tabs.map((t) => (
        <button key={t.value} type="button" role="tab" aria-selected={value === t.value}
          onClick={() => onChange(t.value)}
          className={`min-h-11 flex-1 shrink-0 snap-start rounded-lg px-3 py-2 text-sm font-medium whitespace-nowrap transition duration-150 ${value === t.value ? 'bg-[#3B82F6] text-white shadow' : 'text-[#94A3B8] hover:text-white'}`}>
          {t.label}
        </button>
      ))}
    </div>
  );
}

/* ------------------------------- Table bits ------------------------------ */

export function TableWrap({ children, label }: { children: ReactNode; label: string }) {
  return (
    <div className="sx-scroll w-full max-w-full min-w-0 overflow-x-auto overscroll-x-contain">
      <table aria-label={label} className="w-full min-w-[560px] border-collapse text-left text-sm sm:min-w-[720px]">{children}</table>
    </div>
  );
}
export function Th({ children, className = '' }: { children?: ReactNode; className?: string }) {
  return <th scope="col" className={`border-b border-[#1E2C44] px-3 py-3 text-[11px] font-semibold tracking-[0.08em] whitespace-nowrap text-[#94A3B8] uppercase sm:px-4 ${className}`}>{children}</th>;
}
export function Td({ children, className = '' }: { children?: ReactNode; className?: string }) {
  return <td className={`border-b border-[#16223A] px-3 py-3 align-middle break-words text-[#E2E8F0] sm:px-4 ${className}`}>{children}</td>;
}

/* ------------------------------ Pagination ------------------------------- */

export function Pagination({ page, pages, total, onPage }: {
  page: number; pages: number; total: number; onPage: (p: number) => void;
}) {
  if (pages <= 1) return <p className="sx-meta px-1 py-3">{total} result{total === 1 ? '' : 's'}</p>;
  const nums = Array.from({ length: pages }, (_, i) => i + 1)
    .filter((n) => n === 1 || n === pages || Math.abs(n - page) <= 1);
  return (
    <nav aria-label="Pagination" className="flex flex-wrap items-center justify-between gap-3 px-1 py-3">
      <p className="sx-meta">{total} results · page {page} of {pages}</p>
      <div className="flex flex-wrap items-center justify-end gap-1.5">
        <Button variant="secondary" className="min-w-11 px-2.5 py-1.5" disabled={page <= 1}
          onClick={() => onPage(page - 1)} aria-label="Previous page"><ChevronLeft size={15} /></Button>
        {nums.map((n, i) => (
          <span key={n} className="flex items-center gap-1.5">
            {i > 0 && nums[i - 1] !== n - 1 && <span className="text-[#94A3B8]">…</span>}
            <button type="button" onClick={() => onPage(n)} aria-current={n === page ? 'page' : undefined}
              className={`min-h-11 min-w-11 rounded-lg px-2 py-1.5 text-sm transition duration-150 ${n === page ? 'bg-[#3B82F6] font-semibold text-white' : 'text-[#94A3B8] hover:bg-white/5 hover:text-white'}`}>{n}</button>
          </span>
        ))}
        <Button variant="secondary" className="min-w-11 px-2.5 py-1.5" disabled={page >= pages}
          onClick={() => onPage(page + 1)} aria-label="Next page"><ChevronRight size={15} /></Button>
      </div>
    </nav>
  );
}

/* --------------------------- States: empty/error -------------------------- */

export function EmptyState({ icon, title, body, action }: {
  icon: ReactNode; title: string; body: string; action?: ReactNode;
}) {
  return (
    <div className="flex min-w-0 flex-col items-center px-4 py-10 text-center sm:px-6 sm:py-12">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#2B3D5C] bg-[#0D1423] text-[#22D3EE]">{icon}</div>
      <h3 className="max-w-full text-base font-semibold break-words text-[#F1F5F9]">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm leading-relaxed break-words text-[#94A3B8]">{body}</p>
      {action && <div className="mt-5 max-w-full">{action}</div>}
    </div>
  );
}
export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div role="alert" className="flex min-w-0 flex-col items-center px-4 py-10 text-center sm:px-6 sm:py-12">
      <AlertTriangle size={34} className="mb-3 text-red-400" aria-hidden />
      <h3 className="text-base font-semibold">Something went wrong</h3>
      <p className="mt-1.5 max-w-md text-sm break-words text-[#94A3B8]">{message}</p>
      {onRetry && <Button variant="secondary" className="mt-5" onClick={onRetry}>Try again</Button>}
    </div>
  );
}
export function Skeleton({ className = '' }: { className?: string }) {
  return <div aria-hidden className={`sx-skeleton max-w-full ${className}`} />;
}
export function PageSkeleton() {
  return (
    <div aria-label="Loading" className="min-w-0 space-y-5">
      <Skeleton className="h-9 w-full max-w-64" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-28" />)}
      </div>
      <Skeleton className="h-64" />
    </div>
  );
}

/* ------------------------------- Breadcrumbs ------------------------------ */

export function Breadcrumbs({ items }: { items: { label: string; to?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-4 flex min-w-0 flex-wrap items-center gap-x-1.5 gap-y-1 text-[13px]">
      {items.map((item, i) => (
        <span key={`${item.label}-${i}`} className="flex max-w-full min-w-0 items-center gap-1.5">
          {i > 0 && <ChevronRight size={13} className="shrink-0 text-[#5B6B85]" aria-hidden />}
          {item.to && i < items.length - 1 ? (
            <a href={`#${item.to}`} className="inline-flex min-h-8 max-w-[38vw] items-center truncate py-1 text-[#94A3B8] transition duration-150 hover:text-[#22D3EE] sm:max-w-none">{item.label}</a>
          ) : (
            <span aria-current="page" className="max-w-[55vw] truncate py-1 font-medium text-[#E2E8F0] sm:max-w-none">{item.label}</span>
          )}
        </span>
      ))}
    </nav>
  );
}

/* ------------------------------- Code snippet ----------------------------- */

export function CodeSnippet({ code, title, startLine = 1 }: { code: string; title?: string; startLine?: number }) {
  const toast = useToast();
  const lines = code.split('\n');
  const copy = async () => {
    try { await navigator.clipboard.writeText(code); toast('success', 'Code copied to clipboard.'); }
    catch { toast('error', 'Copy failed — select the code manually.'); }
  };
  return (
    <figure className="w-full max-w-full min-w-0 overflow-hidden rounded-xl border border-[#2B3D5C] bg-[#070C16]">
      <figcaption className="flex items-center justify-between gap-3 border-b border-[#1E2C44] px-3 py-1.5 sm:px-4">
        <span className="min-w-0 truncate font-mono text-xs text-[#94A3B8]">{title ?? 'code'}</span>
        <button type="button" onClick={copy} aria-label="Copy code"
          className="-mr-1 flex min-h-11 shrink-0 items-center gap-1.5 rounded-md px-2.5 py-1 text-xs text-[#94A3B8] transition duration-150 hover:bg-white/5 hover:text-white">
          <Copy size={13} aria-hidden /> Copy
        </button>
      </figcaption>
      <div className="sx-scroll w-full max-w-full min-w-0 overflow-x-auto overscroll-x-contain py-3">
        <pre className="min-w-max font-mono text-xs leading-5 sm:text-[13px] sm:leading-6">
          {lines.map((line, i) => (
            <div key={i} className="flex px-3 sm:px-4">
              <span aria-hidden className="w-8 shrink-0 pr-3 text-right text-[#47597A] select-none sm:w-10 sm:pr-4">{startLine + i}</span>
              <code className="text-[#D7E3F5]">{line || ' '}</code>
            </div>
          ))}
        </pre>
      </div>
    </figure>
  );
}

/* ------------------------------ Page heading ------------------------------ */

export function PageHeading({ title, subtitle, action }: { title: string; subtitle?: string; action?: ReactNode }) {
  return (
    <div className="mb-6 flex min-w-0 flex-wrap items-start justify-between gap-4">
      <div className="min-w-0 flex-1">
        <h1 className="sx-h1 break-words">{title}</h1>
        {subtitle && <p className="mt-1.5 max-w-2xl text-sm leading-relaxed break-words text-[#94A3B8]">{subtitle}</p>}
      </div>
      {action && <div className="max-w-full shrink-0">{action}</div>}
    </div>
  );
}


export { navigate };
