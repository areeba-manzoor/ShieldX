import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import {
  Bell, Bug, FileBarChart2, History, LayoutDashboard, LogOut, Menu, Plus, ScanSearch,
  Search, Settings as SettingsIcon, X,
} from 'lucide-react';
import type { AuthSession, Finding, ProjectScan } from '../types';
import { DATA_MODE, getAllFindings, getProjects } from '../lib/api';
import { navigate } from '../lib/router';
import { Breadcrumbs, Dropdown, MenuItem, SeverityBadge, StatusPill } from './ui';
import { BrandLogo } from './BrandLogo';

const NAV = [
  { label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard },
  { label: 'My Scans', to: '/scans', icon: History },
  { label: 'New Scan', to: '/new-scan', icon: Plus, prominent: true },
  { label: 'Findings', to: '/findings', icon: Bug },
  { label: 'Reports', to: '/reports', icon: FileBarChart2 },
  { label: 'Settings', to: '/settings', icon: SettingsIcon },
];

function crumbsFor(path: string): { label: string; to?: string }[] {
  const seg = path.split('/').filter(Boolean);
  const names: Record<string, string> = {
    dashboard: 'Dashboard', scans: 'My Scans', 'new-scan': 'New Scan', findings: 'Findings',
    finding: 'Finding Details', reports: 'Reports', report: 'Security Report',
    settings: 'Settings', scan: 'Scan', compare: 'Compare Scans',
  };
  const items: { label: string; to?: string }[] = [{ label: 'SHIELD-X', to: '/dashboard' }];
  if (seg[0] === 'scan') {
    items.push({ label: 'My Scans', to: '/scans' }, { label: 'Scan Progress' });
  } else if (seg[0] === 'finding') {
    items.push({ label: 'Findings', to: '/findings' }, { label: 'Finding Details' });
  } else if (seg[0] === 'report') {
    items.push({ label: 'Reports', to: '/reports' }, { label: 'Security Report' });
  } else if (seg[0] === 'compare') {
    items.push({ label: 'My Scans', to: '/scans' }, { label: 'Compare Scans' });
  } else if (seg[0]) {
    items.push({ label: names[seg[0]] ?? seg[0] });
  }
  return items;
}

function GlobalSearch() {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [scans, setScans] = useState<ProjectScan[]>([]);
  const [findings, setFindings] = useState<Finding[]>([]);
  const [loaded, setLoaded] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const load = async () => {
    if (loaded) return;
    setLoaded(true);
    try {
      const [s, f] = await Promise.all([getProjects(), getAllFindings()]);
      setScans(s.data); setFindings(f.data);
    } catch { /* search simply shows no results */ }
  };
  useEffect(() => {
    const onDoc = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, []);

  const q = query.trim().toLowerCase();
  const scanHits = useMemo(() => (q ? scans.filter((s) =>
    s.project_name.toLowerCase().includes(q) || s.repository_url.toLowerCase().includes(q)).slice(0, 4) : []), [q, scans]);
  const findingHits = useMemo(() => (q ? findings.filter((x) =>
    x.title.toLowerCase().includes(q) || x.rule_id.toLowerCase().includes(q) ||
    x.file_path.toLowerCase().includes(q)).slice(0, 5) : []), [q, findings]);

  const go = (to: string) => { setOpen(false); setQuery(''); navigate(to); };
  return (
    <div ref={ref} className="relative w-full max-w-md min-w-0 flex-1">
      <Search size={16} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[#94A3B8]" aria-hidden />
      <input type="search" aria-label="Search scans and findings" value={query}
        placeholder="Search scans, findings, files…"
        onFocus={() => { setOpen(true); void load(); }}
        onChange={(e) => { setQuery(e.target.value); setOpen(true); }}
        onKeyDown={(e) => {
          if (e.key === 'Escape') setOpen(false);
          if (e.key === 'Enter') {
            if (scanHits[0]) go(`/scan/${scanHits[0].scan_project_id}/progress`);
            else if (findingHits[0]) go(`/finding/${findingHits[0].finding_id}`);
          }
        }}
        className="min-h-11 w-full min-w-0 rounded-[10px] border border-[#2B3D5C] bg-[#0D1423] py-2.5 pr-3 pl-9 text-[16px] text-[#F1F5F9] placeholder:text-[#5B6B85] transition duration-150 focus:border-[#3B82F6] focus:outline-none sm:text-sm" />
      {open && q && (
        <div className="sx-fade-in fixed inset-x-4 top-[4.75rem] z-50 max-h-[70dvh] overflow-y-auto overscroll-contain rounded-xl border border-[#2B3D5C] bg-[#111B2D] shadow-2xl sm:absolute sm:inset-x-0 sm:top-full sm:mt-2 sm:max-h-[70vh]" role="listbox" aria-label="Search results">
          {scanHits.length === 0 && findingHits.length === 0 && (
            <p className="px-4 py-3 text-sm break-words text-[#94A3B8]">No scans or findings match “{query}”.</p>
          )}
          {scanHits.map((s) => (
            <button key={s.scan_project_id} type="button" onClick={() => go(`/scan/${s.scan_project_id}/progress`)}
              className="flex min-h-11 w-full min-w-0 items-center justify-between gap-3 px-4 py-2.5 text-left text-sm transition duration-150 hover:bg-white/5">
              <span className="min-w-0"><span className="block truncate font-medium">{s.project_name}</span>
              <span className="block truncate text-xs text-[#94A3B8]">{s.repository_url}</span></span>
              <StatusPill status={s.scan_status} />
            </button>
          ))}
          {findingHits.map((x) => (
            <button key={x.finding_id} type="button" onClick={() => go(`/finding/${x.finding_id}`)}
              className="flex min-h-11 w-full min-w-0 items-center justify-between gap-3 px-4 py-2.5 text-left text-sm transition duration-150 hover:bg-white/5">
              <span className="min-w-0"><span className="block truncate font-medium">{x.title}</span>
              <span className="block truncate font-mono text-xs text-[#94A3B8]">{x.file_path}:{x.line_number}</span></span>
              <SeverityBadge severity={x.severity} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function Notifications() {
  const [items, setItems] = useState<{ id: string; text: string; to: string; read: boolean }[]>([]);
  useEffect(() => {
    let cancelled = false;
    const load = async () => {
    try {
      const [s, f] = await Promise.all([getProjects(), getAllFindings()]);
      const notes: typeof items = [];
      const failed = s.data.find((x) => x.scan_status === 'Failed');
      if (failed) notes.push({ id: 'failed', text: `Scan failed: ${failed.project_name}`, to: `/scan/${failed.scan_project_id}/progress`, read: false });
      const crit = f.data.filter((x) => x.severity === 'Critical' && x.status === 'Open').length;
      if (crit) notes.push({ id: 'crit', text: `${crit} open critical finding${crit > 1 ? 's' : ''} need attention`, to: '/findings', read: false });
      const done = s.data.find((x) => x.scan_status === 'Completed');
      if (done) notes.push({ id: 'done', text: `Latest completed scan: ${done.project_name} (${done.total_findings} findings)`, to: `/report/${done.scan_project_id}`, read: false });
      if (!cancelled) setItems(notes);
    } catch { if (!cancelled) setItems([]); }
    };
    void load();
    return () => { cancelled = true; };
  }, []);
  const unread = items.filter((i) => !i.read).length;
  return (
    <Dropdown label="Notifications" trigger={
      <span className="relative flex h-11 w-11 items-center justify-center rounded-[10px] border border-[#2B3D5C] bg-[#0D1423] text-[#94A3B8] transition duration-150 hover:text-white">
        <Bell size={17} aria-hidden />
        {unread > 0 && <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#3B82F6] px-1 text-[10px] font-bold text-white">{unread}</span>}
      </span>
    }>
      {(close) => (
        <div className="w-[min(20rem,calc(100vw-2rem))] min-w-0">
          <p className="border-b border-[#1E2C44] px-4 py-3 text-sm font-semibold">
            Notifications
          </p>
          {items.length === 0 && <p className="px-4 py-3 text-sm text-[#94A3B8]">No notifications yet.</p>}
          {items.map((n) => (
            <button key={n.id} type="button"
              onClick={() => { setItems((x) => x.map((y) => y.id === n.id ? { ...y, read: true } : y)); close(); navigate(n.to); }}
              className="block min-h-11 w-full min-w-0 px-4 py-3 text-left text-sm break-words text-[#E2E8F0] transition duration-150 hover:bg-white/5">
              <span className={n.read ? 'text-[#94A3B8]' : ''}>{n.text}</span>
            </button>
          ))}
        </div>
      )}
    </Dropdown>
  );
}

export function Layout({ session, currentPath, onLogout, children }: {
  session: AuthSession; currentPath: string;
  onLogout: () => void; children: ReactNode;
}) {
  const [drawer, setDrawer] = useState(false);
  const menuBtnRef = useRef<HTMLButtonElement>(null);
  const drawerCloseRef = useRef<HTMLButtonElement>(null);
  const closeDrawer = (returnFocus = true) => {
    setDrawer(false);
    if (returnFocus) menuBtnRef.current?.focus();
  };
  useEffect(() => { setDrawer(false); }, [currentPath]);
  useEffect(() => {
    if (!drawer) return;
    drawerCloseRef.current?.focus();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { setDrawer(false); menuBtnRef.current?.focus(); }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [drawer]);
  const fullName = session.user.full_name ?? 'SHIELD-X User';
  const initials = fullName.split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase()).join('') || 'SX';

  const navList = (onNavigate?: () => void) => (
    <nav aria-label="Primary" className="flex flex-col gap-1 px-3">
      {NAV.map((item) => {
        const active = currentPath === item.to ||
          (item.to === '/scans' && (currentPath.startsWith('/scan/') || currentPath.startsWith('/compare'))) ||
          (item.to === '/findings' && currentPath.startsWith('/finding/')) ||
          (item.to === '/reports' && currentPath.startsWith('/report/'));
        const Icon = item.icon;
        if (item.prominent) {
          return (
            <a key={item.to} href={`#${item.to}`} onClick={onNavigate} aria-current={active ? 'page' : undefined}
              className="my-2 flex min-h-11 items-center gap-3 rounded-[10px] bg-[#3B82F6] px-3.5 py-2.5 text-sm font-semibold text-white transition duration-150 hover:bg-[#2563EB]">
              <Icon size={17} aria-hidden className="shrink-0" /> <span className="min-w-0 truncate">{item.label}</span>
            </a>
          );
        }
        return (
          <a key={item.to} href={`#${item.to}`} onClick={onNavigate} aria-current={active ? 'page' : undefined}
            className={`flex min-h-11 items-center gap-3 rounded-[10px] border-l-2 px-3.5 py-2.5 text-sm font-medium transition duration-150 ${active
              ? 'border-[#22D3EE] bg-[#17243A] text-white'
              : 'border-transparent text-[#94A3B8] hover:bg-white/5 hover:text-white'}`}>
            <Icon size={17} aria-hidden className={`shrink-0 ${active ? 'text-[#22D3EE]' : ''}`} /> <span className="min-w-0 truncate">{item.label}</span>
          </a>
        );
      })}
    </nav>
  );

  const sidebarInner = (onNavigate?: () => void) => (
    <div className="flex h-full flex-col">
      <div className="px-5 pt-5 pr-16 pb-4 lg:pr-5"><a href="#/dashboard" onClick={onNavigate} aria-label="SHIELD-X dashboard" className="inline-flex min-h-11 items-center"><BrandLogo /></a></div>
      {navList(onNavigate)}
      <nav aria-label="Public site" className="mt-6 flex flex-col gap-1 border-t border-[#1E2C44] px-3 pt-4">
        {[
          { label: 'SHIELD-X Home', to: '/' },
          { label: 'About SHIELD-X', to: '/about' },
          { label: 'Our Team', to: '/team' },
        ].map((l) => (
          <a key={l.to} href={`#${l.to}`} onClick={onNavigate}
            className="flex min-h-11 items-center rounded-[10px] px-3.5 py-2.5 text-sm font-medium text-[#94A3B8] transition duration-150 hover:bg-white/5 hover:text-white">
            {l.label}
          </a>
        ))}
      </nav>
      <div className="mt-auto px-5 py-5">
        <div className="rounded-xl border border-[#1E2C44] bg-[#0D1423] p-3.5">
          <p className="flex items-center gap-2 text-[13px] font-semibold text-[#E2E8F0]">
            <ScanSearch size={15} className="text-[#22D3EE]" aria-hidden /> ShieldX
          </p>
          <p className="mt-1 text-xs leading-relaxed text-[#94A3B8]">
            Scanner findings and any returned AI guidance. Results are not a guarantee of security.
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen w-full max-w-full min-w-0 bg-[#080D18] text-[#F1F5F9]">
      {/* Desktop sidebar */}
      <aside className="no-print fixed inset-y-0 left-0 z-40 hidden w-64 overflow-y-auto border-r border-[#1E2C44] bg-[#0D1423]/95 lg:block">
        {sidebarInner()}
      </aside>
      {/* Mobile drawer — portaled to <body> so no ancestor's backdrop-filter/
          transform can become its containing block and clip it (the bug that
          hid the public drawer inside the blurred header). */}
      {drawer && createPortal(
        <div className="no-print fixed inset-0 z-[70] lg:hidden">
          <div className="sx-fade-in absolute inset-0 bg-black/65" onClick={() => closeDrawer()} aria-hidden />
          <aside id="sx-app-mobile-nav" role="dialog" aria-modal="true" aria-label="Mobile navigation"
            className="sx-drawer-in absolute inset-y-0 left-0 w-[min(18rem,86vw)] max-w-full overflow-y-auto overscroll-contain border-r border-[#2B3D5C] bg-[#0D1423] shadow-2xl">
            <button ref={drawerCloseRef} type="button" aria-label="Close navigation" onClick={() => closeDrawer()}
              className="absolute top-3 right-3 z-10 flex h-11 w-11 items-center justify-center rounded-lg text-[#94A3B8] transition duration-150 hover:bg-white/5 hover:text-white"><X size={18} aria-hidden /></button>
            {sidebarInner(() => setDrawer(false))}
          </aside>
        </div>,
        document.body,
      )}

      <div className="w-full min-w-0 lg:pl-64">
        <header className="no-print sticky top-0 z-30 border-b border-[#1E2C44] bg-[#080D18]/88 backdrop-blur-md">
          <div className="mx-auto flex w-full max-w-[1400px] min-w-0 items-center gap-2 px-4 py-3 sm:gap-3 sm:px-6">
            <button ref={menuBtnRef} type="button" aria-label={drawer ? 'Close navigation' : 'Open navigation'}
              aria-expanded={drawer} aria-controls="sx-app-mobile-nav"
              onClick={() => setDrawer((v) => !v)}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[10px] border border-[#2B3D5C] bg-[#0D1423] text-[#94A3B8] transition duration-150 hover:text-white lg:hidden">
              <Menu size={17} aria-hidden />
            </button>
            <div className="hidden shrink-0 min-[420px]:block lg:hidden"><BrandLogo compact size={36} /></div>
            <div className="flex min-w-0 flex-1 justify-center"><GlobalSearch /></div>
            <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
              <Notifications />
              <Dropdown label="Account menu" trigger={
                <span className="flex h-11 items-center gap-2.5 rounded-[10px] border border-[#2B3D5C] bg-[#0D1423] py-1.5 pr-1.5 pl-1.5 transition duration-150 hover:border-[#3B82F6]/60 md:pr-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#3B82F6] text-xs font-bold text-white" aria-hidden>{initials}</span>
                  <span className="hidden max-w-36 truncate text-left text-sm font-medium md:block">{fullName}</span>
                </span>
              }>
                {(close) => (
                  <div className="w-[min(16rem,calc(100vw-2rem))] min-w-0">
                    <div className="border-b border-[#1E2C44] px-4 py-3">
                      <p className="truncate text-sm font-semibold">{fullName}</p>
                      <p className="truncate text-xs text-[#94A3B8]">{session.user.email}</p>
                    </div>
                    <MenuItem onClick={() => { close(); navigate('/settings'); }}>
                      <SettingsIcon size={15} aria-hidden /> Settings
                    </MenuItem>
                    <MenuItem danger onClick={() => { close(); onLogout(); }}>
                      <LogOut size={15} aria-hidden /> Sign out
                    </MenuItem>
                  </div>
                )}
              </Dropdown>
            </div>
          </div>
        </header>

        <main className="sx-ambient mx-auto w-full max-w-[1400px] min-w-0 px-4 py-6 sm:px-6 lg:py-8">
          {DATA_MODE === 'sample' && (
            <p role="status" className="mb-4 rounded-lg border border-amber-500/30 bg-amber-500/8 px-3.5 py-2.5 text-xs leading-relaxed text-amber-100">
              Sample preview — displayed scans and findings are illustrative; live scanning is disabled in this mode.
            </p>
          )}
          <div className="no-print"><Breadcrumbs items={crumbsFor(currentPath)} /></div>
          <div key={currentPath} className="sx-page-enter min-w-0">{children}</div>
        </main>
      </div>
    </div>
  );
}
