import { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import type { AuthSession } from './types';
import { getSession, onUnauthorized, saveSession } from './lib/api';
import { navigate, useRoute } from './lib/router';
import { Layout } from './components/Layout';
import { PublicLayout } from './components/PublicLayout';
import { EmptyState, LinkButton, PageSkeleton, ToastProvider, useToast } from './components/ui';
import { Compass } from 'lucide-react';

/* Route-level code splitting (Phase 6 performance). */
const Landing = lazy(() => import('./pages/Landing').then((m) => ({ default: m.Landing })));
const Auth = lazy(() => import('./pages/Auth').then((m) => ({ default: m.Auth })));
const AuthCallback = lazy(() => import('./pages/AuthCallback').then((m) => ({ default: m.AuthCallback })));
const Dashboard = lazy(() => import('./pages/Dashboard').then((m) => ({ default: m.Dashboard })));
const History = lazy(() => import('./pages/History').then((m) => ({ default: m.History })));
const Compare = lazy(() => import('./pages/Compare').then((m) => ({ default: m.Compare })));
const NewScan = lazy(() => import('./pages/NewScan').then((m) => ({ default: m.NewScan })));
const ScanProgress = lazy(() => import('./pages/ScanProgress').then((m) => ({ default: m.ScanProgress })));
const Findings = lazy(() => import('./pages/Findings').then((m) => ({ default: m.Findings })));
const FindingDetail = lazy(() => import('./pages/FindingDetail').then((m) => ({ default: m.FindingDetail })));
const Reports = lazy(() => import('./pages/Report').then((m) => ({ default: m.Reports })));
const Report = lazy(() => import('./pages/Report').then((m) => ({ default: m.Report })));
const Settings = lazy(() => import('./pages/Settings').then((m) => ({ default: m.Settings })));
const Features = lazy(() => import('./pages/Features').then((m) => ({ default: m.Features })));
const HowItWorks = lazy(() => import('./pages/HowItWorks').then((m) => ({ default: m.HowItWorks })));
const About = lazy(() => import('./pages/About').then((m) => ({ default: m.About })));
const Team = lazy(() => import('./pages/Team').then((m) => ({ default: m.Team })));
const Terms = lazy(() => import('./pages/Legal').then((m) => ({ default: m.Terms })));
const Privacy = lazy(() => import('./pages/Legal').then((m) => ({ default: m.Privacy })));

const PROTECTED = new Set([
  'dashboard', 'scans', 'compare', 'new-scan', 'scan', 'findings', 'finding',
  'reports', 'report', 'settings',
]);

function NotFound({ title, body, actionLabel, actionTo }: {
  title: string; body: string; actionLabel: string; actionTo: string;
}) {
  return (
    <div className="flex min-h-[60vh] items-center justify-center px-4">
      <EmptyState icon={<Compass size={26} aria-hidden />} title={title} body={body}
        action={<LinkButton to={actionTo}>{actionLabel}</LinkButton>} />
    </div>
  );
}

function Shell() {
  const route = useRoute();
  const toast = useToast();
  const [session, setSession] = useState<AuthSession | null>(() => getSession());

  useEffect(() => {
    onUnauthorized(() => {
      setSession(null);
      toast('error', 'Your session expired or was unauthorized. Please sign in again.');
      navigate('/login');
    });
  }, [toast]);

  const handleAuthenticated = useCallback((next: AuthSession, remember = true) => {
    saveSession(next, remember); setSession(next);
  }, []);
  const handleLogout = useCallback(() => {
    saveSession(null); setSession(null);
    toast('info', 'Signed out.');
    navigate('/');
  }, [toast]);

  const [head, param, tail] = route.segments;

  // Redirects belong in an effect, never during render.
  const redirectTo =
    head === 'login' && session ? '/dashboard'
    : head && PROTECTED.has(head) && !session ? '/login'
    : null;
  useEffect(() => { if (redirectTo) navigate(redirectTo); }, [redirectTo]);
  if (redirectTo) {
    return (
      <PublicLayout current={route.path} session={session} onLogout={handleLogout}>
        <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6"><PageSkeleton /></div>
      </PublicLayout>
    );
  }

  // ONE public layout mounted here for every public route: the navigation
  // never unmounts while moving between public pages or while a lazy page
  // chunk is still loading (previously each page owned its header and the
  // Suspense fallback rendered no navigation at all).
  const publicPage = (current: string, node: React.ReactNode) => (
    <PublicLayout current={current} session={session} onLogout={handleLogout}>
      <Suspense fallback={<div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6"><PageSkeleton /></div>}>
        {node}
      </Suspense>
    </PublicLayout>
  );
  if (!head && route.segments.length === 0) return publicPage('/', <Landing />);
  if (head === 'features' && !param) return publicPage('/features', <Features />);
  if (head === 'how-it-works' && !param) return publicPage('/how-it-works', <HowItWorks />);
  if (head === 'about' && !param) return publicPage('/about', <About />);
  if (head === 'team' && !param) return publicPage('/team', <Team />);
  if (head === 'terms' && !param) return publicPage('/terms', <Terms />);
  if (head === 'privacy' && !param) return publicPage('/privacy', <Privacy />);
  if (head === 'auth' && param === 'callback' && !tail) {
    return publicPage('/auth/callback', <AuthCallback />);
  }
  if (head === 'login') {
    return (
      <Suspense fallback={<div className="min-h-screen bg-[#080D18] p-8"><PageSkeleton /></div>}>
        <Auth initialTab={route.query.get('tab') === 'register' ? 'register' : 'login'}
          onAuthenticated={handleAuthenticated} />
      </Suspense>
    );
  }
  if (!session) {
    // Unknown public route: honest 404 instead of silently showing landing.
    return (
      <PublicLayout current={route.path} session={session} onLogout={handleLogout}>
        <NotFound
          title="Page not found"
          body="The page you are looking for does not exist or may have moved."
          actionLabel="Back to home" actionTo="/"
        />
      </PublicLayout>
    );
  }

  let page: React.ReactNode;
  switch (head) {
    case 'dashboard':
      page = <Dashboard userName={session.user.full_name ?? 'there'} />; break;
    case 'scans':
      page = <History />; break;
    case 'compare':
      page = <Compare aId={route.query.get('a') ?? ''} bId={route.query.get('b') ?? ''} />; break;
    case 'new-scan':
      page = <NewScan />; break;
    case 'scan':
      page = param && (tail === 'progress' || !tail)
        ? <ScanProgress scanId={param} />
        : <NotFound title="Page not found" body="This scan page does not exist."
            actionLabel="Back to My Scans" actionTo="/scans" />;
      break;
    case 'findings':
      page = <Findings scanId={route.query.get('scan')} />; break;
    case 'finding':
      page = param ? <FindingDetail findingId={param} />
        : <Findings scanId={null} />;
      break;
    case 'reports':
      page = <Reports />; break;
    case 'report':
      page = param ? <Report scanId={param} /> : <Reports />;
      break;
    case 'settings':
      page = (
        <Settings session={session} onLogout={handleLogout}
          onSessionChange={(next) => { saveSession(next); setSession(next); }} />
      );
      break;
    default:
      page = (
        <NotFound
          title="Page not found"
          body="The page you are looking for does not exist or may have moved."
          actionLabel="Go to Dashboard" actionTo="/dashboard"
        />
      );
  }

  return (
    <Layout session={session} currentPath={route.path} onLogout={handleLogout}>
      <Suspense fallback={<PageSkeleton />}>{page}</Suspense>
    </Layout>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <Shell />
    </ToastProvider>
  );
}
