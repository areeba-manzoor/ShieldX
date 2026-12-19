import { useMemo } from 'react';
import { AlertTriangle, ArrowLeft, CheckCircle2, GitCompareArrows, MinusCircle, PlusCircle, Repeat } from 'lucide-react';
import type { Finding } from '../types';
import { compareScans } from '../lib/logic';
import { getScan, getScanFindings } from '../lib/api';
import { formatDate } from '../lib/router';
import { useAsync } from '../components/shared';
import { Reveal } from '../components/motion';
import {
  Card, CardHeader, EmptyState, ErrorState, LinkButton, PageHeading, PageSkeleton,
  SeverityBadge, StatusPill,
} from '../components/ui';

function FindingRows({ rows, empty }: { rows: { finding: Finding; note?: string }[]; empty: string }) {
  if (rows.length === 0) return <p className="px-4 py-4 text-sm break-words text-[#94A3B8] sm:px-5">{empty}</p>;
  return (
    <ul className="divide-y divide-[#16223A]">
      {rows.map(({ finding: x, note }) => (
        <li key={x.finding_id}>
          <a href={`#/finding/${x.finding_id}`} className="flex min-w-0 flex-col gap-2 px-4 py-3.5 transition hover:bg-white/[0.025] min-[420px]:flex-row min-[420px]:items-center min-[420px]:justify-between min-[420px]:gap-3 sm:px-5">
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-medium break-words">{x.title}</span>
              <span className="block font-mono text-xs break-all text-[#94A3B8]">{x.rule_id} · {x.file_path}:{x.line_number}</span>
              {note && <span className="mt-0.5 block text-xs break-words text-amber-300">{note}</span>}
            </span>
            <span className="shrink-0"><SeverityBadge severity={x.severity} /></span>
          </a>
        </li>
      ))}
    </ul>
  );
}

export function Compare({ aId, bId }: { aId: string; bId: string }) {
  const aQ = useAsync(() => getScan(aId), [aId]);
  const bQ = useAsync(() => getScan(bId), [bId]);
  const afQ = useAsync(() => getScanFindings(aId), [aId]);
  const bfQ = useAsync(() => getScanFindings(bId), [bId]);

  const diff = useMemo(() => {
    if (!aQ.data || !bQ.data) return null;
    return compareScans(aQ.data, bQ.data, afQ.data ?? [], bfQ.data ?? []);
  }, [aQ.data, bQ.data, afQ.data, bfQ.data]);

  if (aQ.loading || bQ.loading || afQ.loading || bfQ.loading) return <PageSkeleton />;
  const error = aQ.error ?? bQ.error ?? afQ.error ?? bfQ.error;
  if (error) return <ErrorState message={error} onRetry={() => { void aQ.reload(); void bQ.reload(); void afQ.reload(); void bfQ.reload(); }} />;
  const a = aQ.data; const b = bQ.data;
  if (!a || !b) {
    return (
      <Card><EmptyState icon={<GitCompareArrows size={26} aria-hidden />} title="Scan not found"
        body="One of the selected scans does not exist or is not accessible."
        action={<LinkButton to="/scans">Back to My Scans</LinkButton>} /></Card>
    );
  }
  const comparable = diff?.comparable ?? false;
  const sameRepo = a.repository_url.toLowerCase() === b.repository_url.toLowerCase();

  return (
    <div className="min-w-0">
      <LinkButton to="/scans" variant="ghost" className="mb-4 min-h-11 px-2">
        <ArrowLeft size={15} aria-hidden /> Back to My Scans
      </LinkButton>
      <PageHeading title="Compare Scans"
        subtitle="Findings are matched by rule + file + line. Only completed scans are comparable." />

      <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-2 [&>*]:min-w-0">
        {[{ label: 'Earlier scan', scan: a }, { label: 'Later scan', scan: b }].map(({ label, scan }) => (
          <Reveal key={label} delay={label === 'Later scan' ? 60 : 0} className="h-full"><Card className="h-full min-w-0 overflow-hidden p-4 sm:p-5">
            <p className="sx-meta font-semibold tracking-wide uppercase">{label}</p>
            <p className="mt-2 font-semibold break-words">{scan.project_name}</p>
            <p className="font-mono text-xs break-all text-[#94A3B8]">{scan.repository_url}</p>
            <div className="mt-3 flex flex-wrap items-center gap-3 text-sm text-[#94A3B8]">
              <StatusPill status={scan.scan_status} />
              <span>{formatDate(scan.started_at)}</span>
              <span>{scan.total_findings} findings</span>
            </div>
          </Card></Reveal>
        ))}
      </div>

      {!comparable || !diff ? (
        <Card className="min-w-0 border-amber-500/40 p-4 sm:p-6">
          <div className="flex items-start gap-3.5">
            <AlertTriangle size={23} className="mt-0.5 shrink-0 text-amber-300" aria-hidden />
            <div>
              <h2 className="sx-h2">These scans cannot be compared yet</h2>
              <p className="mt-2 text-sm leading-relaxed text-[#CBD5E1]">
                Comparison requires two <strong>completed</strong> scans. A finding is never labelled
                resolved simply because it is missing from a failed or incomplete scan — that would
                hide real risk. Wait for both scans to complete, then compare again.
              </p>
            </div>
          </div>
        </Card>
      ) : (
        <>
          {!sameRepo && (
            <p role="status" className="mb-6 flex items-start gap-2.5 rounded-xl border border-amber-500/40 bg-amber-500/8 px-4 py-3 text-sm text-amber-100">
              <AlertTriangle size={16} className="mt-0.5 shrink-0" aria-hidden />
              These scans are for different repositories, so new/resolved results may not be meaningful.
              Compare scans of the same repository for reliable tracking.
            </p>
          )}
          <div className="mb-6 grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4 [&>*]:min-w-0">
            {[
              { label: 'New findings', value: diff.newOnes.length, icon: PlusCircle, cls: 'text-red-300 bg-red-500/10' },
              { label: 'Resolved findings', value: diff.resolved.length, icon: CheckCircle2, cls: 'text-emerald-300 bg-emerald-500/10' },
              { label: 'Persistent findings', value: diff.persistent.length, icon: Repeat, cls: 'text-amber-300 bg-amber-500/10' },
              { label: 'Severity changes', value: diff.severityChanged.length, icon: MinusCircle, cls: 'text-cyan-300 bg-cyan-500/10' },
            ].map((c, i) => (
              <Reveal key={c.label} delay={i * 60} className="h-full">
              <Card className="h-full min-w-0 p-4 transition-transform duration-300 sm:p-5 sm:hover:-translate-y-1">
                <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${c.cls}`}>
                  <c.icon size={19} aria-hidden />
                </div>
                <p className="mt-3.5 text-3xl font-extrabold">{c.value}</p>
                <p className="mt-1 text-sm break-words text-[#94A3B8]">{c.label}</p>
              </Card>
              </Reveal>
            ))}
          </div>

          <div className="min-w-0 space-y-4 sm:space-y-6">
            <Card className="min-w-0 overflow-hidden">
              <CardHeader title={`New in later scan (${diff.newOnes.length})`}
                subtitle="Detected in the later completed scan, not present in the earlier one" />
              <FindingRows rows={diff.newOnes} empty="No new findings appeared." />
            </Card>
            <Card className="min-w-0 overflow-hidden">
              <CardHeader title={`Resolved since earlier scan (${diff.resolved.length})`}
                subtitle="Present earlier, absent from the later completed scan" />
              <FindingRows rows={diff.resolved} empty="No findings were resolved between these scans." />
            </Card>
            <Card className="min-w-0 overflow-hidden">
              <CardHeader title={`Persistent (${diff.persistent.length})`}
                subtitle="Still detected in both scans, including severity changes" />
              <FindingRows rows={diff.persistent} empty="No findings persisted across both scans." />
            </Card>
          </div>
          <p className="mt-6 text-xs leading-relaxed text-[#5B6B85]">
            Comparison uses existing scan and findings records only — no additional database tables.
            Matching by rule + file + line is a practical identity; moved code may appear as resolved + new.
          </p>
        </>
      )}
    </div>
  );
}
