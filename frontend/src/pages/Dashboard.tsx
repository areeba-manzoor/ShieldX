import { useMemo } from 'react';
import {
  ArrowRight, Bug, FolderGit2, History, Plus, ScanSearch, ShieldAlert, TriangleAlert,
} from 'lucide-react';
import { SEVERITIES, type Severity } from '../types';
import { getAllFindings, getProjects } from '../lib/api';
import { severityCounts } from '../lib/logic';
import { formatDate } from '../lib/router';
import { useAsync, ScanTable } from '../components/shared';
import { Reveal } from '../components/motion';
import {
  Card, CardHeader, EmptyState, ErrorState, LinkButton, PageHeading, PageSkeleton,
  SeverityBadge, StatusPill, severityDot,
} from '../components/ui';

function SeverityChart({ counts }: { counts: Record<Severity, number> }) {
  const total = SEVERITIES.reduce((n, s) => n + counts[s], 0);
  const max = Math.max(1, ...SEVERITIES.map((s) => counts[s]));
  return (
    <div>
      <div className="flex h-3.5 w-full min-w-0 overflow-hidden rounded-full bg-[#0D1423]" role="img"
        aria-label={`Severity distribution: ${SEVERITIES.map((s) => `${s} ${counts[s]}`).join(', ')}`}>
        {SEVERITIES.filter((s) => counts[s] > 0).map((s) => (
          <div key={s} className="sx-bar-grow min-w-0 transition-[width] duration-700 ease-out" style={{ width: `${(counts[s] / Math.max(1, total)) * 100}%`, background: severityDot[s] }} />
        ))}
      </div>
      <ul className="mt-5 space-y-3">
        {SEVERITIES.map((s) => (
          <li key={s} className="flex min-w-0 items-center gap-2.5 text-sm sm:gap-3">
            <span className="flex w-24 shrink-0 items-center gap-2 text-[#CBD5E1] sm:w-32">
              <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: severityDot[s] }} aria-hidden /> <span className="truncate">{s}</span>
            </span>
            <span className="h-2 min-w-0 flex-1 overflow-hidden rounded-full bg-[#0D1423]" aria-hidden>
              <span className="sx-bar-grow block h-full rounded-full transition-[width] duration-700 ease-out" style={{ width: `${(counts[s] / max) * 100}%`, background: severityDot[s] }} />
            </span>
            <span className="w-8 shrink-0 text-right font-semibold sm:w-10">{counts[s]}</span>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-xs text-[#5B6B85]">Counts come from stored scanner findings. No security score is invented.</p>
    </div>
  );
}

export function Dashboard({ userName }: { userName: string }) {
  const scansQ = useAsync(getProjects);
  const findingsQ = useAsync(getAllFindings);
  const scans = useMemo(() => scansQ.data ?? [], [scansQ.data]);
  const findings = useMemo(() => findingsQ.data ?? [], [findingsQ.data]);

  const stats = useMemo(() => {
    const projects = new Set(scans.map((s) => s.repository_url.toLowerCase())).size;
    return { projects, counts: severityCounts(findings) };
  }, [scans, findings]);

  const projectOverview = useMemo(() => {
    const byRepo = new Map<string, typeof scans>();
    for (const s of scans) {
      const key = s.repository_url.toLowerCase();
      byRepo.set(key, [...(byRepo.get(key) ?? []), s]);
    }
    return [...byRepo.values()].map((runs) => {
      const sorted = [...runs].sort((a, b) => +new Date(b.started_at) - +new Date(a.started_at));
      const latest = sorted[0];
      const latestCompleted = sorted.find((r) => r.scan_status === 'Completed');
      return {
        name: latest.project_name, repo: latest.repository_url, latest,
        findings: latestCompleted?.total_findings ?? 0, runs: runs.length,
      };
    });
  }, [scans]);

  if (scansQ.loading || findingsQ.loading) return <PageSkeleton />;
  const error = scansQ.error ?? findingsQ.error;
  if (error) return <ErrorState message={error} onRetry={() => { void scansQ.reload(); void findingsQ.reload(); }} />;

  const firstName = userName.split(/\s+/)[0] || 'there';
  const cards = [
    { label: 'Total Projects', value: stats.projects, icon: FolderGit2, meta: 'Unique repositories submitted', to: '/scans', color: 'text-[#22D3EE] bg-cyan-500/10' },
    { label: 'Total Scans', value: scans.length, icon: ScanSearch, meta: `${scans.filter((s) => s.scan_status === 'Completed').length} completed`, to: '/scans', color: 'text-[#60A5FA] bg-blue-500/10' },
    { label: 'Total Vulnerabilities', value: findings.length, icon: Bug, meta: `${findings.filter((x) => x.status === 'Open').length} open`, to: '/findings', color: 'text-amber-300 bg-amber-500/10' },
    { label: 'Critical Findings', value: stats.counts.Critical, icon: ShieldAlert, meta: 'Fix first — highest risk', to: '/findings', color: 'text-red-300 bg-red-500/10' },
    { label: 'High Findings', value: stats.counts.High, icon: TriangleAlert, meta: 'Review after criticals', to: '/findings', color: 'text-orange-300 bg-orange-500/10' },
  ];

  return (
    <div className="min-w-0">
      <PageHeading
        title={`Welcome back, ${firstName}`}
        subtitle="Security overview across your submitted repositories. Scanners detect; AI explains how to fix."
        action={<LinkButton to="/new-scan" className="min-h-11 w-full px-5 py-3 sm:w-auto"><Plus size={16} aria-hidden /> New Scan</LinkButton>}
      />

      {scans.length === 0 ? (
        <Card>
          <EmptyState icon={<ScanSearch size={26} aria-hidden />} title="No scans yet"
            body="Submit an authorized Git repository URL and VibeGuard will scan it for vulnerabilities, exposed secrets, and vulnerable dependencies."
            action={<LinkButton to="/new-scan"><Plus size={15} aria-hidden /> Start your first scan</LinkButton>} />
        </Card>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-5 [&>*]:min-w-0">
            {cards.map((c, i) => (
              <Reveal key={c.label} delay={i * 60} className={i === cards.length - 1 ? 'h-full col-span-2 xl:col-span-1' : 'h-full'}>
              <a href={`#${c.to}`} className="sx-card sx-card-hover block h-full min-w-0 p-4 transition-transform duration-300 min-[420px]:p-5 sm:hover:-translate-y-1"
                aria-label={`${c.label}: ${c.value}. ${c.meta}`}>
                <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${c.color}`}>
                  <c.icon size={19} aria-hidden />
                </div>
                <p className="mt-4 text-3xl font-extrabold tracking-tight">{c.value}</p>
                <p className="mt-1 text-sm font-medium break-words text-[#CBD5E1]">{c.label}</p>
                <p className="mt-0.5 text-xs break-words text-[#94A3B8]">{c.meta}</p>
              </a>
              </Reveal>
            ))}
          </div>

          <div className="mt-6 grid gap-4 sm:gap-6 xl:grid-cols-[0.9fr_1.1fr] [&>*]:min-w-0">
            <Reveal className="min-w-0"><Card className="h-full min-w-0 overflow-hidden">
              <CardHeader title="Severity Overview" subtitle="All stored findings by severity" />
              <div className="min-w-0 px-4 py-5 sm:px-5"><SeverityChart counts={stats.counts} /></div>
            </Card></Reveal>
            <Reveal delay={60} className="min-w-0"><Card className="h-full min-w-0 overflow-hidden">
              <CardHeader title="Recent Findings" subtitle="Latest scanner findings across projects"
                action={<a href="#/findings" className="flex items-center gap-1 text-sm font-medium text-[#22D3EE] hover:underline">
                  View all <ArrowRight size={14} aria-hidden /></a>} />
              {findings.length === 0 ? (
                <EmptyState icon={<Bug size={24} aria-hidden />} title="No findings recorded"
                  body="Completed scans with findings will appear here." />
              ) : (
                <ul className="divide-y divide-[#16223A]">
                  {[...findings]
                    .sort((a, b) => +new Date(b.detected_at ?? 0) - +new Date(a.detected_at ?? 0))
                    .slice(0, 6)
                    .map((x) => {
                      const scan = scans.find((s) => s.scan_project_id === x.scan_project_id);
                      return (
                        <li key={x.finding_id}>
                          <a href={`#/finding/${x.finding_id}`} className="flex min-w-0 flex-col gap-2 px-4 py-3.5 transition hover:bg-white/[0.025] min-[420px]:flex-row min-[420px]:items-center min-[420px]:justify-between min-[420px]:gap-3 sm:px-5">
                            <span className="min-w-0 flex-1">
                              <span className="block text-sm font-medium break-words">{x.title}</span>
                              <span className="block text-xs break-words text-[#94A3B8]">
                                {scan?.project_name ?? 'Unknown project'} · <span className="font-mono break-all">{x.file_path}:{x.line_number}</span>
                              </span>
                            </span>
                            <span className="flex shrink-0 flex-wrap items-center gap-2">
                              <StatusPill status={x.status} /><SeverityBadge severity={x.severity} />
                            </span>
                          </a>
                        </li>
                      );
                    })}
                </ul>
              )}
            </Card></Reveal>
          </div>

          <Reveal delay={60}><Card className="mt-6 min-w-0 overflow-hidden">
            <CardHeader title="Recent Scan Activity" subtitle="Most recent scan runs"
              action={<a href="#/scans" className="flex items-center gap-1 text-sm font-medium text-[#22D3EE] hover:underline">
                <History size={14} aria-hidden /> Full history</a>} />
            <ScanTable scans={scans.slice(0, 5)} />
          </Card></Reveal>

          <Reveal delay={60}><Card className="mt-6 min-w-0 overflow-hidden">
            <CardHeader title="Project Security Overview" subtitle="Latest status per repository" />
            <ul className="divide-y divide-[#16223A]">
              {projectOverview.map((p) => (
                <li key={p.repo} className="flex min-w-0 flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-5">
                  <div className="min-w-0 flex-1">
                    <p className="font-medium break-words">{p.name}</p>
                    <p className="font-mono text-xs break-all text-[#94A3B8]">{p.repo}</p>
                    <p className="mt-1 text-xs text-[#5B6B85]">
                      {p.runs} scan run{p.runs === 1 ? '' : 's'} · last scan {formatDate(p.latest.started_at)}
                    </p>
                  </div>
                  <div className="flex shrink-0 flex-wrap items-center gap-3 sm:gap-4">
                    <span className="text-right">
                      <span className="block text-lg font-bold">{p.findings}</span>
                      <span className="block text-[11px] text-[#94A3B8]">findings (latest completed)</span>
                    </span>
                    <StatusPill status={p.latest.scan_status} />
                  </div>
                </li>
              ))}
            </ul>
          </Card></Reveal>
        </>
      )}
    </div>
  );
}
