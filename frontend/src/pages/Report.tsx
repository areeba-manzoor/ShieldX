import { useMemo, useRef, useState } from 'react';
import { AlertTriangle, CheckCircle2, Download, FileBarChart2, History, LoaderCircle, Printer, XCircle } from 'lucide-react';
import { SEVERITIES } from '../types';
import { DATA_MODE, getProjects, getReport, getScan, getScanFindings } from '../lib/api';
import { severityCounts } from '../lib/logic';
import { formatDate } from '../lib/router';
import { useAsync } from '../components/shared';
import {
  Button, Card, CardHeader, EmptyState, ErrorState, LinkButton,
  PageHeading, PageSkeleton, SeverityBadge, StatusPill, severityDot, useToast,
} from '../components/ui';
import { ScannerOutcomeCards, scannerLabel } from '../components/ScanExperience';
import { downloadReportPdf } from '../lib/reportPdf';
import { BrandLogo } from '../components/BrandLogo';

export function Report({ scanId }: { scanId: string }) {
  const toast = useToast();
  const [pdfBusy, setPdfBusy] = useState(false);
  const pdfGuard = useRef(false);
  const scanQ = useAsync(() => getScan(scanId), [scanId]);
  const reportQ = useAsync(() => getReport(scanId), [scanId]);
  const findingsQ = useAsync(() => getScanFindings(scanId), [scanId]);
  const findings = useMemo(() => findingsQ.data ?? [], [findingsQ.data]);

  const counts = useMemo(() => severityCounts(findings), [findings]);
  const categories = useMemo(() => {
    const map = new Map<string, number>();
    for (const x of findings) if (x.category) map.set(x.category, (map.get(x.category) ?? 0) + 1);
    return [...map.entries()].sort((a, b) => b[1] - a[1]);
  }, [findings]);

  if (scanQ.loading || reportQ.loading || findingsQ.loading) return <PageSkeleton />;
  const error = scanQ.error ?? reportQ.error ?? findingsQ.error;
  if (error) return <ErrorState message={error} onRetry={() => { void scanQ.reload(); void reportQ.reload(); void findingsQ.reload(); }} />;
  const scan = scanQ.data;
  const report = reportQ.data;
  if (!scan || !report) {
    return (
      <Card><EmptyState icon={<FileBarChart2 size={26} aria-hidden />} title="Report not available"
        body="No report exists for this scan yet. Reports are generated when a scan completes."
        action={<LinkButton to="/reports">Back to Reports</LinkButton>} /></Card>
    );
  }
  const total = Math.max(1, findings.length);
  const scannerResults = report.scanners ?? [];

  const downloadPdf = async () => {
    if (pdfGuard.current) return;
    pdfGuard.current = true;
    setPdfBusy(true);
    try {
      const filename = await downloadReportPdf({ scan, report, findings });
      toast('success', `PDF report downloaded: ${filename}`);
    } catch {
      toast('error', 'PDF generation failed. You can still use Print / Save as PDF.');
    } finally {
      pdfGuard.current = false;
      setPdfBusy(false);
    }
  };

  return (
    <div className="min-w-0 print-area mx-auto max-w-5xl">
      <div className="no-print">
        <PageHeading title="Security Assessment Report"
          subtitle="Professional report for this scan run, generated from the stored scanner results."
          action={
            <div className="flex w-full flex-col gap-2.5 min-[430px]:w-auto min-[430px]:flex-row min-[430px]:flex-wrap">
              <Button className="min-h-12 w-full min-[430px]:w-auto" disabled={pdfBusy}
                aria-busy={pdfBusy} onClick={() => void downloadPdf()}>
                {pdfBusy
                  ? <><LoaderCircle size={15} className="animate-spin" aria-hidden /> Generating PDF…</>
                  : <><Download size={15} aria-hidden /> Download PDF Report</>}
              </Button>
              <Button variant="secondary" className="min-h-12 w-full min-[430px]:w-auto" onClick={() => window.print()}><Printer size={15} aria-hidden /> Print / Save as PDF</Button>
              <LinkButton to="/reports" variant="ghost" className="min-h-12 w-full min-[430px]:w-auto"><History size={15} aria-hidden /> Report history</LinkButton>
            </div>
          } />
      </div>

      <Card className="min-w-0 overflow-hidden p-4 min-[420px]:p-6 sm:p-8">
        <div className="flex min-w-0 flex-col gap-4 border-b border-[#1E2C44] pb-6 min-[480px]:flex-row min-[480px]:flex-wrap min-[480px]:items-start min-[480px]:justify-between">
          <BrandLogo />
          <div className="min-w-0 min-[480px]:text-right">
            <p className="text-lg font-extrabold tracking-tight break-words">Security Assessment Report</p>
            <p className="mt-1 text-xs break-words text-[#94A3B8]">Report generated {formatDate(report.generated_at)} · {report.report_format}</p>
          </div>
        </div>

        <dl className="grid grid-cols-1 gap-x-8 gap-y-4 py-6 text-sm min-[480px]:grid-cols-2 lg:grid-cols-3 [&>*]:min-w-0">
          <div><dt className="sx-meta">Project</dt><dd className="mt-0.5 font-semibold break-words">{scan.project_name}</dd></div>
          <div><dt className="sx-meta">Repository</dt><dd className="mt-0.5 font-mono text-[13px] break-all">{scan.repository_url}</dd></div>
          <div><dt className="sx-meta">Branch</dt><dd className="mt-0.5 font-medium break-all">{scan.branch ?? 'Default branch (name unavailable)'}</dd></div>
          <div><dt className="sx-meta">Scan ID</dt><dd className="mt-0.5 font-mono text-xs break-all">{scan.scan_project_id}</dd></div>
          <div><dt className="sx-meta">Scan date</dt><dd className="mt-0.5 font-medium">{formatDate(scan.started_at)}</dd></div>
          <div><dt className="sx-meta">Scan status</dt><dd className="mt-1"><StatusPill status={scan.scan_status} /></dd></div>
        </dl>

        {scan.scan_status === 'Partial' && (
          <p role="status" className="mb-6 flex min-w-0 items-start gap-2.5 rounded-xl border border-amber-500/40 bg-amber-500/[0.08] px-4 py-3 text-sm leading-relaxed break-words text-amber-100">
            <AlertTriangle size={17} className="mt-0.5 shrink-0 text-amber-300" aria-hidden />
            <span className="min-w-0 flex-1"><strong>Partial assessment.</strong> One or more scanners did not
            complete, so this report is not a fully successful scan. Findings from completed
            scanners are preserved below.</span>
          </p>
        )}

        <section aria-label="Security overview" className="border-t border-[#1E2C44] py-6">
          <h2 className="sx-h2">Security overview</h2>
          <div className="mt-4 grid grid-cols-2 gap-3 min-[560px]:grid-cols-3 lg:grid-cols-6 [&>*]:min-w-0">
            <div className="min-w-0 rounded-2xl border border-[#2B3D5C] bg-[#17243A] px-4 py-4 text-center">
              <p className="text-3xl font-extrabold tabular-nums">{findings.length}</p>
              <p className="mt-1 text-[11px] font-bold tracking-[0.14em] text-[#94A3B8] uppercase">Total findings</p>
            </div>
            {SEVERITIES.map((sev) => (
              <div key={sev} className="min-w-0 rounded-2xl border border-[#1E2C44] bg-[#0D1423] px-4 py-4 text-center">
                <p className="text-3xl font-extrabold tabular-nums" style={{ color: severityDot[sev] }}>{counts[sev]}</p>
                <p className="mt-1 text-[11px] font-bold tracking-[0.14em] break-words text-[#94A3B8] uppercase">{sev}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="border-t border-[#1E2C44] py-6">
          <h2 className="sx-h2">Executive summary</h2>
          <p className="mt-2.5 leading-relaxed break-words text-[#CBD5E1]">{report.summary}</p>
        </section>

        <section className="grid grid-cols-1 gap-6 border-t border-[#1E2C44] py-6 lg:grid-cols-2 [&>*]:min-w-0">
          <div>
            <h2 className="sx-h2">Severity breakdown</h2>
            <div className="mt-4 flex h-3.5 overflow-hidden rounded-full bg-[#0D1423]" role="img"
              aria-label={`Severity breakdown: ${SEVERITIES.map((s) => `${s} ${counts[s]}`).join(', ')}`}>
              {SEVERITIES.filter((s) => counts[s] > 0).map((s) => (
                <div key={s} className="sx-bar-grow min-w-0 transition-[width] duration-700 ease-out" style={{ width: `${(counts[s] / total) * 100}%`, background: severityDot[s] }} />
              ))}
            </div>
            <ul className="mt-4 space-y-2 text-sm">
              {SEVERITIES.map((s) => (
                <li key={s} className="flex min-w-0 items-center justify-between gap-3">
                  <SeverityBadge severity={s} /><span className="font-semibold">{counts[s]}</span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="sx-h2">Category breakdown</h2>
            {categories.length === 0
              ? <p className="mt-4 text-sm text-[#94A3B8]">
                {DATA_MODE === 'api' && findings.length > 0
                  ? 'Finding categories are not stored by the backend.'
                  : 'No findings in this scan.'}
              </p>
              : (
                <ul className="mt-4 space-y-2.5 text-sm">
                  {categories.map(([cat, n]) => (
                    <li key={cat}>
                      <span className="flex min-w-0 items-center justify-between gap-3">
                        <span className="min-w-0 flex-1 break-words text-[#CBD5E1]">{cat}</span><span className="shrink-0 font-semibold">{n}</span>
                      </span>
                      <span className="mt-1 block h-1.5 overflow-hidden rounded-full bg-[#0D1423]" aria-hidden>
                        <span className="sx-bar-grow block h-full rounded-full bg-[#3B82F6] transition-[width] duration-700 ease-out" style={{ width: `${(n / total) * 100}%` }} />
                      </span>
                    </li>
                  ))}
                </ul>
              )}
          </div>
        </section>

        <section className="border-t border-[#1E2C44] py-6">
          <h2 className="sx-h2">Findings ({findings.length})</h2>
          {findings.length === 0 ? (
            <p className="mt-3 flex items-center gap-2 text-sm text-[#94A3B8]">
              <CheckCircle2 size={16} className="text-emerald-400" aria-hidden />
              No findings were recorded for this scan. That does not guarantee the application is completely secure.
            </p>
          ) : SEVERITIES.map((sev) => {
            const group = findings.filter((x) => x.severity === sev);
            if (group.length === 0) return null;
            return (
              <div key={sev} className="mt-6">
                <h3 className="flex items-center gap-2.5 text-sm font-bold tracking-wide uppercase">
                  <SeverityBadge severity={sev} /> {group.length} finding{group.length === 1 ? '' : 's'}
                </h3>
                <div className="mt-3 space-y-4">
                  {group.map((x) => (
                    <article key={x.finding_id} className="min-w-0 overflow-hidden rounded-xl border border-[#1E2C44] bg-[#0D1423] p-4 sm:p-5">
                      <div className="flex min-w-0 flex-col gap-3 min-[480px]:flex-row min-[480px]:flex-wrap min-[480px]:items-start min-[480px]:justify-between">
                        <div className="min-w-0 flex-1">
                          <h4 className="font-semibold">
                            <a href={`#/finding/${x.finding_id}`} className="break-words transition hover:text-[#22D3EE]">{x.title}</a>
                          </h4>
                          <p className="mt-1 font-mono text-xs break-all text-[#94A3B8]">
                            {x.scanner ? `${scannerLabel(x.scanner)} · ` : ''}
                            {x.rule_id || 'Rule ID not provided'} · {x.file_path || 'Location not recorded'}
                            {x.line_number != null ? `:${x.line_number}` : ''}
                          </p>
                        </div>
                        <StatusPill status={x.status} />
                      </div>
                      {x.description && (
                        <p className="mt-4 text-sm leading-relaxed break-words text-[#CBD5E1]">
                          <strong>Original scanner finding:</strong> {x.description}
                        </p>
                      )}
                      {x.explanation && (
                        <p className="mt-2 text-sm leading-relaxed break-words text-[#CBD5E1]">
                          <strong>AI explanation:</strong> {x.explanation}
                        </p>
                      )}
                      {x.impact && (
                        <p className="mt-2 text-sm leading-relaxed break-words text-[#CBD5E1]">
                          <strong>AI impact:</strong> {x.impact}
                        </p>
                      )}
                      {x.recommendation && (
                        <p className="mt-2 text-sm leading-relaxed break-words text-[#CBD5E1]">
                          <strong>Scanner recommendation:</strong> {x.recommendation}
                        </p>
                      )}
                      {x.remediation && (
                        <p className="mt-2 text-sm leading-relaxed break-words text-[#CBD5E1]">
                          <strong>AI remediation:</strong> {x.remediation}
                        </p>
                      )}
                    </article>
                  ))}
                </div>
              </div>
            );
          })}
        </section>

        <section className="border-t border-[#1E2C44] py-6">
          <h2 className="sx-h2">Scanner outcomes</h2>
          <p className="mt-1 text-sm break-words text-[#94A3B8]">
            Actual statuses reported by the backend for this scan.
            {report.ai_status ? ` AI explanations: ${report.ai_status}.` : ''}
          </p>
          <div className="mt-4">
            <ScannerOutcomeCards scanners={scannerResults} />
          </div>
          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2 [&>*]:min-w-0">
            <div>
              <h3 className="text-sm font-semibold">Checks performed</h3>
              {report.checks_performed.length > 0 ? (
                <ul className="mt-2 space-y-2 text-sm text-[#CBD5E1]">
                  {report.checks_performed.map((c) => (
                    <li key={c} className="flex min-w-0 gap-2.5 break-words"><CheckCircle2 size={16} className="mt-0.5 shrink-0 text-emerald-400" aria-hidden /> <span className="min-w-0 flex-1">{c}</span></li>
                  ))}
                </ul>
              ) : <p className="mt-2 text-sm text-[#94A3B8]">No completed checks were recorded.</p>}
            </div>
            <div>
              <h3 className="text-sm font-semibold">Checks not performed</h3>
              {report.checks_not_performed.length > 0 ? (
                <ul className="mt-2 space-y-2 text-sm text-[#CBD5E1]">
                  {report.checks_not_performed.map((c) => (
                    <li key={c} className="flex min-w-0 gap-2.5 break-words"><XCircle size={16} className="mt-0.5 shrink-0 text-[#94A3B8]" aria-hidden /> <span className="min-w-0 flex-1">{c}</span></li>
                  ))}
                </ul>
              ) : <p className="mt-2 text-sm text-[#94A3B8]">None recorded.</p>}
            </div>
          </div>
        </section>

        {report.limitations.length > 0 && <section className="border-t border-[#1E2C44] pt-6">
          <h2 className="flex items-center gap-2 sx-h2">
            <AlertTriangle size={17} className="text-amber-300" aria-hidden /> Limitations
          </h2>
          <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-[#94A3B8]">
            {report.limitations.map((l) => <li key={l} className="break-words">{l}</li>)}
          </ul>
        </section>}

        <footer className="mt-6 border-t border-[#1E2C44] pt-5 text-[13px] leading-relaxed break-words text-[#5B6B85]">
          SHIELD-X is an AI-assisted assessment tool: scanners detect findings and AI only
          explains them. This report does not guarantee that the application is completely
          secure and is not a replacement for a professional security audit.
        </footer>
      </Card>

      <div className="no-print mt-6 flex flex-col gap-2.5 min-[430px]:flex-row min-[430px]:flex-wrap">
        <LinkButton to={`/findings?scan=${scan.scan_project_id}`} variant="secondary" className="min-h-11 w-full min-[430px]:w-auto">Review findings</LinkButton>
        <LinkButton to="/reports" variant="ghost" className="min-h-11 w-full min-[430px]:w-auto"><History size={15} aria-hidden /> Report history</LinkButton>
      </div>
    </div>
  );
}

export function Reports() {
  const q = useAsync(getProjects);
  if (q.loading) return <PageSkeleton />;
  if (q.error) return <ErrorState message={q.error} onRetry={() => void q.reload()} />;
  const scans = (q.data ?? []).filter((s) =>
    s.scan_status === 'Completed' || s.scan_status === 'Partial' || (s.total_reports ?? 0) > 0);
  return (
    <div className="min-w-0">
      <PageHeading title="Reports" subtitle="Reports saved with scan results, including scanner outcomes when a scan is partial or failed." />
      <Card className="min-w-0 overflow-hidden">
        <CardHeader title="Report history" subtitle={`${scans.length} report${scans.length === 1 ? '' : 's'} available`} />
        {scans.length === 0 ? (
          <EmptyState icon={<FileBarChart2 size={26} aria-hidden />} title="No reports yet"
            body="Reports are returned when the backend saves scan results. Run a scan to create one."
            action={<LinkButton to="/new-scan">Start a scan</LinkButton>} />
        ) : (
          <ul className="divide-y divide-[#16223A]">
            {scans.map((s) => (
              <li key={s.scan_project_id}>
                <a href={`#/report/${s.scan_project_id}`} className="flex min-w-0 flex-col gap-2.5 px-4 py-4 transition hover:bg-white/[0.025] min-[480px]:flex-row min-[480px]:flex-wrap min-[480px]:items-center min-[480px]:justify-between min-[480px]:gap-3 sm:px-5">
                  <span className="min-w-0 flex-1">
                    <span className="block font-medium break-words">{s.project_name}</span>
                    <span className="block font-mono text-xs break-all text-[#94A3B8]">{s.repository_url}</span>
                    <span className="mt-1 block text-xs text-[#5B6B85]">{formatDate(s.completed_at ?? s.started_at)} · {s.total_findings} findings</span>
                  </span>
                  <StatusPill status={s.scan_status} />
                </a>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}

