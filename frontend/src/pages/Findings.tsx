import { useEffect, useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, Bug, CheckCircle2, FilterX, X } from 'lucide-react';
import { FINDING_CATEGORIES, FINDING_STATUSES, SEVERITIES, type Finding } from '../types';
import {
  filterFindings, paginate, sortFindings, type FindingSortKey,
} from '../lib/logic';
import { DATA_MODE, getAllFindings, getProjects } from '../lib/api';
import { formatDateShort, navigate } from '../lib/router';
import { useAsync } from '../components/shared';
import {
  Button, Card, EmptyState, ErrorState, PageHeading, PageSkeleton, Pagination,
  SearchInput, Select, SeverityBadge, StatusPill, TableWrap, Td, Th,
} from '../components/ui';

type SortKey = FindingSortKey;
const PAGE_SIZE = 8;

export function Findings({ scanId }: { scanId: string | null }) {
  const findingsQ = useAsync(getAllFindings);
  const scansQ = useAsync(getProjects);
  const [search, setSearch] = useState('');
  const [severity, setSeverity] = useState('All');
  const [confidence, setConfidence] = useState('All');
  const [status, setStatus] = useState('All');
  const [category, setCategory] = useState('All');
  const [project, setProject] = useState('All');
  const [scanFilter, setScanFilter] = useState(scanId ?? 'All');
  const [sortKey, setSortKey] = useState<SortKey>('severity');
  const [sortDir, setSortDir] = useState<1 | -1>(1);
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<Set<string>>(new Set());

  useEffect(() => { setScanFilter(scanId ?? 'All'); setPage(1); }, [scanId]);
  const scans = useMemo(() => scansQ.data ?? [], [scansQ.data]);
  const scanById = useMemo(() => new Map(scans.map((s) => [s.scan_project_id, s])), [scans]);
  const projects = useMemo(() => [...new Set(scans.map((s) => s.project_name))], [scans]);

  const filtered = useMemo(() => {
    const projectNameByScanId = new Map(scans.map((x) => [x.scan_project_id, x.project_name]));
    const rows = filterFindings(findingsQ.data ?? [], {
      search, severity, status, project, scanId: scanFilter,
    }, projectNameByScanId);
    return sortFindings(rows, sortKey, sortDir);
  }, [findingsQ.data, scans, search, severity, confidence, status, category, project, scanFilter, sortKey, sortDir]);

  const { rows: pageRows, page: safePage, pages } = paginate(filtered, page, PAGE_SIZE);
  const resetPage = () => setPage(1);
  const clearFilters = () => {
    setSearch(''); setSeverity('All'); setConfidence('All'); setStatus('All');
    setCategory('All'); setProject('All'); setScanFilter('All'); resetPage();
  };
  const toggleSort = (key: SortKey) => {
    if (key === sortKey) setSortDir((d) => (d === 1 ? -1 : 1));
    else { setSortKey(key); setSortDir(1); }
  };
  const sortBtn = (key: SortKey, label: string) => (
    <button type="button" onClick={() => toggleSort(key)}
      aria-label={`Sort by ${label}`} className="inline-flex items-center gap-1 uppercase hover:text-white">
      {label}
      {sortKey === key && (sortDir === 1 ? <ArrowUp size={12} aria-hidden /> : <ArrowDown size={12} aria-hidden />)}
    </button>
  );
  const toggleRow = (x: Finding) => setSelected((prev) => {
    const next = new Set(prev);
    if (next.has(x.finding_id)) next.delete(x.finding_id); else next.add(x.finding_id);
    return next;
  });
  const allPageSelected = pageRows.length > 0 && pageRows.every((x) => selected.has(x.finding_id));

  if (findingsQ.loading || scansQ.loading) return <PageSkeleton />;
  const error = findingsQ.error ?? scansQ.error;
  if (error) return <ErrorState message={error} onRetry={() => { void findingsQ.reload(); void scansQ.reload(); }} />;

  const contextScan = scanFilter !== 'All' ? scanById.get(scanFilter) : undefined;

  return (
    <div className="min-w-0">
      <PageHeading title="Findings"
        subtitle={contextScan
          ? `Findings for ${contextScan.project_name} · ${filtered.length} shown. Scanner findings and any available AI guidance.`
          : `All scanner findings across your projects · ${filtered.length} shown.`} />

      <Card className="mb-6 min-w-0 p-4 sm:p-5">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 xl:grid-cols-7 [&>*]:min-w-0">
          <div className="col-span-2 min-w-0">
            <SearchInput label="Search findings" value={search} placeholder="Search title, rule, file…"
              onChange={(v) => { setSearch(v); resetPage(); }} />
          </div>
          <Select aria-label="Filter by severity" className="min-h-11 w-full min-w-0" value={severity} onChange={(e) => { setSeverity(e.target.value); resetPage(); }}>
            <option value="All">All severities</option>{SEVERITIES.map((s) => <option key={s}>{s}</option>)}
          </Select>
          <Select aria-label="Filter by confidence" className="min-h-11 w-full min-w-0" value={DATA_MODE === 'sample' ? confidence : 'All'} disabled={DATA_MODE === 'api'} onChange={(e) => { setConfidence(e.target.value); resetPage(); }}>
            <option value="All">{DATA_MODE === 'api' ? 'Confidence unavailable' : 'All confidence'}</option><option>High</option><option>Medium</option><option>Low</option>
          </Select>
          <Select aria-label="Filter by status" className="min-h-11 w-full min-w-0" value={status} onChange={(e) => { setStatus(e.target.value); resetPage(); }}>
            <option value="All">All statuses</option>
            {(DATA_MODE === 'api' ? ['Open', 'Fixed', 'Accepted'] : FINDING_STATUSES).map((s) => <option key={s}>{s}</option>)}
          </Select>
          <Select aria-label="Filter by category" className="min-h-11 w-full min-w-0" value={DATA_MODE === 'sample' ? category : 'All'} disabled={DATA_MODE === 'api'} onChange={(e) => { setCategory(e.target.value); resetPage(); }}>
            <option value="All">{DATA_MODE === 'api' ? 'Category unavailable' : 'All categories'}</option>{FINDING_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </Select>
          <Select aria-label="Filter by project" className="min-h-11 w-full min-w-0" value={project} onChange={(e) => { setProject(e.target.value); resetPage(); }}>
            <option value="All">All projects</option>{projects.map((p) => <option key={p}>{p}</option>)}
          </Select>
        </div>
        <div className="mt-3 flex min-w-0 flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
          <Select aria-label="Filter by scan" value={scanFilter} className="min-h-11 w-full min-w-0 sm:w-80"
            onChange={(e) => { setScanFilter(e.target.value); resetPage(); }}>
            <option value="All">All scans</option>
            {scans.map((s) => (
              <option key={s.scan_project_id} value={s.scan_project_id}>
                {s.project_name} — {formatDateShort(s.started_at)} ({s.scan_status})
              </option>
            ))}
          </Select>
          <Button variant="ghost" className="min-h-11 w-full sm:w-auto" onClick={clearFilters}><FilterX size={15} aria-hidden /> Clear filters</Button>
          {selected.size > 0 && (
            <span className="flex flex-wrap items-center gap-2.5 text-sm text-[#CBD5E1] sm:ml-auto">
              <CheckCircle2 size={15} className="text-[#22D3EE]" aria-hidden />
              {selected.size} selected
              <Button variant="secondary" className="px-3 py-1.5 text-[13px]" onClick={() => setSelected(new Set())}>
                <X size={13} aria-hidden /> Clear selection
              </Button>
            </span>
          )}
        </div>
        <p className="mt-3 text-xs text-[#5B6B85]">
          Use row selection to track findings while you review them.
        </p>
      </Card>

      <Card className="min-w-0 overflow-hidden">
        {filtered.length === 0 ? (
          <EmptyState icon={<Bug size={26} aria-hidden />} title="No findings match"
            body="No scanner findings match the current search and filters. Clear filters or run a new scan."
            action={<Button variant="secondary" onClick={clearFilters}>Clear filters</Button>} />
        ) : (
          <>
            {/* Mobile: stacked finding cards; tap title/View to open detail */}
            <ul className="divide-y divide-[#16223A] sm:hidden">
              {pageRows.map((x) => (
                <li key={x.finding_id} className={`min-w-0 px-4 py-4 transition ${selected.has(x.finding_id) ? 'bg-blue-500/[0.06]' : ''}`}>
                  <div className="flex min-w-0 items-center gap-2.5">
                    <label className="flex min-h-11 min-w-11 shrink-0 cursor-pointer items-center justify-center" aria-label={`Select finding ${x.title}`}>
                      <input type="checkbox" checked={selected.has(x.finding_id)}
                        className="h-5 w-5 accent-[#3B82F6]" onChange={() => toggleRow(x)} />
                    </label>
                    <SeverityBadge severity={x.severity} />
                    <span className="ml-auto shrink-0"><StatusPill status={x.status} /></span>
                  </div>
                  <a href={`#/finding/${x.finding_id}`}
                    className="mt-1 block text-[15px] font-semibold break-words text-[#F1F5F9] transition hover:text-[#22D3EE]">
                    {x.title}
                  </a>
                  <p className="mt-1.5 font-mono text-xs break-all text-[#94A3B8]">
                    {x.file_path || 'Location not recorded'}{x.line_number != null ? `:${x.line_number}` : ''}
                  </p>
                  <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-xs [&>*]:min-w-0">
                    <div><dt className="text-[#5B6B85]">Project</dt>
                      <dd className="mt-0.5 font-medium break-words text-[#CBD5E1]">{scanById.get(x.scan_project_id)?.project_name ?? '—'}</dd></div>
                    <div><dt className="text-[#5B6B85]">Category</dt>
                      <dd className="mt-0.5 font-medium break-words text-[#CBD5E1]">{x.category ?? 'Not provided'}</dd></div>
                    <div><dt className="text-[#5B6B85]">Rule</dt>
                      <dd className="mt-0.5 font-mono break-all text-[#CBD5E1]">{x.rule_id || 'Not provided'}</dd></div>
                    <div><dt className="text-[#5B6B85]">Confidence · Detected</dt>
                      <dd className="mt-0.5 font-medium break-words text-[#CBD5E1]">{x.confidence ?? 'Not provided'} · {formatDateShort(x.detected_at)}</dd></div>
                  </dl>
                  <a href={`#/finding/${x.finding_id}`}
                    className="mt-2 inline-flex min-h-11 items-center text-sm font-semibold text-[#22D3EE] transition hover:underline">
                    View finding
                  </a>
                </li>
              ))}
            </ul>
            <div className="hidden min-w-0 sm:block">
            <TableWrap label="Findings">
              <thead><tr>
                <Th>
                  <input type="checkbox" aria-label="Select all findings on this page" checked={allPageSelected}
                    className="h-4 w-4 accent-[#3B82F6]"
                    onChange={(e) => setSelected((prev) => {
                      const next = new Set(prev);
                      pageRows.forEach((x) => e.target.checked ? next.add(x.finding_id) : next.delete(x.finding_id));
                      return next;
                    })} />
                </Th>
                <Th>{sortBtn('severity', 'Severity')}</Th>
                <Th>{sortBtn('title', 'Finding')}</Th>
                <Th>Rule ID</Th><Th>Confidence</Th><Th>Project</Th><Th>Location</Th>
                <Th>{sortBtn('status', 'Status')}</Th>
                <Th>{sortBtn('detected_at', 'Detected')}</Th>
              </tr></thead>
              <tbody>
                {pageRows.map((x) => (
                  <tr key={x.finding_id}
                    className={`cursor-pointer transition hover:bg-white/[0.025] ${selected.has(x.finding_id) ? 'bg-blue-500/[0.06]' : ''}`}
                    onClick={() => navigate(`/finding/${x.finding_id}`)}>
                    <Td>
                      <input type="checkbox" aria-label={`Select finding ${x.title}`}
                        checked={selected.has(x.finding_id)} className="h-4 w-4 accent-[#3B82F6]"
                        onClick={(e) => e.stopPropagation()} onChange={() => toggleRow(x)} />
                    </Td>
                    <Td><SeverityBadge severity={x.severity} /></Td>
                    <Td className="max-w-72">
                      <a href={`#/finding/${x.finding_id}`} onClick={(e) => e.stopPropagation()} className="block font-medium break-words text-[#F1F5F9] transition hover:text-[#22D3EE] hover:underline">{x.title}</a>
                      <span className="mt-0.5 flex items-center gap-2 text-xs text-[#94A3B8]">
                        {x.category ?? 'Category not provided'}
                      </span>
                    </Td>
                    <Td className="max-w-40 font-mono text-xs break-all text-[#94A3B8]">{x.rule_id || '—'}</Td>
                    <Td>{x.confidence ?? (DATA_MODE === 'api' ? 'Unavailable' : '—')}</Td>
                    <Td className="max-w-44"><span className="block truncate">{scanById.get(x.scan_project_id)?.project_name ?? '—'}</span></Td>
                    <Td className="max-w-64 font-mono text-xs break-all text-[#94A3B8]">
                      {x.file_path || '—'}{x.line_number != null ? `:${x.line_number}` : ''}
                    </Td>
                    <Td><StatusPill status={x.status} /></Td>
                    <Td className="whitespace-nowrap text-[#94A3B8]">{formatDateShort(x.detected_at)}</Td>
                  </tr>
                ))}
              </tbody>
            </TableWrap>
            </div>
            <div className="min-w-0 px-4">
              <Pagination page={safePage} pages={pages} total={filtered.length} onPage={setPage} />
            </div>
          </>
        )}
      </Card>

    </div>
  );
}
