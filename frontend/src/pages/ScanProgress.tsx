import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle, ArrowRight, CheckCircle2, Circle, FileBarChart2, Loader2, RefreshCw,
} from 'lucide-react';
import { SCAN_STAGES, type ProjectScan } from '../types';
import { DATA_MODE, advanceLocalScanStatus, completeLocalScan, getScan, rescan } from '../lib/api';
import { formatDate, navigate } from '../lib/router';
import {
  Button, Card, CardHeader, EmptyState, ErrorState, LinkButton, PageHeading, PageSkeleton,
  StatusPill, useToast,
} from '../components/ui';

const STAGE_NOTES: Record<string, string> = {
  Queued: 'Waiting for a scan worker.',
  'Validating repository': 'Checking URL format, host, and access authorization.',
  'Cloning repository': 'Retrieving the repository into an isolated environment.',
  'Project validation': 'Verifying project structure and supported technologies.',
  Scanning: 'Static analysis, secret detection, and dependency checks.',
  'Processing findings': 'Normalizing scanner results into a consistent format.',
  'Generating AI explanations': 'AI explains scanner findings (advisory guidance).',
  'Generating report': 'Building the structured security report.',
  Completed: 'Scan finished. Findings and report are ready.',
};

export function ScanProgress({ scanId }: { scanId: string }) {
  const toast = useToast();
  const [scan, setScan] = useState<ProjectScan | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [retrying, setRetrying] = useState(false);
  const timer = useRef<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const result = await getScan(scanId);
        if (cancelled) return;
        setScan(result.data);
        setLoading(false);
        if (!result.data) return;
        const status = result.data.scan_status;
        if (status === 'Completed' || status === 'Failed') return;
        if (DATA_MODE === 'sample') {
          // Preview mode: walk through the scan stages locally.
          timer.current = window.setTimeout(() => {
            const idx = Math.max(0, SCAN_STAGES.indexOf(status));
            const next = SCAN_STAGES[Math.min(idx + 1, SCAN_STAGES.length - 1)];
            if (next === 'Completed') setScan(completeLocalScan(scanId));
            else setScan(advanceLocalScanStatus(scanId, next));
          }, 1600);
        } else {
          timer.current = window.setTimeout(() => { void load(); }, 3000);
        }
      } catch (err) {
        if (!cancelled) { setError(err instanceof Error ? err.message : 'Could not load scan.'); setLoading(false); }
      }
    };
    void load();
    return () => { cancelled = true; if (timer.current) window.clearTimeout(timer.current); };
  }, [scanId, scan?.scan_status]);

  if (loading) return <PageSkeleton />;
  if (error) return <ErrorState message={error} onRetry={() => window.location.reload()} />;
  if (!scan) {
    return (
      <Card><EmptyState icon={<AlertTriangle size={26} aria-hidden />} title="Scan not found"
        body="This scan record does not exist or you do not have access to it."
        action={<LinkButton to="/scans">Back to My Scans</LinkButton>} /></Card>
    );
  }

  const failed = scan.scan_status === 'Failed';
  const completed = scan.scan_status === 'Completed';
  const currentIdx = failed ? -1 : SCAN_STAGES.indexOf(scan.scan_status);

  const retry = async () => {
    setRetrying(true);
    try {
      const result = await rescan(scan.scan_project_id);
      toast('success', 'Re-scan submitted as a new run.');
      navigate(`/scan/${result.data.scan_project_id}/progress`);
    } catch (err) {
      toast('error', err instanceof Error ? err.message : 'Could not start a re-scan.');
    } finally { setRetrying(false); }
  };

  return (
    <div className="min-w-0 mx-auto max-w-4xl">
      <PageHeading title="Scan Progress"
subtitle="Stages update as the scan progresses. No estimated percentages are shown."
        action={<StatusPill status={scan.scan_status} />} />

      <Card className="mb-6 min-w-0 overflow-hidden p-4 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            <h2 className="text-lg font-bold break-words">{scan.project_name}</h2>
            <p className="mt-1 font-mono text-[13px] break-all text-[#94A3B8]">{scan.repository_url}</p>
            <dl className="mt-4 grid grid-cols-1 gap-x-8 gap-y-3 text-sm min-[420px]:grid-cols-2 sm:grid-cols-4 [&>*]:min-w-0">
              <div><dt className="sx-meta">Branch</dt><dd className="font-medium break-all">{scan.branch ?? 'default'}</dd></div>
              <div><dt className="sx-meta">Started</dt><dd className="font-medium break-words">{formatDate(scan.started_at)}</dd></div>
              <div><dt className="sx-meta">Scan ID</dt><dd className="font-mono text-xs break-all">{scan.scan_project_id}</dd></div>
              <div><dt className="sx-meta">Findings</dt><dd className="font-medium">{completed ? scan.total_findings : 'Pending'}</dd></div>
            </dl>
          </div>
        </div>
      </Card>

      {failed ? (
        <Card className="min-w-0 border-red-500/40 p-4 sm:p-6">
          <div className="flex min-w-0 items-start gap-3.5">
            <AlertTriangle size={24} className="mt-0.5 shrink-0 text-red-400" aria-hidden />
            <div>
              <h2 className="sx-h2">Scan failed</h2>
              <p className="mt-2 text-sm leading-relaxed text-[#CBD5E1]">
                {scan.failure_reason ?? 'The scan could not be completed. No findings were recorded for this run.'}
              </p>
              <h3 className="mt-5 text-sm font-semibold">Retry guidance</h3>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-[#94A3B8]">
                <li>Verify the repository URL and branch are correct.</li>
                <li>Confirm the repository is public, or authorized through the secure mechanism.</li>
                <li>Confirm you own the repository or have explicit permission to scan it.</li>
                <li>Findings from a failed scan are never treated as resolved issues.</li>
              </ul>
              <div className="mt-6 flex flex-col gap-2.5 min-[430px]:flex-row min-[430px]:flex-wrap">
                <Button className="min-h-11 w-full min-[430px]:w-auto" onClick={() => void retry()} disabled={retrying}>
                  <RefreshCw size={15} aria-hidden /> {retrying ? 'Starting…' : 'Retry as new scan'}
                </Button>
                <LinkButton to="/new-scan" variant="secondary" className="min-h-11 w-full min-[430px]:w-auto">Submit a different repository</LinkButton>
              </div>
            </div>
          </div>
        </Card>
      ) : (
        <Card className="min-w-0 overflow-hidden">
          <CardHeader title="Scan lifecycle"
            subtitle={completed ? 'All stages completed.' : `Current stage: ${scan.scan_status}`} />
          <ol className="min-w-0 px-4 py-5 sm:px-6">
            {SCAN_STAGES.map((stage, i) => {
              const done = completed || i < currentIdx;
              const current = !completed && i === currentIdx;
              return (
                <li key={stage} className="relative flex min-w-0 gap-3.5 pb-6 last:pb-1 sm:gap-4">
                  {i < SCAN_STAGES.length - 1 && (
                    <span aria-hidden className={`absolute top-7 left-[13px] h-[calc(100%-24px)] w-px ${done ? 'bg-[#22D3EE]/60' : 'bg-[#1E2C44]'}`} />
                  )}
                  <span className={`z-10 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border ${done
                    ? 'border-emerald-500/50 bg-emerald-500/12 text-emerald-300'
                    : current ? 'border-[#22D3EE]/60 bg-cyan-500/12 text-[#22D3EE]'
                    : 'border-[#2B3D5C] bg-[#0D1423] text-[#5B6B85]'}`}>
                    {done ? <CheckCircle2 size={15} aria-hidden />
                      : current ? <Loader2 size={15} className="animate-spin" aria-hidden />
                      : <Circle size={13} aria-hidden />}
                  </span>
                  <div className="min-w-0 flex-1 pt-0.5">
                    <p className={`text-sm font-semibold break-words ${done || current ? 'text-[#F1F5F9]' : 'text-[#5B6B85]'}`}>
                      {stage}
                      {current && <span className="ml-2 text-xs font-medium text-[#22D3EE]">in progress</span>}
                      {done && stage !== 'Completed' && <span className="ml-2 text-xs font-medium text-emerald-300">done</span>}
                    </p>
                    <p className="mt-0.5 text-[13px] leading-relaxed break-words text-[#94A3B8]">{STAGE_NOTES[stage]}</p>
                  </div>
                </li>
              );
            })}
          </ol>
          {completed && (
            <div className="flex flex-col gap-2.5 border-t border-[#1E2C44] px-4 py-5 min-[430px]:flex-row min-[430px]:flex-wrap sm:px-6">
              <LinkButton className="min-h-11 w-full min-[430px]:w-auto" to={`/findings?scan=${scan.scan_project_id}`}>
                Review {scan.total_findings} findings <ArrowRight size={15} aria-hidden />
              </LinkButton>
              <LinkButton to={`/report/${scan.scan_project_id}`} variant="secondary" className="min-h-11 w-full min-[430px]:w-auto">
                <FileBarChart2 size={15} aria-hidden /> View report
              </LinkButton>
              <Button variant="secondary" className="min-h-11 w-full min-[430px]:w-auto" onClick={() => void retry()} disabled={retrying}>
                <RefreshCw size={15} aria-hidden /> {retrying ? 'Starting…' : 'Re-scan'}
              </Button>
            </div>
          )}
        </Card>
      )}

      <Card className="mt-6 min-w-0 overflow-hidden">
        <CardHeader title="Scanner activity" subtitle="Tools that produce findings (AI only explains them)" />
        <ul className="divide-y divide-[#16223A] text-sm">
          {[
            ['Static analysis', 'Semgrep-style rules for injection, auth, and unsafe patterns'],
            ['Secret detection', 'Gitleaks-style exposed credential detection with redaction'],
            ['Dependency check', 'npm audit-style known-vulnerability matching'],
            ['AI explanations', 'Advisory explanations and remediation for scanner findings'],
          ].map(([name, desc]) => (
            <li key={name} className="flex min-w-0 flex-col gap-1 px-4 py-3.5 min-[480px]:flex-row min-[480px]:flex-wrap min-[480px]:items-center min-[480px]:justify-between min-[480px]:gap-2 sm:px-6">
              <span className="min-w-0 flex-1"><strong className="font-medium break-words">{name}</strong>
                <span className="block text-[13px] leading-relaxed break-words text-[#94A3B8]">{desc}</span></span>
              <span className="shrink-0 text-xs font-medium text-[#94A3B8]">
                {failed ? 'Not completed'
                  : completed ? 'Completed'
                  : name === 'AI explanations'
                    ? (currentIdx >= SCAN_STAGES.indexOf('Generating AI explanations') ? 'In progress' : 'Pending')
                    : currentIdx >= SCAN_STAGES.indexOf('Scanning') ? 'In progress' : 'Pending'}
              </span>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
