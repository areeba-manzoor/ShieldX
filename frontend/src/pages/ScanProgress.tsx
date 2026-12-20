import {
  AlertTriangle, ArrowRight, CheckCircle2, FileBarChart2, LoaderCircle, RefreshCw,
} from 'lucide-react';
import { getScanDetails } from '../lib/api';
import { formatDate } from '../lib/router';
import {
  Button, Card, EmptyState, ErrorState, LinkButton, PageHeading, PageSkeleton,
  StatusPill, useToast,
} from '../components/ui';
import { useAsync } from '../components/shared';
import {
  ConfirmedWorkflow, ScannerOutcomeCards, formatElapsed,
} from '../components/ScanExperience';

export function ScanProgress({ scanId }: { scanId: string }) {
  const toast = useToast();
  const query = useAsync(() => getScanDetails(scanId), [scanId]);
  const details = query.data;
  const scan = details?.scan;

  if (query.loading) return <PageSkeleton />;
  if (query.error) return <ErrorState message={query.error} onRetry={() => void query.reload()} />;
  if (!details || !scan) {
    return (
      <Card><EmptyState icon={<AlertTriangle size={26} aria-hidden />} title="Scan not found"
        body="This scan record does not exist or you do not have access to it."
        action={<LinkButton to="/scans">Back to My Scans</LinkButton>} /></Card>
    );
  }

  const explainRescanUnavailable = () =>
    toast('info', 'Re-scan is unavailable because the backend does not expose a re-scan endpoint.');
  const status = scan.scan_status;
  const failed = status === 'Failed';
  const partial = status === 'Partial';
  const completed = status === 'Completed';
  const running = status === 'Running' || status === 'Pending';
  const hasReport = details.reports.length > 0;
  const scanners = details.reports[0]?.scanners ?? [];
  const durationMs = scan.started_at && scan.completed_at
    ? +new Date(scan.completed_at) - +new Date(scan.started_at)
    : null;

  const hero = completed
    ? { icon: <CheckCircle2 size={34} aria-hidden />, tone: 'bg-emerald-500/10 text-emerald-300 ring-emerald-500/35',
        title: 'Assessment Completed',
        body: 'The backend confirmed this scan completed. Scanner outcomes below are the actual stored results.' }
    : partial
      ? { icon: <AlertTriangle size={34} aria-hidden />, tone: 'bg-amber-500/10 text-amber-300 ring-amber-500/35',
          title: 'Partial Assessment',
          body: 'Some scanners completed and others did not. Findings from completed scanners are preserved; this is not a fully successful scan.' }
      : failed
        ? { icon: <AlertTriangle size={34} aria-hidden />, tone: 'bg-red-500/10 text-red-300 ring-red-500/35',
            title: 'Assessment Failed',
            body: 'The backend recorded this scan as failed. Scanner-specific outcomes, when saved, are listed below.' }
        : { icon: <LoaderCircle size={36} className="animate-spin [animation-duration:1.6s]" aria-hidden />,
            tone: 'bg-cyan-500/10 text-[#22D3EE] ring-cyan-500/30',
            title: 'Analyzing Repository',
            body: 'The backend currently reports this scan as running. Refresh this page or check scan history for its latest stored state.' };

  return (
    <div className="min-w-0 mx-auto max-w-4xl">
      <PageHeading title="Security Assessment"
        subtitle="Scanning runs synchronously. The backend returns final results, not live pipeline progress."
        action={<StatusPill status={status} />} />

      <section className="min-w-0 rounded-[24px] border border-[#1E2C44] bg-[#0B1322] p-4 shadow-[0_24px_48px_-16px_rgba(0,0,0,.6)] min-[420px]:p-6 sm:p-8">
        <div className="flex flex-col items-center text-center">
          <div className={`flex h-[76px] w-[76px] items-center justify-center rounded-[22px] ring-1 ${hero.tone}`}>
            {hero.icon}
          </div>
          <h2 className="mt-5 text-[28px] leading-tight font-extrabold tracking-tight break-words min-[420px]:text-4xl">
            {hero.title}
          </h2>
          <p className="mt-2.5 max-w-lg text-[15px] leading-relaxed break-words text-[#94A3B8]" role="status">
            {hero.body}
          </p>
          <p className="mt-4 max-w-full min-w-0">
            <span className="block text-lg font-bold break-words">{scan.project_name}</span>
            <span className="mt-0.5 block font-mono text-xs break-all text-[#5B6B85]">{scan.repository_url}</span>
          </p>
        </div>

        <dl className="mt-7 grid grid-cols-2 gap-3 text-sm lg:grid-cols-4 [&>*]:min-w-0">
          {[
            ['Branch', scan.branch ?? 'Default branch (name unavailable)'],
            ['Started', formatDate(scan.started_at)],
            ['Duration', durationMs != null && durationMs >= 0 ? formatElapsed(durationMs) : 'Not recorded'],
            ['Findings', String(scan.total_findings)],
          ].map(([label, value]) => (
            <div key={label} className="min-w-0 rounded-2xl border border-[#1E2C44] bg-[#0D1423] px-4 py-3.5">
              <dt className="sx-meta">{label}</dt>
              <dd className="mt-1 font-semibold break-words">{value}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-3 text-center font-mono text-[11px] break-all text-[#5B6B85]">
          Scan ID: {scan.scan_project_id}
        </p>

        <div className="mt-7 min-w-0 rounded-[20px] border border-[#1E2C44] bg-[#0D1423] p-3 min-[420px]:p-4 sm:p-5">
          <p className="px-1 pb-1 text-[11px] font-bold tracking-[0.18em] text-[#5B6B85] uppercase">
            {running ? 'Processing steps (not yet confirmed)' : 'Confirmed workflow'}
          </p>
          <ConfirmedWorkflow state={completed ? 'completed' : partial ? 'partial' : failed ? 'failed' : 'running'} />
          {partial && (
            <p className="px-1 pt-2 text-[13px] leading-relaxed break-words text-amber-200/90">
              The final step is not marked complete because at least one scanner did not
              complete. Review the scanner outcomes below before relying on this report.
            </p>
          )}
        </div>

        <div className="mt-7">
          <h3 className="sx-h2">Scanner outcomes</h3>
          <p className="mt-1 text-sm break-words text-[#94A3B8]">
            Actual statuses reported by the backend for this scan.
          </p>
          <div className="mt-4">
            <ScannerOutcomeCards scanners={scanners} />
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-2.5 min-[430px]:flex-row min-[430px]:flex-wrap min-[430px]:justify-center">
          {(completed || partial) && (
            <LinkButton className="min-h-12 w-full min-[430px]:w-auto" to={`/findings?scan=${scan.scan_project_id}`}>
              Review {scan.total_findings} findings <ArrowRight size={15} aria-hidden />
            </LinkButton>
          )}
          {hasReport && (
            <LinkButton to={`/report/${scan.scan_project_id}`}
              variant={completed || partial ? 'secondary' : 'primary'}
              className="min-h-12 w-full min-[430px]:w-auto">
              <FileBarChart2 size={15} aria-hidden /> {failed ? 'View saved report' : 'View report'}
            </LinkButton>
          )}
          <Button variant="secondary" className="min-h-12 w-full min-[430px]:w-auto"
            onClick={explainRescanUnavailable}>
            <RefreshCw size={15} aria-hidden /> Re-scan unavailable
          </Button>
          <LinkButton to="/dashboard" variant="ghost" className="min-h-12 w-full min-[430px]:w-auto">
            Back to Dashboard
          </LinkButton>
        </div>
      </section>
    </div>
  );
}
