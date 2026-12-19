import { useEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { ArrowRight, LayoutDashboard, LogOut, Menu, X } from 'lucide-react';
import type { AuthSession } from '../types';
import { LinkButton } from './ui';
import { BrandLogo } from './BrandLogo';

/**
 * ONE public navigation for every public page (Home, Features, How It
 * Works, About, Our Team, Terms, Privacy, public 404). It is mounted once
 * by App.tsx around the route content, so it never unmounts, duplicates or
 * changes identity while moving between public pages or while a lazy page
 * chunk loads. Every item is its own route — Features and How It Works are
 * dedicated pages (#/features, #/how-it-works), never scroll-to-section.
 */
const PAGE_LINKS = [
  { path: '/', label: 'Home' },
  { path: '/features', label: 'Features' },
  { path: '/how-it-works', label: 'How It Works' },
  { path: '/about', label: 'About SHIELD-X' },
  { path: '/team', label: 'Our Team' },
];
const LEGAL_LINKS = [
  { path: '/terms', label: 'Terms & Conditions' },
  { path: '/privacy', label: 'Privacy Policy' },
];

export function PublicNav({ current, session, onLogout }: {
  current?: string;
  session?: AuthSession | null;
  onLogout?: () => void;
}) {
  const [drawer, setDrawer] = useState(false);
  const menuBtnRef = useRef<HTMLButtonElement>(null);
  const drawerCloseRef = useRef<HTMLButtonElement>(null);

  const closeDrawer = (returnFocus = true) => {
    setDrawer(false);
    if (returnFocus) menuBtnRef.current?.focus();
  };

  // Never leave the drawer open across a route change.
  useEffect(() => { setDrawer(false); }, [current]);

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

  const navCls = (active: boolean) =>
    `inline-flex min-h-11 items-center px-1 whitespace-nowrap transition duration-150 hover:text-white ${active ? 'font-semibold text-white' : ''}`;

  const drawerCls = (active: boolean, muted = false) =>
    `flex min-h-11 w-full items-center rounded-[10px] px-3.5 py-2.5 text-left transition duration-150 hover:bg-white/5 hover:text-white ${
      muted ? 'text-sm text-[#94A3B8]' : 'text-[15px] font-medium text-[#E2E8F0]'
    } ${active ? 'bg-[#17243A] font-semibold text-white' : ''}`;

  const authActions = session ? (
    <>
      <LinkButton to="/dashboard" className="whitespace-nowrap">
        <LayoutDashboard size={15} aria-hidden /> Dashboard
      </LinkButton>
      {onLogout && (
        <button type="button" onClick={onLogout}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-[10px] px-3 text-sm font-medium whitespace-nowrap text-[#94A3B8] transition duration-150 hover:bg-white/5 hover:text-white">
          <LogOut size={15} aria-hidden /> Sign out
        </button>
      )}
    </>
  ) : (
    <>
      <LinkButton to="/login" variant="ghost">Sign In</LinkButton>
      <LinkButton to="/login?tab=register" className="whitespace-nowrap">
        Get Started <ArrowRight size={15} aria-hidden />
      </LinkButton>
    </>
  );

  return (
    <>
    <header className="no-print sticky top-0 z-40 border-b border-[#1E2C44]/80 bg-[#080D18]/88 backdrop-blur-md">
      <div className="mx-auto flex w-full max-w-7xl min-w-0 items-center gap-3 px-4 py-3 sm:gap-6 sm:px-6 sm:py-3.5">
        <a href="#/" aria-label="SHIELD-X home" aria-current={current === '/' ? 'page' : undefined}
          className="inline-flex min-h-11 min-w-0 items-center">
          <BrandLogo />
        </a>
        {/* Five page links + brand + auth actions need lg width; below that
            the hamburger drawer carries the same links. */}
        <nav aria-label="Public" className="ml-2 hidden items-center gap-4 text-sm text-[#94A3B8] lg:flex xl:gap-5">
          {PAGE_LINKS.map((l) => (
            <a key={l.path} href={`#${l.path}`} aria-current={current === l.path ? 'page' : undefined}
              className={navCls(current === l.path)}>{l.label}</a>
          ))}
        </nav>
        <div className="ml-auto hidden shrink-0 items-center gap-2.5 lg:flex">{authActions}</div>
        {/* Compact auth action stays visible on mobile so the bar never
            appears to lose its actions between pages. */}
        <div className="ml-auto flex shrink-0 items-center gap-2 lg:hidden">
          {session ? (
            <LinkButton to="/dashboard" className="min-h-11 px-3.5 whitespace-nowrap">
              <LayoutDashboard size={15} aria-hidden /> Dashboard
            </LinkButton>
          ) : (
            <LinkButton to="/login?tab=register" className="min-h-11 px-3.5 whitespace-nowrap">Get Started</LinkButton>
          )}
          <button ref={menuBtnRef} type="button" aria-label={drawer ? 'Close navigation' : 'Open navigation'}
            aria-expanded={drawer} aria-controls="sx-public-mobile-nav"
            onClick={() => setDrawer((v) => !v)}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[10px] border border-[#2B3D5C] bg-[#0D1423] text-[#94A3B8] transition duration-150 hover:text-white">
            <Menu size={18} aria-hidden />
          </button>
        </div>
      </div>
    </header>

    {/* Portal to <body>: the header's backdrop-blur makes it the containing
        block for fixed descendants, which trapped this drawer inside the
        68px-tall header (menu rendered but clipped/invisible). Portaling
        out makes fixed inset-0 mean the viewport again. */}
    {drawer && createPortal(
        <div className="no-print fixed inset-0 z-[70] lg:hidden">
          <div className="sx-fade-in absolute inset-0 bg-black/65" onClick={() => closeDrawer()} aria-hidden />
          <aside id="sx-public-mobile-nav" role="dialog" aria-modal="true" aria-label="Mobile navigation"
            className="sx-drawer-in-right absolute inset-y-0 right-0 flex w-[min(18rem,86vw)] max-w-full flex-col overflow-y-auto overscroll-contain border-l border-[#2B3D5C] bg-[#0D1423] shadow-2xl">
            <div className="flex items-center justify-between gap-3 px-4 pt-4 pb-2">
              <BrandLogo />
              <button ref={drawerCloseRef} type="button" aria-label="Close navigation"
                onClick={() => closeDrawer()}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-[#94A3B8] transition duration-150 hover:bg-white/5 hover:text-white">
                <X size={18} aria-hidden />
              </button>
            </div>
            <nav aria-label="Public mobile" className="flex flex-col gap-1 px-3 py-3">
              {PAGE_LINKS.map((l) => (
                <a key={l.path} href={`#${l.path}`} onClick={() => setDrawer(false)}
                  aria-current={current === l.path ? 'page' : undefined}
                  className={drawerCls(current === l.path)}>{l.label}</a>
              ))}
            </nav>
            <div className="flex flex-col gap-2.5 border-t border-[#1E2C44] px-4 py-4">
              {session ? (
                <>
                  <LinkButton to="/dashboard" className="w-full whitespace-nowrap">
                    <LayoutDashboard size={15} aria-hidden /> Go to Dashboard
                  </LinkButton>
                  {onLogout && (
                    <button type="button" onClick={() => { setDrawer(false); onLogout(); }}
                      className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-[10px] border border-[#2B3D5C] bg-[#17243A] px-4 py-2.5 text-sm font-medium text-[#F1F5F9] transition duration-150 hover:border-[#3B82F6]">
                      <LogOut size={15} aria-hidden /> Sign out
                    </button>
                  )}
                </>
              ) : (
                <>
                  <LinkButton to="/login?tab=register" className="w-full whitespace-nowrap">
                    Get Started <ArrowRight size={15} aria-hidden />
                  </LinkButton>
                  <LinkButton to="/login" variant="secondary" className="w-full">Sign In</LinkButton>
                </>
              )}
            </div>
            <nav aria-label="Legal" className="mt-auto flex flex-col gap-1 border-t border-[#1E2C44] px-3 py-3">
              {LEGAL_LINKS.map((l) => (
                <a key={l.path} href={`#${l.path}`} onClick={() => setDrawer(false)}
                  aria-current={current === l.path ? 'page' : undefined}
                  className={drawerCls(current === l.path, true)}>{l.label}</a>
              ))}
            </nav>
          </aside>
        </div>,
        document.body,
      )}
    </>
  );
}

export function PublicFooter({ current, session }: { current?: string; session?: AuthSession | null }) {
  const colTitle = 'text-xs font-bold tracking-[0.18em] text-[#F1F5F9] uppercase';
  const linkCls = 'inline-flex min-h-11 items-center text-sm text-[#94A3B8] transition duration-150 hover:text-white';
  const navLinks = [
    ...PAGE_LINKS,
    session ? { path: '/dashboard', label: 'Dashboard' } : { path: '/login', label: 'Sign In' },
  ];
  return (
    <footer className="no-print border-t border-[#1E2C44] bg-[#0A1120]">
      <div className="mx-auto grid w-full max-w-7xl min-w-0 grid-cols-1 gap-10 px-4 pt-12 pb-10 min-[560px]:grid-cols-2 sm:px-6 lg:grid-cols-[1.6fr_1fr_1fr_1fr] lg:gap-12 [&>*]:min-w-0">
        {/* Brand */}
        <div className="min-w-0">
          <a href="#/" aria-label="SHIELD-X home" className="inline-flex min-h-11 items-center">
            <BrandLogo size={48} />
          </a>
          <p className="mt-4 max-w-sm text-sm leading-relaxed break-words text-[#94A3B8]">
            SHIELD-X is an AI-assisted application security platform. Its scanner, VibeGuard,
            analyzes authorized Git repositories with evidence-based security scanning, and AI
            explains findings with practical remediation guidance.
          </p>
          <p className="mt-4 text-sm font-medium text-[#22D3EE]">Scan · Understand · Secure</p>
        </div>
        {/* Navigation */}
        <nav aria-label="Footer navigation" className="min-w-0">
          <h2 className={colTitle}>Navigation</h2>
          <ul className="mt-3 flex flex-col items-start">
            {navLinks.map((l) => (
              <li key={l.path}>
                <a href={`#${l.path}`} aria-current={current === l.path ? 'page' : undefined} className={linkCls}>
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        {/* Product */}
        <nav aria-label="Footer product" className="min-w-0">
          <h2 className={colTitle}>Product</h2>
          <ul className="mt-3 flex flex-col items-start">
            {[
              { path: '/features', label: 'Features' },
              { path: '/how-it-works', label: 'How It Works' },
            ].map((l) => (
              <li key={l.path}>
                <a href={`#${l.path}`} aria-current={current === l.path ? 'page' : undefined} className={linkCls}>
                  {l.label}
                </a>
              </li>
            ))}
            <li><a href="#/about" className={linkCls}>About VibeGuard</a></li>
            <li>
              <a href={session ? '#/dashboard' : '#/login?tab=register'} className={linkCls}>
                {session ? 'Open Dashboard' : 'Get Started'}
              </a>
            </li>
          </ul>
        </nav>
        {/* Legal */}
        <nav aria-label="Footer legal" className="min-w-0">
          <h2 className={colTitle}>Legal</h2>
          <ul className="mt-3 flex flex-col items-start">
            {LEGAL_LINKS.map((l) => (
              <li key={l.path}>
                <a href={`#${l.path}`} aria-current={current === l.path ? 'page' : undefined} className={linkCls}>
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <div className="border-t border-[#1E2C44]">
        <div className="mx-auto flex w-full max-w-7xl min-w-0 flex-col gap-2 px-4 py-5 text-xs leading-relaxed text-[#5B6B85] sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-x-6 sm:px-6">
          <p className="break-words">© 2026 SHIELD-X Team. All rights reserved.</p>
          <p className="max-w-xl break-words">
            Scanners detect; AI explains. SHIELD-X is a security-assistance platform and does
            not guarantee that an application is completely secure.
          </p>
        </div>
      </div>
    </footer>
  );
}

export function PublicLayout({ current, session, onLogout, children }: {
  current?: string;
  session?: AuthSession | null;
  onLogout?: () => void;
  children: ReactNode;
}) {
  return (
    <div className="flex min-h-screen w-full max-w-full min-w-0 flex-col bg-[#080D18] text-[#F1F5F9]">
      <PublicNav current={current} session={session} onLogout={onLogout} />
      {/* overflow-x-clip is a safety net only; the root fix is min-w-0 on
          grid/flex children (index.css) + contained scrollers (ui.tsx). */}
      <main className="w-full min-w-0 flex-1 overflow-x-clip">{children}</main>
      <PublicFooter current={current} session={session} />
    </div>
  );
}
