import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  AlertTriangle, CheckCircle2, Circle, KeyRound, LoaderCircle, PackageSearch,
  ScanSearch, XCircle,
} from 'lucide-react';
import { Button, ScannerStatusBadge } from './ui';
import { navigate } from '../lib/router';

/**
 * Premium scan-processing experience.
 *
 * Honesty rule: the backend runs repository preparation, scanners, AI
 * report generation and persistence inside ONE synchronous request and does
 * not emit live stage events. This UI therefore shows an indeterminate
 * processing state with real elapsed time only — never fabricated stage
 * completion, percentages or per-stage timestamps. Completed checks are
 * shown only on the results screen, after the actual response confirms it.
 */

export const WORKFLOW_STEPS = [
  'Validating repository submission',
  'Preparing repository for analysis',
  'Running security scanners',
  'Processing security findings',
  'Preparing AI-assisted explanations',
  'Saving scan results and report',
  'Assessment completed',
] as const;

export const SCANNER_META: Record<string, { label: string; description: string }> = {
  semgrep: { label: 'Semgrep', description: 'Static source-code analysis rules' },
  gitleaks: { label: 'Gitleaks', description: 'Exposed secrets and credentials detection' },
  'npm-audit': { label: 'npm audit', description: 'Dependency vulnerability check (requires a root package-lock.json)' },
};

export function scannerLabel(name: string): string {
  return SCANNER_META[name.toLowerCase()]?.label ?? name;
}

function ScannerIcon({ name }: { name: string }) {
  const key = name.toLowerCase();
  if (key === 'gitleaks') return <KeyRound size={18} aria-hidden />;
  if (key === 'npm-audit') return <PackageSearch size={18} aria-hidden />;
  return <ScanSearch size={18} aria-hidden />;
}

export interface ScannerOutcome { scanner: string; status: string; error?: string }

/** Real scanner outcomes from the backend report — never hardcoded results. */
export function ScannerOutcomeCards({ scanners }: { scanners: ScannerOutcome[] }) {
  if (scanners.length === 0) {
    return (
      <p className="text-sm text-[#94A3B8]">
        Scanner-level details are not available for this scan record.
      </p>
    );
  }
  return (
    <ul className="grid grid-cols-1 gap-3 min-[560px]:grid-cols-3 [&>*]:min-w-0">
      {scanners.map((s, i) => {
        const status = s.status.toLowerCase();
        const tone = status === 'completed'
          ? 'border-emerald-500/35 bg-emerald-500/[0.06]'
          : status === 'failed'
            ? 'border-red-500/40 bg-red-500/[0.06]'
            : 'border-amber-500/35 bg-amber-500/[0.05]';
        const iconTone = status === 'completed' ? 'text-emerald-300'
          : status === 'failed' ? 'text-red-300' : 'text-amber-200';
        return (
          <li key={`${s.scanner}-${i}`} className={`min-w-0 rounded-2xl border p-4 ${tone}`}>
            <div className="flex min-w-0 items-start justify-between gap-2">
              <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0D1423] ring-1 ring-[#1E2C44] ${iconTone}`}>
                <ScannerIcon name={s.scanner} />
              </span>
              <ScannerStatusBadge status={s.status} />
            </div>
            <p className="mt-3 font-semibold break-words">{scannerLabel(s.scanner)}</p>
            <p className="mt-0.5 text-[13px] leading-relaxed break-words text-[#94A3B8]">
              {SCANNER_META[s.scanner.toLowerCase()]?.description ?? 'Security scanner'}
            </p>
            {s.error && (
              <p className="mt-2 text-[13px] leading-relaxed break-words text-[#CBD5E1]">{s.error}</p>
            )}
          </li>
        );
      })}
    </ul>
  );
}

export function formatElapsed(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const mm = String(m).padStart(2, '0');
  const ss = String(s).padStart(2, '0');
  return h > 0 ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
}

export type ProcessingPhase = 'processing' | 'failed';

export function ScanProcessingOverlay({
  open, phase, repositoryUrl, projectName, startedAt, error, onDismissFailure,
}: {
  open: boolean;
  phase: ProcessingPhase;
  repositoryUrl: string;
  projectName: string;
  startedAt: number | null;
  error: string | null;
  onDismissFailure: () => void;
}) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!open || phase !== 'processing') return;
    setNow(Date.now());
    const t = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, [open, phase]);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = prev; };
  }, [open]);

  if (!open) return null;
  const failed = phase === 'failed';
  const elapsed = startedAt ? formatElapsed(now - startedAt) : '00:00';

  return createPortal(
    <div role="dialog" aria-modal="true" aria-label={failed ? 'Scan failed' : 'Scan in progress'}
      className="fixed inset-0 z-[90] overflow-y-auto bg-[#050A14]/97 backdrop-blur-sm">
      <div className="mx-auto flex min-h-full w-full max-w-2xl min-w-0 flex-col px-4 py-8 min-[420px]:px-6 sm:py-12">
        <div className="flex min-w-0 items-center justify-between gap-3">
          <p className="text-[11px] font-bold tracking-[0.22em] text-[#94A3B8] uppercase">
            SHIELD<span className="text-[#22D3EE]">-X</span> · Security Assessment
          </p>
          <span className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium ${
            failed
              ? 'border-red-500/40 bg-red-500/10 text-red-300'
              : 'border-cyan-500/40 bg-cyan-500/10 text-cyan-200'}`}>
            <span className={`h-1.5 w-1.5 rounded-full bg-current ${failed ? '' : 'sx-pulse-dot'}`} aria-hidden />
            {failed ? 'Scan failed' : 'Scan in progress'}
          </span>
        </div>

        <div className="mt-10 flex flex-col items-center text-center sm:mt-14">
          <div className={`flex h-[76px] w-[76px] items-center justify-center rounded-[22px] ring-1 ${
            failed
              ? 'bg-red-500/10 text-red-300 ring-red-500/35'
              : 'bg-cyan-500/10 text-[#22D3EE] ring-cyan-500/30'}`} aria-hidden>
            {failed
              ? <AlertTriangle size={34} />
              : <LoaderCircle size={36} className="animate-spin [animation-duration:1.6s]" />}
          </div>
          <h2 className="mt-6 text-[30px] leading-tight font-extrabold tracking-tight break-words min-[420px]:text-4xl">
            {failed ? 'Scan Could Not Be Completed' : 'Analyzing Repository'}
          </h2>
          <p className="mt-3 max-w-md text-[15px] leading-relaxed break-words text-[#94A3B8]" role="status" aria-live="polite">
            {failed
              ? 'The backend did not confirm a completed scan. No results were marked complete.'
              : 'Source-code analysis and report preparation are running on the backend. Results appear as soon as the scan response returns.'}
          </p>
          {(projectName || repositoryUrl) && (
            <p className="mt-4 max-w-full min-w-0">
              {projectName && <span className="block font-semibold break-words">{projectName}</span>}
              {repositoryUrl && (
                <span className="mt-0.5 block font-mono text-xs break-all text-[#5B6B85]">{repositoryUrl}</span>
              )}
            </p>
          )}
        </div>

        <section aria-label="Scan processing steps"
          className="mt-8 min-w-0 rounded-[24px] border border-[#1E2C44] bg-[#0B1322] p-3 shadow-[0_24px_48px_-16px_rgba(0,0,0,.6)] min-[420px]:p-4 sm:p-5">
          {!failed && (
            <div className="flex min-w-0 items-center gap-3.5 rounded-2xl bg-cyan-500/[0.13] px-4 py-4 ring-1 ring-cyan-500/25">
              <LoaderCircle size={22} className="shrink-0 animate-spin text-[#22D3EE] [animation-duration:1.6s]" aria-hidden />
              <div className="min-w-0 flex-1">
                <p className="font-semibold break-words">Backend processing in progress</p>
                <p className="mt-0.5 text-[13px] leading-relaxed break-words text-[#A5C8D8]">
                  One request runs validation, scanning, AI explanations and saving.
                </p>
              </div>
              <div className="shrink-0 text-right">
                <p className="font-mono text-sm font-semibold text-cyan-100 tabular-nums">{elapsed}</p>
                <p className="text-[10px] tracking-wide text-[#7FA6B8] uppercase">Elapsed</p>
              </div>
            </div>
          )}

          {failed && error && (
            <p role="alert" className="flex min-w-0 items-start gap-3 rounded-2xl bg-red-500/[0.1] px-4 py-4 text-sm leading-relaxed break-words text-red-100 ring-1 ring-red-500/30">
              <XCircle size={20} className="mt-0.5 shrink-0 text-red-300" aria-hidden />
              <span className="min-w-0 flex-1">{error}</span>
            </p>
          )}

          <p className="px-2 pt-5 pb-1 text-[11px] font-bold tracking-[0.18em] text-[#5B6B85] uppercase">
            {failed ? 'Processing steps (not confirmed)' : 'What happens during this request'}
          </p>
          <ol className="min-w-0">
            {WORKFLOW_STEPS.map((step, i) => (
              <li key={step} className="relative flex min-w-0 items-center gap-3.5 px-2 py-3">
                {i < WORKFLOW_STEPS.length - 1 && (
                  <span className="absolute top-[38px] left-[21px] h-[calc(100%-26px)] w-px bg-[#1E2C44]" aria-hidden />
                )}
                <Circle size={22} className="relative shrink-0 text-[#3D4E6B]" aria-hidden />
                <span className="min-w-0 flex-1 font-medium break-words text-[#8FA0B8]">{step}</span>
              </li>
            ))}
          </ol>
          <p className="px-2 pt-2 pb-1 text-[13px] leading-relaxed break-words text-[#5B6B85]">
            Individual stage completion is not reported live by the backend, so no stage is
            marked complete here. Confirmed scanner outcomes appear with your results.
          </p>
        </section>

        {failed ? (
          <div className="mt-7 flex flex-col items-center gap-2.5 min-[480px]:flex-row min-[480px]:flex-wrap min-[480px]:justify-center">
            <Button className="min-h-12 w-full min-[480px]:w-auto" onClick={onDismissFailure}>
              Back to scan form
            </Button>
            <Button variant="secondary" className="min-h-12 w-full min-[480px]:w-auto"
              onClick={() => navigate('/scans')}>
              Check scan history
            </Button>
            <Button variant="ghost" className="min-h-12 w-full min-[480px]:w-auto"
              onClick={() => navigate('/dashboard')}>
              Back to Dashboard
            </Button>
          </div>
        ) : (
          <p className="mt-7 text-center text-[13px] leading-relaxed break-words text-[#5B6B85]">
            Please keep this tab open. Large repositories can take several minutes;
            closing the tab will not cancel the backend request, and finished scans
            appear in your scan history.
          </p>
        )}
      </div>
    </div>,
    document.body,
  );
}

/** Confirmed workflow checklist — used only after the backend response. */
export function ConfirmedWorkflow({ state }: { state: 'completed' | 'partial' | 'failed' | 'running' }) {
  return (
    <ol className="min-w-0">
      {WORKFLOW_STEPS.map((step, i) => {
        const last = i === WORKFLOW_STEPS.length - 1;
        const done = state === 'completed' || (state === 'partial' && !last);
        return (
          <li key={step} className="relative flex min-w-0 items-center gap-3.5 px-1 py-2.5">
            {!last && (
              <span className={`absolute top-[34px] left-[11px] h-[calc(100%-22px)] w-px ${
                done ? 'bg-emerald-500/35' : 'bg-[#1E2C44]'}`} aria-hidden />
            )}
            {done ? (
              <CheckCircle2 size={22} className="relative shrink-0 text-emerald-400" aria-hidden />
            ) : state === 'failed' ? (
              <XCircle size={22} className="relative shrink-0 text-red-400/70" aria-hidden />
            ) : (
              <Circle size={22} className="relative shrink-0 text-[#3D4E6B]" aria-hidden />
            )}
            <span className={`min-w-0 flex-1 font-medium break-words ${
              done ? 'text-[#E2E8F0]' : 'text-[#8FA0B8]'}`}>
              {last && state === 'partial' ? 'Assessment partially completed' : step}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
