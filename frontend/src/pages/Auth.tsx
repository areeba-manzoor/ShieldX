import { useEffect, useState, type FormEvent } from 'react';
import { ArrowLeft, CheckCircle2, Eye, EyeOff, ShieldCheck } from 'lucide-react';
import type { AuthSession } from '../types';
import { login, register, resendVerificationEmail } from '../lib/api';
import { AUTH_PROVIDERS } from '../lib/authProviders';
import { navigate } from '../lib/router';
import { Button, Dialog, Field, Input, Tabs, useToast } from '../components/ui';
import { BrandLogo } from '../components/BrandLogo';
import logoUrl from '../assets/brand/logo.jpg';

type Tab = 'login' | 'register';

function GoogleMark() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden>
      <path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.2 8 3l5.7-5.7C34.3 6.1 29.3 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.3-.1-2.6-.4-3.9z"/>
      <path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.9 1.2 8 3l5.7-5.7C34.3 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/>
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"/>
      <path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3c-.8 2.3-2.3 4.3-4.1 5.6l6.2 5.2C36.9 39.2 44 34 44 24c0-1.3-.1-2.6-.4-3.9z"/>
    </svg>
  );
}
function GitHubMark() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/>
    </svg>
  );
}

export function Auth({ initialTab, onAuthenticated }: {
  initialTab: Tab; onAuthenticated: (s: AuthSession, remember: boolean) => void;
}) {
  const toast = useToast();
  const [tab, setTab] = useState<Tab>(initialTab);
  // Keep the tab in sync with the URL: Sign In / Sign Up links (header,
  // footer, cross-links below the form) must always land on the right tab,
  // even when this page is already mounted.
  useEffect(() => { setTab(initialTab); setErrors({}); }, [initialTab]);
  const switchTab = (next: Tab) => {
    setTab(next); setErrors({});
    navigate(next === 'register' ? '/login?tab=register' : '/login');
  };
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [terms, setTerms] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [verificationNotice, setVerificationNotice] = useState('');
  const [resendBusy, setResendBusy] = useState(false);
  const [resendMessage, setResendMessage] = useState('');
  const [forgotOpen, setForgotOpen] = useState(false);

  const validate = (): boolean => {
    const e: Record<string, string> = {};
    if (tab === 'register' && name.trim().length < 2) e.name = 'Enter your full name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) e.email = 'Enter a valid email address.';
    if (password.length < 8) e.password = 'Password must be at least 8 characters.';
    if (tab === 'register' && confirm !== password) e.confirm = 'Passwords do not match.';
    if (tab === 'register' && !terms) e.terms = 'Please accept the terms to continue.';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = async (ev: FormEvent) => {
    ev.preventDefault();
    if (!validate()) return;
    setBusy(true); setErrors({});
    try {
      if (tab === 'register') {
        const result = await register(name.trim(), email.trim(), password);
        if (result.data) {
          toast('success', 'Welcome to SHIELD-X.');
          onAuthenticated(result.data, true);
          navigate('/dashboard');
          return;
        }
        if (result.confirmationRequired) {
          setVerificationNotice('Check your inbox for a verification link. You must verify this email before signing in.');
          setResendMessage('');
          setEmail(email.trim());
          switchTab('login');
          return;
        }
        setErrors({
          form: 'Supabase returned a session during registration, so email confirmation may be disabled. No session was saved. Enable Confirm email in Supabase before allowing sign-in.',
        });
        return;
      }
      const result = await login(email.trim(), password);
      toast('success', 'Welcome back to SHIELD-X.');
      onAuthenticated(result.data, remember);
      navigate('/dashboard');
    } catch (err) {
      setErrors({ form: err instanceof Error ? err.message : 'Authentication failed. Try again.' });
    } finally { setBusy(false); setPassword(''); setConfirm(''); }
  };

  const resendVerification = async () => {
    const targetEmail = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(targetEmail)) {
      setResendMessage('Enter a valid email address before requesting another verification email.');
      return;
    }
    setResendBusy(true);
    setResendMessage('');
    try {
      setResendMessage(await resendVerificationEmail(targetEmail));
    } catch (err) {
      setResendMessage(err instanceof Error ? err.message : 'Could not resend the verification email. Try again.');
    } finally {
      setResendBusy(false);
    }
  };

  const pwField = (
    id: string, label: string, value: string, set: (v: string) => void,
    visible: boolean, setVisible: (next: (current: boolean) => boolean) => void,
    error?: string, autoComplete = 'current-password',
  ) => (
    <Field label={label} htmlFor={id} error={error}>
      <div className="relative">
        <Input id={id} type={visible ? 'text' : 'password'} value={value} invalid={!!error}
          autoComplete={autoComplete} placeholder="••••••••"
          onChange={(e) => set(e.target.value)} className="min-h-11 w-full min-w-0 pr-12" />
        <button type="button" onClick={() => setVisible((current) => !current)}
          aria-label={`${visible ? 'Hide' : 'Show'} ${label.toLowerCase()}`}
          className="absolute top-1/2 right-1 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-md text-[#94A3B8] transition hover:text-white">
          {visible ? <EyeOff size={17} aria-hidden /> : <Eye size={17} aria-hidden />}
        </button>
      </div>
    </Field>
  );

  return (
    <div className="sx-ambient sx-page-enter relative flex min-h-screen min-w-0 flex-col overflow-x-clip bg-[#080D18] text-[#F1F5F9]">
      <div className="sx-grid-bg pointer-events-none absolute inset-0" aria-hidden />
      <header className="relative mx-auto flex w-full max-w-7xl min-w-0 flex-wrap items-center gap-2 px-4 py-2.5 sm:gap-6 sm:px-6">
        <a href="#/" aria-label="SHIELD-X home" className="inline-flex min-h-11 items-center"><BrandLogo /></a>
        <nav aria-label="Public" className="ml-4 hidden items-center gap-5 text-sm text-[#94A3B8] lg:flex">
          <a href="#/features" className="inline-flex min-h-11 items-center whitespace-nowrap transition duration-150 hover:text-white">Features</a>
          <a href="#/how-it-works" className="inline-flex min-h-11 items-center whitespace-nowrap transition duration-150 hover:text-white">How It Works</a>
          <a href="#/about" className="inline-flex min-h-11 items-center whitespace-nowrap transition duration-150 hover:text-white">About SHIELD-X</a>
          <a href="#/team" className="inline-flex min-h-11 items-center whitespace-nowrap transition duration-150 hover:text-white">Our Team</a>
        </nav>
        <button type="button" onClick={() => navigate('/')}
          className="ml-auto flex min-h-11 items-center gap-2 px-1 text-sm whitespace-nowrap text-[#94A3B8] transition hover:text-white">
          <ArrowLeft size={15} aria-hidden /> Back to home
        </button>
      </header>

      <main className="relative mx-auto grid w-full max-w-6xl min-w-0 flex-1 items-center gap-10 px-4 py-4 sm:px-6 lg:grid-cols-[1fr_460px] lg:gap-14 [&>*]:min-w-0">
        {/* Brand panel — desktop only; mobile keeps the form first. */}
        <section aria-label="About SHIELD-X" className="sx-fade-up hidden min-w-0 lg:block">
          <span className="block h-[148px] w-[148px] overflow-hidden rounded-full ring-1 ring-[#2B3D5C]">
          <img src={logoUrl} alt="SHIELD-X — Scan, Understand, Secure" width={148} height={148}
            className="h-full w-full scale-[1.14] object-cover" />
          </span>
          <h2 className="mt-7 max-w-md text-4xl font-extrabold tracking-tight break-words">
            Build with AI.<br />Ship with <span className="text-[#22D3EE]">Confidence.</span>
          </h2>
          <p className="mt-4 max-w-md leading-relaxed break-words text-[#94A3B8]">
            ShieldX scans supported public GitHub repositories and presents scanner
            findings with any AI guidance included in the report.
          </p>
          <ul className="mt-7 space-y-3 text-sm text-[#CBD5E1]">
            {['Scanner findings with locations when available', 'Authorized public GitHub repositories only', 'AI guidance appears when returned in the scan report'].map((t) => (
              <li key={t} className="flex items-start gap-2.5">
                <CheckCircle2 size={17} className="mt-0.5 shrink-0 text-emerald-400" aria-hidden />
                <span className="min-w-0 break-words">{t}</span>
              </li>
            ))}
          </ul>
        </section>

        <div className="sx-card sx-fade-up mx-auto w-full min-w-0 max-w-[460px] p-5 min-[420px]:p-6 lg:mx-0 lg:p-5">
          <div className="mb-4 text-center lg:text-left">
            <h1 className="text-[26px] leading-tight font-extrabold tracking-tight break-words">{tab === 'login' ? 'Welcome back' : 'Create your account'}</h1>
            <p className="mt-1.5 text-sm break-words text-[#94A3B8]">
              {tab === 'login' ? 'Sign in to review scans and findings.' : 'Start scanning authorized public GitHub repositories with ShieldX.'}
            </p>
          </div>



          <div className="grid gap-2.5 min-[480px]:grid-cols-2">
            {AUTH_PROVIDERS.map((provider) => (
              <button key={provider.id} type="button" disabled={!provider.available}
                aria-label={`${provider.label} unavailable`}
                className="flex min-h-12 w-full min-w-0 items-center justify-center gap-2.5 rounded-[10px] border border-[#2B3D5C] bg-[#0D1423] px-3 py-3 text-[13px] font-semibold whitespace-nowrap text-[#94A3B8] opacity-70">
                {provider.id === 'google' ? <GoogleMark /> : <GitHubMark />}
                {provider.label} <span className="text-[11px] font-normal">(Unavailable)</span>
              </button>
            ))}
          </div>
          <div className="my-3 flex items-center gap-3" aria-hidden>
            <span className="h-px flex-1 bg-[#1E2C44]" />
            <span className="shrink-0 text-center text-xs font-medium tracking-wide text-[#5B6B85] uppercase">or continue with email</span>
            <span className="h-px flex-1 bg-[#1E2C44]" />
          </div>

          <Tabs label="Authentication" value={tab} onChange={switchTab}
            tabs={[{ value: 'login', label: 'Sign In' }, { value: 'register', label: 'Sign Up' }]} />

          <form onSubmit={submit} noValidate className="mt-4 space-y-3">
            {tab === 'register' && (
              <Field label="Full name" htmlFor="auth-name" error={errors.name}>
                <Input id="auth-name" value={name} invalid={!!errors.name} autoComplete="name"
                  placeholder="Your full name" onChange={(e) => setName(e.target.value)} className="min-h-11 w-full min-w-0" />
              </Field>
            )}
            <Field label="Email" htmlFor="auth-email" error={errors.email}>
              <Input id="auth-email" type="email" value={email} invalid={!!errors.email} autoComplete="email"
                placeholder="you@company.com" onChange={(e) => setEmail(e.target.value)} className="min-h-11 w-full min-w-0" />
            </Field>
            {pwField('auth-password', 'Password', password, setPassword, showPassword, setShowPassword, errors.password,
              tab === 'register' ? 'new-password' : 'current-password')}
            {tab === 'register' && pwField('auth-confirm', 'Confirm password', confirm, setConfirm,
              showConfirmPassword, setShowConfirmPassword, errors.confirm, 'new-password')}

            {verificationNotice && tab === 'login' && (
              <div role="status" className="rounded-[10px] border border-cyan-500/30 bg-cyan-500/8 px-3.5 py-3 text-sm text-cyan-100">
                <p>{verificationNotice}</p>
                <button type="button" onClick={resendVerification} disabled={resendBusy}
                  className="mt-2 min-h-11 font-semibold text-[#22D3EE] transition hover:underline disabled:opacity-60">
                  {resendBusy ? 'Sending…' : 'Resend verification email'}
                </button>
                {resendMessage && <p role="status" className="mt-1 text-xs leading-relaxed text-[#CBD5E1]">{resendMessage}</p>}
              </div>
            )}
            {tab === 'login' ? (
              <div className="flex flex-col gap-1 text-sm min-[420px]:flex-row min-[420px]:items-center min-[420px]:justify-between">
                <label className="flex min-h-11 cursor-pointer items-center gap-2.5 text-[#94A3B8]">
                  <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)}
                    className="h-5 w-5 shrink-0 accent-[#3B82F6]" /> Remember me
                </label>
                <button type="button" onClick={() => setForgotOpen(true)}
                  className="min-h-11 self-start font-medium text-[#22D3EE] transition hover:underline min-[420px]:self-auto">Forgot password?</button>
              </div>
            ) : (
              <div>
                <label className="flex cursor-pointer items-start gap-2.5 text-sm text-[#94A3B8]">
                  <input type="checkbox" checked={terms} onChange={(e) => setTerms(e.target.checked)}
                    className="mt-0.5 h-5 w-5 shrink-0 accent-[#3B82F6]" />
                  <span className="min-w-0 flex-1 break-words">I agree to scan only repositories I own or have explicit permission to scan,
                    and I accept the <a href="#/terms" className="font-medium text-[#22D3EE] hover:underline">Terms &amp; Conditions</a>.</span>
                </label>
                {errors.terms && <p role="alert" className="mt-1.5 text-[13px] text-red-400">{errors.terms}</p>}
              </div>
            )}

            {errors.form && (
              <p role="alert" className="rounded-[10px] border border-red-500/45 bg-red-500/10 px-3.5 py-2.5 text-sm text-red-200">
                {errors.form}
              </p>
            )}
            <Button type="submit" disabled={busy} className="min-h-12 w-full py-3 text-[15px]">
              {busy ? 'Please wait…' : tab === 'login' ? 'Sign In' : 'Create Account'}
            </Button>
          </form>

          <p className="mt-3 text-center text-sm text-[#94A3B8]">
            {tab === 'login' ? (
              <>New to SHIELD-X?{' '}
                <a href="#/login?tab=register" className="inline-flex min-h-11 items-center font-semibold text-[#22D3EE] transition hover:underline">Create an account</a></>
            ) : (
              <>Already have an account?{' '}
                <a href="#/login" className="inline-flex min-h-11 items-center font-semibold text-[#22D3EE] transition hover:underline">Sign in</a></>
            )}
          </p>
          <p className="mt-1 flex items-start justify-center gap-2 text-center text-xs leading-relaxed text-[#5B6B85]">
            <ShieldCheck size={14} className="mt-0.5 shrink-0" aria-hidden />
            Your password is never stored in the browser. Only scan repositories you own or are authorized to assess.
          </p>
        </div>
      </main>

      <Dialog open={forgotOpen} onClose={() => setForgotOpen(false)} title="Forgot password">
        <p className="text-sm leading-relaxed text-[#CBD5E1]">
          Password reset by email isn't available in the current application. Use the account recovery channel provided by your service administrator.
        </p>
        <div className="mt-5 flex justify-end">
          <Button className="min-h-11 w-full sm:w-auto" onClick={() => setForgotOpen(false)}>Understood</Button>
        </div>
      </Dialog>
    </div>
  );
}
