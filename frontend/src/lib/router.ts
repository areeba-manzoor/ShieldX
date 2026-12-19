import { useEffect, useState } from 'react';

/** Minimal hash-based routing (no router dependency, works on static hosts). */

export interface Route {
  segments: string[];
  query: URLSearchParams;
  path: string;
}

export function parseHash(hash: string): Route {
  const raw = hash.replace(/^#/, '') || '/';
  const [path, queryString] = raw.split('?');
  const segments = (path ?? '/').split('/').filter(Boolean).map((seg) => {
    try { return decodeURIComponent(seg); } catch { return seg; } // malformed % escapes must not crash routing
  });
  return { segments, query: new URLSearchParams(queryString ?? ''), path: `/${segments.join('/')}` };
}

function currentRoute(): Route {
  const pathname = window.location.pathname.replace(/\/+$/, '') || '/';
  if (pathname === '/auth/callback' && !window.location.hash.startsWith('#/')) {
    return { segments: ['auth', 'callback'], query: new URLSearchParams(window.location.search), path: pathname };
  }
  return parseHash(window.location.hash);
}

export function navigate(path: string): void {
  const target = path.startsWith('#') ? path : `#${path}`;
  if (window.location.hash === target) window.dispatchEvent(new HashChangeEvent('hashchange'));
  else window.location.hash = target;
}

export function useRoute(): Route {
  const [route, setRoute] = useState<Route>(currentRoute);
  useEffect(() => {
    const onChange = () => { setRoute(currentRoute()); window.scrollTo({ top: 0 }); };
    window.addEventListener('hashchange', onChange);
    window.addEventListener('popstate', onChange);
    return () => {
      window.removeEventListener('hashchange', onChange);
      window.removeEventListener('popstate', onChange);
    };
  }, []);
  return route;
}

export function formatDate(iso?: string): string {
  if (!iso) return '—';
  const d = new Date(iso);
  return Number.isNaN(+d) ? '—' : d.toLocaleString(undefined, {
    year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit',
  });
}
export function formatDateShort(iso?: string): string {
  if (!iso) return '—';
  const d = new Date(iso);
  return Number.isNaN(+d) ? '—' : d.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
}
