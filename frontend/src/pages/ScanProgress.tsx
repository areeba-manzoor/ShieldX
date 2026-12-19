import { AlertTriangle, ArrowRight, CheckCircle2, FileBarChart2, RefreshCw } from 'lucide-react';
import { getScanDetails } from '../lib/api';
import { formatDate } from '../lib/router';
import {
  Button, Card, CardHeader, EmptyState, ErrorState, LinkButton, PageHeading, PageSkeleton,
  ScannerStatusBadge, StatusPill, useToast,
} from '../components/ui';
import { useAsync } from '../components/shared';

const SCANNER_LABELS: Record<string, string> = {
  semgrep: 'Semgrep',
  gitleaks: 'Gitleaks',
  'npm-audit': 'npm audit',
};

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
  const failed = scan.scan_status === 'Failed';
  const hasReport = details.reports.length > 0;

  return (
    <div className="min-w-0 mx-auto max-w-4xl">
      <PageHeading title="Scan Results"
        subtitle="Scanning runs synchronously. The backend returns final results, not live pipeline progress."
        action={<StatusPill status={scan.scan_status} />} />

      <Card className="mb-6 min-w-0 overflow-hidden p-4 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            <h2 className="text-lg font-bold break-words">{scan.project_name}</h2>
            <p className="mt-1 font-mono text-[13px] break-all text-[#94A3B8]">{scan.repository_url}</p>
            <dl className="mt-4 grid grid-cols-1 gap-x-8 gap-y-3 text-sm min-[420px]:grid-cols-2 sm:grid-cols-4 [&>*]:min-w-0">
              <div><dt className="sx-meta">Branch</dt><dd className="font-medium break-all">{scan.branch ?? 'Default branch (name unavailable)'}</dd></div>
              <div><dt className="sx-meta">Started</dt><dd className="font-medium break-words">{formatDate(scan.started_at)}</dd></div>
              <div><dt className="sx-meta">Scan ID</dt><dd className="font-mono text-xs break-all">{scan.scan_project_id}</dd></div>
              <div><dt className="sx-meta">Findings</dt><dd className="font-medium">{scan.total_findings}</dd></div>
            </dl>
          </div>
        </div>
      </Card>

      {failed && (
        <Card className="mb-6 min-w-0 border-red-500/40 p-4 sm:p-6">
          <div className="flex min-w-0 items-start gap-3.5">
            <AlertTriangle size={24} className="mt-0.5 shrink-0 text-red-400" aria-hidden />
            <div>
              <h2 className="sx-h2">Scan failed</h2>
              <p className="mt-2 text-sm leading-relaxed text-[#CBD5E1]">
                The backend recorded this scan as failed. Scanner-specific outcomes, when saved, are listed below.
              </p>
              <div className="mt-5 flex flex-col gap-2.5 min-[430px]:flex-row min-[430px]:flex-wrap">
                <Button variant="secondary" className="min-h-11 w-full sm:w-auto"
                  onClick={explainRescanUnavailable}>
                  <RefreshCw size={15} aria-hidden /> Re-scan unavailable
                </Button>
                {hasReport && (
                  <LinkButton to={`/report/${scan.scan_project_id}`} variant="secondary" className="min-h-11 w-full sm:w-auto">
                    <FileBarChart2 size={15} aria-hidden /> View saved report
                  </LinkButton>
                )}
              </div>
            </div>
          </div>
        </Card>
      )}

      <Card className="min-w-0 overflow-hidden">
        <CardHeader title="Scanner activity"
          subtitle="Results reported by the backend. No intermediate progress is exposed." />
        {details.reports[0]?.scanners?.length ? (
          <ul className="divide-y divide-[#16223A] text-sm">
            {details.reports[0].scanners.map((scanner, index) => (
              <li key={`${scanner.scanner}-${index}`}
                className="flex min-w-0 flex-col gap-1 px-4 py-3.5 min-[480px]:flex-row min-[480px]:items-start min-[480px]:justify-between min-[480px]:gap-3 sm:px-6">
                <span className="min-w-0 flex-1">
                  <strong className="font-medium">{SCANNER_LABELS[scanner.scanner] ?? scanner.scanner}</strong>
                  {scanner.error && <span className="mt-1 block break-words text-[13px] text-[#94A3B8]">{scanner.error}</span>}
                </span>
                <ScannerStatusBadge status={scanner.status} />
              </li>
            ))}
          </ul>
        ) : (
          <p className="px-4 py-4 text-sm text-[#94A3B8] sm:px-6">
            Scanner-level details are not available for this scan record.
          </p>
        )}
      </Card>

      {(scan.scan_status === 'Completed' || scan.scan_status === 'Partial') && (
        <div className="mt-6 flex flex-col gap-2.5 min-[430px]:flex-row min-[430px]:flex-wrap">
          <LinkButton className="min-h-11 w-full min-[430px]:w-auto" to={`/findings?scan=${scan.scan_project_id}`}>
            Review {scan.total_findings} findings <ArrowRight size={15} aria-hidden />
          </LinkButton>
          {hasReport && (
            <LinkButton to={`/report/${scan.scan_project_id}`} variant="secondary" className="min-h-11 w-full min-[430px]:w-auto">
              <FileBarChart2 size={15} aria-hidden /> View report
            </LinkButton>
          )}
          <Button variant="secondary" className="min-h-11 w-full min-[430px]:w-auto"
            onClick={explainRescanUnavailable}>
            <RefreshCw size={15} aria-hidden /> Re-scan unavailable
          </Button>
        </div>
      )}
      {scan.scan_status === 'Running' && (
        <p role="status" className="mt-5 flex items-start gap-2.5 rounded-xl border border-cyan-500/30 bg-cyan-500/8 px-4 py-3 text-sm text-cyan-100">
          <CheckCircle2 size={16} className="mt-0.5 shrink-0" aria-hidden />
          The backend currently reports this scan as running. Refresh this page or check scan history for its latest stored state.
        </p>
      )}
    </div>
  );
}
