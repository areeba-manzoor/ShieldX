import { useMemo, useState } from 'react';
import { GitCompareArrows, History as HistoryIcon, Plus, } from 'lucide-react';
import { SCAN_STAGES, type ProjectScan } from '../types';
import { getAllFindings, getProjects, rescan } from '../lib/api';
import { navigate } from '../lib/router';
import { useAsync, ScanTable } from '../components/shared';
import {
  Button, Card, CardHeader, ConfirmDialog, EmptyState, ErrorState, LinkButton, PageHeading,
  PageSkeleton, Pagination, Select, useToast,
} from '../components/ui';

const PAGE_SIZE = 8;

export function History() {
  const toast = useToast();
  const scansQ = useAsync(getProjects);
  const findingsQ = useAsync(getAllFindings);
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState('All');
  const [rescanTarget, setRescanTarget] = useState<ProjectScan | null>(null);
  const [busy, setBusy] = useState(false);
  const [compareA, setCompareA] = useState('');
  const [compareB, setCompareB] = useState('');

  const scans = useMemo(() => scansQ.data ?? [], [scansQ.data]);
  const counts = useMemo(() => {
    const map = new Map<string, { critical: number; high: number }>();
    for (const x of findingsQ.data ?? []) {
      const cur = map.get(x.scan_project_id) ?? { critical: 0, high: 0 };
      if (x.severity === 'Critical') cur.critical += 1;
      if (x.severity === 'High') cur.high += 1;
      map.set(x.scan_project_id, cur);
    }
    return map;
  }, [findingsQ.data]);

  const filtered = statusFilter === 'All' ? scans : scans.filter((s) => s.scan_status === statusFilter);
  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, pages);
  const completed = scans.filter((s) => s.scan_status === 'Completed');

  if (scansQ.loading || findingsQ.loading) return <PageSkeleton />;
  const error = scansQ.error ?? findingsQ.error;
  if (error) return <ErrorState message={error} onRetry={() => { void scansQ.reload(); void findingsQ.reload(); }} />;

  const doRescan = async () => {
    if (!rescanTarget) return;
    setBusy(true);
    try {
      const result = await rescan(rescanTarget.scan_project_id);
      toast('success', 'Re-scan submitted as a new run.');
      setRescanTarget(null);
      navigate(`/scan/${result.data.scan_project_id}/progress`);
    } catch (err) {
      toast('error', err instanceof Error ? err.message : 'Could not start a re-scan.');
    } finally { setBusy(false); }
  };

  return (
    <div className="min-w-0">
      <PageHeading title="My Scans"
        subtitle="Every scan run is preserved as its own record, so history and comparisons stay honest."
        action={<LinkButton to="/new-scan" className="min-h-11 w-full sm:w-auto"><Plus size={15} aria-hidden /> New Scan</LinkButton>} />

      <Card className="mb-6 min-w-0 overflow-hidden">
        <CardHeader title="Compare scans"
          subtitle="Compare two completed scans of a project: new, resolved, persistent, and severity-changed findings."
          action={<GitCompareArrows size={19} className="text-[#22D3EE]" aria-hidden />} />
        <div className="grid grid-cols-1 items-end gap-3 p-4 sm:p-5 md:grid-cols-[1fr_1fr_auto] [&>*]:min-w-0">
          <label className="block min-w-0">
            <span className="mb-1.5 block text-[13px] font-medium text-[#CBD5E1]">Earlier scan</span>
            <Select aria-label="Earlier scan" value={compareA} className="min-h-11 w-full min-w-0" onChange={(e) => setCompareA(e.target.value)}>
              <option value="">Select completed scan…</option>
              {completed.map((s) => (
                <option key={s.scan_project_id} value={s.scan_project_id} disabled={s.scan_project_id === compareB}>
                  {s.project_name} — {new Date(s.started_at).toLocaleDateString()}
                </option>
              ))}
            </Select>
          </label>
          <label className="block min-w-0">
            <span className="mb-1.5 block text-[13px] font-medium text-[#CBD5E1]">Later scan</span>
            <Select aria-label="Later scan" value={compareB} className="min-h-11 w-full min-w-0" onChange={(e) => setCompareB(e.target.value)}>
              <option value="">Select completed scan…</option>
              {completed.map((s) => (
                <option key={s.scan_project_id} value={s.scan_project_id} disabled={s.scan_project_id === compareA}>
                  {s.project_name} — {new Date(s.started_at).toLocaleDateString()}
                </option>
              ))}
            </Select>
          </label>
          <Button className="min-h-11 w-full md:w-auto" disabled={!compareA || !compareB || compareA === compareB}
            onClick={() => navigate(`/compare?a=${compareA}&b=${compareB}`)}>
            <GitCompareArrows size={15} aria-hidden /> Compare
          </Button>
        </div>
        {compareA && compareA === compareB && (
          <p className="px-4 pb-4 text-[13px] break-words text-amber-300 sm:px-5">Choose two different scans to compare.</p>
        )}
        <p className="px-4 pb-5 text-xs leading-relaxed break-words text-[#5B6B85] sm:px-5">
          Only completed scans can be compared. A finding is never called resolved based on a failed or incomplete scan.
        </p>
      </Card>

      <Card className="min-w-0 overflow-hidden">
        <CardHeader title="Scan history" subtitle={`${filtered.length} scan run${filtered.length === 1 ? '' : 's'}`}
          action={
            <Select aria-label="Filter by scan status" value={statusFilter} className="min-h-11 w-full min-w-0 sm:w-48"
              onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}>
              <option>All</option>
              {[...SCAN_STAGES, 'Failed' as const].map((st) => <option key={st}>{st}</option>)}
            </Select>
          } />
        {filtered.length === 0 ? (
          <EmptyState icon={<HistoryIcon size={26} aria-hidden />} title="No scan runs here"
            body="No scans match this filter yet. Submit an authorized repository to create the first run."
            action={<LinkButton to="/new-scan" className="min-h-11 w-full sm:w-auto"><Plus size={15} aria-hidden /> New Scan</LinkButton>} />
        ) : (
          <>
            <ScanTable scans={filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE)}
              showCounts={counts} onRescan={setRescanTarget} />
            <div className="min-w-0 px-4">
              <Pagination page={safePage} pages={pages} total={filtered.length} onPage={setPage} />
            </div>
          </>
        )}
      </Card>

      <ConfirmDialog open={!!rescanTarget} busy={busy} confirmLabel="Start re-scan"
        title="Re-scan repository" onClose={() => setRescanTarget(null)} onConfirm={() => void doRescan()}
        body={rescanTarget && (
          <div className="space-y-3">
            <p>A new scan run will be created for <strong className="text-[#F1F5F9]">{rescanTarget.project_name}</strong>.
            The previous run and its findings stay in history for comparison.</p>
            <p className="font-mono text-[13px] break-all text-[#94A3B8]">{rescanTarget.repository_url}</p>
          </div>
        )} />
    </div>
  );
}
