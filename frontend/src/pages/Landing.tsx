import { useEffect } from 'react';
import {
  ArrowRight, Bug, CheckCircle2, FileSearch, GitBranch, KeyRound, Lock, PackageSearch,
  ScanSearch, ShieldCheck, Sparkles,
} from 'lucide-react';
import { Button, LinkButton, SeverityBadge } from '../components/ui';
import { Reveal } from '../components/motion';
import { SCROLL_TARGET_KEY } from '../components/PublicLayout';

const CAPABILITIES = [
  { icon: FileSearch, title: 'Static Code Analysis', body: 'Scanner rules inspect your source code for injection flaws, unsafe patterns, and insecure configuration — detection by real analysis tools, not guesswork.' },
  { icon: KeyRound, title: 'Secret Detection', body: 'Exposed API keys, passwords, and credentials are flagged with redacted evidence so you can rotate them before anyone else uses them.' },
  { icon: PackageSearch, title: 'Dependency Security', body: 'Known-vulnerable package versions are identified from dependency data, with the affected version and upgrade path shown clearly.' },
  { icon: Sparkles, title: 'AI-Assisted Remediation', body: 'AI explains each scanner finding in plain language — what it is, why it matters, and how to fix and verify it. Advisory, never invented evidence.' },
];

const STEPS = [
  { icon: GitBranch, title: 'Connect an authorized repository', body: 'Submit a Git repository URL you own or have explicit permission to scan. No ZIP uploads, no tokens pasted into URLs.' },
  { icon: ScanSearch, title: 'Scanners analyze the code', body: 'The repository is processed in isolation. Static analysis, secret detection, and dependency checks run without executing your code.' },
  { icon: Bug, title: 'Review evidence-backed findings', body: 'Every finding carries its rule, file, line, severity, confidence, and redacted evidence from the scanner that produced it.' },
  { icon: ShieldCheck, title: 'Understand and remediate', body: 'AI-generated guidance explains impact and fixes step by step. Re-scan after fixing to confirm the issue is actually gone.' },
];

function HeroVisual() {
  const rows = [
    { sev: 'Critical' as const, title: 'Hardcoded API key', loc: 'src/config/payments.js:14' },
    { sev: 'High' as const, title: 'Possible SQL injection', loc: 'src/routes/users.js:42' },
    { sev: 'Medium' as const, title: 'Vulnerable dependency', loc: 'package.json:21' },
    { sev: 'Low' as const, title: 'Stack trace exposure', loc: 'src/middleware/errors.js:11' },
  ];
  return (
    <div className="sx-card relative min-w-0 max-w-full overflow-hidden transition-transform duration-300 sm:hover:-translate-y-0.5" aria-label="VibeGuard findings interface preview">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1E2C44] px-4 py-3.5 sm:px-5">
        <span className="flex items-center gap-2 text-sm font-semibold">
          <ScanSearch size={16} className="text-[#22D3EE]" aria-hidden /> VibeGuard scan
        </span>
        <span className="rounded-full border border-[#2B3D5C] bg-[#0D1423] px-2.5 py-1 text-[11px] font-medium text-[#94A3B8]">Findings overview</span>
      </div>
      <div aria-hidden className="h-0.5 overflow-hidden bg-[#1E2C44]">
        <div className="sx-bar-grow h-full w-1/3 animate-pulse bg-[#22D3EE]/80" />
      </div>
      <div className="relative min-w-0 px-4 py-4 sm:px-5">
        <p className="overflow-x-auto font-mono text-[11px] break-all whitespace-nowrap text-[#94A3B8] sm:text-xs">github.com/example/task-manager-api · main</p>
        <div className="mt-4 space-y-2.5">
          {rows.map((r) => (
            <div key={r.loc} className="flex min-w-0 items-center justify-between gap-2.5 rounded-[10px] border border-[#1E2C44] bg-[#0D1423] px-3 py-3 transition-colors hover:border-[#2B3D5C] sm:gap-3 sm:px-3.5">
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium break-words">{r.title}</p>
                <p className="font-mono text-[11px] break-all text-[#5B6B85]">{r.loc}</p>
              </div>
              <span className="shrink-0"><SeverityBadge severity={r.sev} /></span>
            </div>
          ))}
        </div>
        <div className="mt-4 flex min-w-0 items-start gap-2 rounded-[10px] border border-cyan-500/30 bg-cyan-500/8 px-3.5 py-3 text-[13px] leading-relaxed break-words text-cyan-100 sm:items-center">
          <Sparkles size={15} className="shrink-0 text-[#22D3EE]" aria-hidden />
          AI explanation ready: rotate the exposed key and move it to an environment variable.
        </div>
      </div>
    </div>
  );
}

export function Landing() {
  const scrollTo = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  // Arriving from another public page via Features / How It Works in the
  // shared navigation: scroll to the requested section once mounted.
  useEffect(() => {
    let target: string | null = null;
    try {
      target = sessionStorage.getItem(SCROLL_TARGET_KEY);
      if (target) sessionStorage.removeItem(SCROLL_TARGET_KEY);
    } catch { /* private mode */ }
    if (target) {
      const t = window.setTimeout(() => scrollTo(target as string), 60);
      return () => window.clearTimeout(t);
    }
  }, []);
  return (
    <div className="sx-page-enter min-w-0">
      <main>
        {/* Hero */}
        <section className="sx-ambient relative overflow-hidden">
          <div className="sx-grid-bg pointer-events-none absolute inset-0" aria-hidden />
          <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 pt-12 pb-16 sm:px-6 sm:pt-16 sm:pb-20 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12 lg:pt-24 [&>*]:min-w-0">
            <Reveal className="min-w-0">
              <p className="inline-flex max-w-full flex-wrap items-center gap-2 rounded-full border border-[#2B3D5C] bg-[#0D1423] px-3.5 py-1.5 text-xs font-medium text-[#94A3B8]">
                <span className="sx-pulse-dot h-2 w-2 rounded-full bg-[#22D3EE]" aria-hidden />
                VibeGuard · source-code security scanner
              </p>
              <h1 className="sx-display mt-6 break-words">Build with AI.<br />Ship with <span className="text-[#22D3EE]">Confidence.</span></h1>
              <p className="mt-6 max-w-xl text-base leading-relaxed break-words text-[#94A3B8] sm:text-lg">
                Find security weaknesses before they reach production. Analyze your code, detect
                exposed secrets, and understand vulnerabilities with AI-assisted security guidance.
              </p>
              <div className="mt-8 flex flex-col gap-3 min-[430px]:flex-row min-[430px]:flex-wrap">
                <LinkButton to="/login?tab=register" className="min-h-12 w-full px-6 py-3.5 text-base min-[430px]:w-auto">
                  Start a Security Scan <ArrowRight size={17} aria-hidden />
                </LinkButton>
                <Button variant="secondary" className="min-h-12 w-full px-6 py-3.5 text-base min-[430px]:w-auto" onClick={() => scrollTo('how')}>
                  Explore VibeGuard
                </Button>
              </div>
              <ul className="mt-8 flex flex-col gap-x-6 gap-y-2 text-sm text-[#94A3B8] min-[430px]:flex-row min-[430px]:flex-wrap">
                {['Evidence-backed findings', 'Authorized repos only', 'No code execution'].map((t) => (
                  <li key={t} className="flex items-center gap-2">
                    <CheckCircle2 size={15} className="text-emerald-400" aria-hidden /> {t}
                  </li>
                ))}
              </ul>
            </Reveal>
            <Reveal delay={120} className="min-w-0"><HeroVisual /></Reveal>
          </div>
        </section>

        {/* Capabilities */}
        <section id="features" className="mx-auto max-w-7xl scroll-mt-24 px-4 py-12 sm:px-6 sm:py-16">
          <p className="text-xs font-bold tracking-[0.2em] text-[#22D3EE] uppercase">Capabilities</p>
          <h2 className="sx-h1 mt-3 max-w-2xl break-words">Real scanners detect. AI helps you understand.</h2>
          <p className="mt-3 max-w-2xl leading-relaxed text-[#94A3B8]">
            Detection is performed by security analysis tools and deterministic rules. AI is used
            only to explain findings and suggest remediation — it never invents vulnerabilities.
          </p>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 xl:grid-cols-4 [&>*]:min-w-0">
            {CAPABILITIES.map((c, i) => (
              <Reveal key={c.title} delay={i * 60} className="h-full">
              <article className="sx-card sx-card-hover h-full min-w-0 p-5 transition-transform duration-300 sm:p-6 sm:hover:-translate-y-1">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#2B3D5C] bg-[#0D1423] text-[#22D3EE]">
                  <c.icon size={20} aria-hidden />
                </div>
                <h3 className="mt-4 font-semibold">{c.title}</h3>
                <p className="mt-2 text-sm leading-relaxed break-words text-[#94A3B8]">{c.body}</p>
              </article>
              </Reveal>
            ))}
          </div>
        </section>

        {/* How it works */}
        <section id="how" className="border-y border-[#1E2C44] bg-[#0D1423]/60">
          <div className="mx-auto max-w-7xl scroll-mt-24 px-4 py-12 sm:px-6 sm:py-16">
            <Reveal><p className="text-xs font-bold tracking-[0.2em] text-[#22D3EE] uppercase">How It Works</p>
            <h2 className="sx-h1 mt-3 break-words">From repository URL to remediation</h2></Reveal>
            <ol className="mt-10 grid gap-4 md:grid-cols-2 xl:grid-cols-4 [&>*]:min-w-0">
              {STEPS.map((s, i) => (
                <li key={s.title} className="sx-card sx-card-hover relative min-w-0 p-5 transition-transform duration-300 sm:p-6 sm:hover:-translate-y-1">
                  <span className="absolute top-5 right-6 font-mono text-sm font-bold text-[#2B3D5C]" aria-hidden>
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#3B82F6]/15 text-[#60A5FA]">
                    <s.icon size={20} aria-hidden />
                  </div>
                  <h3 className="mt-4 font-semibold break-words">{s.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed break-words text-[#94A3B8]">{s.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Showcase + Why */}
        <section className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-2 lg:gap-12 [&>*]:min-w-0">
          <Reveal className="min-w-0"><div className="sx-card min-w-0 overflow-hidden transition-transform duration-300 sm:hover:-translate-y-0.5" aria-label="Security report structure preview">
            <div className="border-b border-[#1E2C44] px-5 py-3.5">
              <span className="flex items-center gap-2 text-sm font-semibold">
                <FileSearch size={16} className="text-[#22D3EE]" aria-hidden /> Security report
              </span>
            </div>
            <dl className="space-y-4 px-4 py-5 text-sm sm:px-5">
              {[
                ['Executive summary', 'What was scanned, what was found, what to fix first.'],
                ['Severity & category breakdown', 'Critical to informational, grouped by weakness type.'],
                ['Evidence & remediation', 'Redacted scanner evidence with step-by-step fixes.'],
                ['Checks performed — and not performed', 'Coverage limits stated plainly. No silent gaps.'],
                ['Limitations', 'What a static scan cannot prove, in writing.'],
              ].map(([t, b]) => (
                <div key={t} className="flex gap-3">
                  <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-emerald-400" aria-hidden />
                  <div className="min-w-0 flex-1"><dt className="font-medium break-words">{t}</dt><dd className="mt-0.5 break-words text-[#94A3B8]">{b}</dd></div>
                </div>
              ))}
            </dl>
          </div></Reveal>
          <Reveal delay={60} className="min-w-0">
            <p className="text-xs font-bold tracking-[0.2em] text-[#22D3EE] uppercase">Why SHIELD-X</p>
            <h2 className="sx-h1 mt-3 break-words">Security reports developers can actually act on</h2>
            <ul className="mt-8 space-y-5">
              {[
                ['Developer-friendly insights', 'Severity, confidence, exact file and line — prioritized so the most dangerous issues come first.'],
                ['Evidence-backed detection', 'Every finding links to scanner evidence with secrets redacted. No evidence, no claim.'],
                ['Understandable remediation', 'Plain-language explanations, impact, secure-code examples, and how to verify each fix.'],
                ['Security-conscious handling', 'Authorized repositories only, isolated processing, untrusted code is never executed by default.'],
              ].map(([t, b]) => (
                <li key={t} className="flex gap-3.5">
                  <CheckCircle2 size={19} className="mt-0.5 shrink-0 text-emerald-400" aria-hidden />
                  <span className="min-w-0 flex-1 break-words"><strong className="font-semibold">{t}.</strong>{' '}
                    <span className="text-[#94A3B8]">{b}</span></span>
                </li>
              ))}
            </ul>
          </Reveal>
        </section>

        {/* Privacy & security */}
        <section id="security" className="border-y border-[#1E2C44] bg-[#0D1423]/60">
          <div className="mx-auto max-w-7xl scroll-mt-24 px-4 py-12 sm:px-6 sm:py-16">
            <Reveal><p className="flex items-center gap-2 text-xs font-bold tracking-[0.2em] text-[#22D3EE] uppercase">
              <Lock size={14} aria-hidden /> Privacy &amp; Security
            </p>
            <h2 className="sx-h1 mt-3 max-w-2xl break-words">Your code is treated as sensitive — because it is</h2></Reveal>
            <div className="mt-10 grid gap-4 md:grid-cols-2 xl:grid-cols-4 [&>*]:min-w-0">
              {[
                ['Authorized scanning only', 'You confirm ownership or explicit permission before any repository is scanned.'],
                ['Secure credential handling', 'Never paste personal access tokens into the URL field. Private access uses secure authorization only.'],
                ['Source-code privacy', 'Repositories are processed in isolated environments; secrets are redacted from evidence and logs.'],
                ['AI data minimization', 'AI receives only the finding context needed to explain it — not your whole codebase or credentials.'],
              ].map(([t, b], i) => (
                <Reveal key={t} delay={i * 60} className="h-full">
                <article className="sx-card sx-card-hover h-full min-w-0 p-5 transition-transform duration-300 sm:p-6 sm:hover:-translate-y-1">
                  <h3 className="font-semibold break-words">{t}</h3>
                  <p className="mt-2 text-sm leading-relaxed break-words text-[#94A3B8]">{b}</p>
                </article>
                </Reveal>
              ))}
            </div>
            <p className="mt-8 max-w-3xl text-sm leading-relaxed text-[#94A3B8]">
              Honest limits: SHIELD-X is a security-assistance platform. It does not guarantee that
              an application is completely secure, and its results are not a replacement for a
              professional security audit.
            </p>
          </div>
        </section>

        {/* Final CTA */}
        <section className="sx-ambient relative overflow-hidden">
          <Reveal className="mx-auto max-w-4xl px-4 py-14 text-center sm:px-6 sm:py-20">
            <h2 className="sx-display break-words">Scan before you ship.</h2>
            <p className="mx-auto mt-5 max-w-xl leading-relaxed text-[#94A3B8]">
              Connect an authorized repository and see what VibeGuard finds — with explanations
              you can act on the same day.
            </p>
            <LinkButton to="/login?tab=register" className="mt-8 min-h-12 w-full px-7 py-3.5 text-base min-[430px]:w-auto">
              Start a Security Scan <ArrowRight size={17} aria-hidden />
            </LinkButton>
          </Reveal>
        </section>
      </main>

    </div>
  );
}
