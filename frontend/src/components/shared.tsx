import { useCallback, useEffect, useRef, useState } from 'react';
import { FileBarChart2, History, RefreshCw } from 'lucide-react';
import type { ProjectScan } from '../types';
import { formatDate, navigate } from '../lib/router';
import { Button, StatusPill, TableWrap, Td, Th } from './ui';

/** Async data hook with loading/error/reload states. */
export function useAsync<T>(loader: () => Promise<{ data: T }>, deps: unknown[] = []) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const loaderRef = useRef(loader);
  loaderRef.current = loader;

  const seqRef = useRef(0);
  const reload = useCallback(async () => {
    const seq = ++seqRef.current;
    setLoading(true); setError(null);
    try {
      const result = await loaderRef.current();
      if (seq !== seqRef.current) return; // stale response / unmounted
      setData(result.data);
    } catch (err) {
      if (seq !== seqRef.current) return;
      setError(err instanceof Error ? err.message : 'Request failed.');
    } finally {
      if (seq === seqRef.current) setLoading(false);
    }
  }, []);
  useEffect(() => () => { seqRef.current += 1; }, []);

  useEffect(() => { void reload(); }, [reload, ...deps]); // eslint-disable-line react-hooks/exhaustive-deps
  return { data, error, loading, reload, setData };
}

export function ScanTable({ scans, onRescan, rescanUnavailable = false, showCounts }: {
  scans: ProjectScan[];
  onRescan?: (scan: ProjectScan) => void;
  rescanUnavailable?: boolean;
  showCounts?: Map<string, { critical: number; high: number }>;
}) {
  const actions = (s: ProjectScan, mobile = false) => (
    <div className={mobile ? 'flex flex-wrap gap-2' : 'flex justify-end gap-1.5'}>
      <Button variant="ghost" className={mobile ? 'min-h-11 flex-1 px-3 py-2 text-[13px]' : 'px-2.5 py-1.5 text-[13px]'}
        onClick={() => navigate(`/findings?scan=${s.scan_project_id}`)}>
        <History size={14} aria-hidden /> Findings
      </Button>
      {(s.scan_status === 'Completed' || s.scan_status === 'Partial') && (
        <Button variant="ghost" className={mobile ? 'min-h-11 flex-1 px-3 py-2 text-[13px]' : 'px-2.5 py-1.5 text-[13px]'}
          onClick={() => navigate(`/report/${s.scan_project_id}`)}>
          <FileBarChart2 size={14} aria-hidden /> Report
        </Button>
      )}
      {(onRescan || rescanUnavailable) && (s.scan_status === 'Completed' || s.scan_status === 'Partial' || s.scan_status === 'Failed') && (
        <Button variant="secondary" disabled={rescanUnavailable}
          title={rescanUnavailable ? 'The backend does not expose a re-scan endpoint.' : undefined}
          className={mobile ? 'min-h-11 flex-1 px-3 py-2 text-[13px]' : 'px-2.5 py-1.5 text-[13px]'}
          onClick={() => onRescan?.(s)}>
          <RefreshCw size={14} aria-hidden /> {rescanUnavailable ? 'Re-scan unavailable' : 'Re-scan'}
        </Button>
      )}
    </div>
  );
  return (
    <div className="min-w-0">
      {/* Mobile: stacked cards (320-430px) instead of a squeezed table */}
      <ul className="divide-y divide-[#16223A] sm:hidden">
        {scans.map((s) => (
          <li key={s.scan_project_id} className="min-w-0 px-4 py-4">
            <div className="flex min-w-0 items-start justify-between gap-3">
              <a href={`#/scan/${s.scan_project_id}/progress`}
                className="min-w-0 flex-1 font-medium break-words text-[#F1F5F9] transition hover:text-[#22D3EE]">
                {s.project_name}
              </a>
              <span className="shrink-0"><StatusPill status={s.scan_status} /></span>
            </div>
            <p className="mt-1.5 font-mono text-xs break-all text-[#94A3B8]">{s.repository_url}</p>
            {s.branch && <p className="mt-0.5 text-xs break-all text-[#5B6B85]">branch: {s.branch}</p>}
            <dl className="mt-3 grid grid-cols-3 gap-2 text-center [&>*]:min-w-0">
              <div className="rounded-lg bg-[#0D1423] px-1 py-2">
                <dt className="text-[10px] tracking-wide text-[#5B6B85] uppercase">Findings</dt>
                <dd className="mt-0.5 font-semibold">{s.scan_status === 'Completed' || s.scan_status === 'Partial' ? s.total_findings : '—'}</dd>
              </div>
              {showCounts ? (
                <>
                  <div className="rounded-lg bg-[#0D1423] px-1 py-2">
                    <dt className="text-[10px] tracking-wide text-[#5B6B85] uppercase">Critical</dt>
                    <dd className="mt-0.5 font-semibold text-red-300">{showCounts.get(s.scan_project_id)?.critical ?? 0}</dd>
                  </div>
                  <div className="rounded-lg bg-[#0D1423] px-1 py-2">
                    <dt className="text-[10px] tracking-wide text-[#5B6B85] uppercase">High</dt>
                    <dd className="mt-0.5 font-semibold text-orange-300">{showCounts.get(s.scan_project_id)?.high ?? 0}</dd>
                  </div>
                </>
              ) : (
                <div className="col-span-2 rounded-lg bg-[#0D1423] px-1 py-2">
                  <dt className="text-[10px] tracking-wide text-[#5B6B85] uppercase">Started</dt>
                  <dd className="mt-0.5 truncate text-[13px] font-medium text-[#CBD5E1]">{formatDate(s.started_at)}</dd>
                </div>
              )}
            </dl>
            {showCounts && <p className="mt-2 text-xs text-[#5B6B85]">Started {formatDate(s.started_at)}</p>}
            <p className="mt-1.5 font-mono text-[11px] break-all text-[#5B6B85]">{s.scan_project_id}</p>
            <div className="mt-3">{actions(s, true)}</div>
          </li>
        ))}
      </ul>

      {/* sm and up: full table */}
      <div className="hidden min-w-0 sm:block">
        <TableWrap label="Scans">
          <thead><tr>
            <Th>Project</Th><Th>Repository</Th><Th>Status</Th><Th>Findings</Th>
            {showCounts && <><Th>Critical</Th><Th>High</Th></>}
            <Th>Started</Th><Th className="text-right">Actions</Th>
          </tr></thead>
          <tbody>
            {scans.map((s) => (
              <tr key={s.scan_project_id} className="transition hover:bg-white/[0.025]">
                <Td>
                  <a href={`#/scan/${s.scan_project_id}/progress`} className="font-medium break-words text-[#F1F5F9] transition hover:text-[#22D3EE]">
                    {s.project_name}
                  </a>
                  <span className="mt-0.5 block font-mono text-[11px] break-all text-[#5B6B85]">{s.scan_project_id}</span>
                </Td>
                <Td className="max-w-56">
                  <span className="block truncate font-mono text-xs text-[#94A3B8]" title={s.repository_url}>{s.repository_url}</span>
                  {s.branch && <span className="block truncate text-xs text-[#5B6B85]">branch: {s.branch}</span>}
                </Td>
                <Td><StatusPill status={s.scan_status} /></Td>
                <Td className="font-semibold">{s.scan_status === 'Completed' || s.scan_status === 'Partial' ? s.total_findings : '—'}</Td>
                {showCounts && <>
                  <Td className="font-semibold text-red-300">{showCounts.get(s.scan_project_id)?.critical ?? 0}</Td>
                  <Td className="font-semibold text-orange-300">{showCounts.get(s.scan_project_id)?.high ?? 0}</Td>
                </>}
                <Td className="whitespace-nowrap text-[#94A3B8]">{formatDate(s.started_at)}</Td>
                <Td>{actions(s)}</Td>
              </tr>
            ))}
          </tbody>
        </TableWrap>
      </div>
    </div>
  );
}
