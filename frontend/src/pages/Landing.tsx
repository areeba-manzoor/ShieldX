import {
  ArrowRight, Bug, CheckCircle2, FileSearch, GitBranch, ScanSearch, ShieldCheck, Sparkles,
} from 'lucide-react';
import { LinkButton, SeverityBadge } from '../components/ui';
import { Reveal } from '../components/motion';
import { FinalCta } from '../components/public';

/**
 * Home is a short, premium landing page only: hero, a brief value
 * proposition, four capability highlights linking to the dedicated
 * Features page, a compact workflow preview linking to How It Works,
 * and a final call to action. Detailed explanations live on
 * #/features, #/how-it-works and #/about — nothing is repeated here.
 */
const HIGHLIGHTS = [
  { icon: FileSearch, title: 'Source Code Security Analysis', body: 'Real scanner rules inspect your code for known vulnerability patterns.' },
  { icon: Bug, title: 'Evidence-Based Findings', body: 'Every finding carries its rule, file, line and redacted evidence.' },
  { icon: Sparkles, title: 'AI-Assisted Explanations', body: 'AI explains scanner findings in plain language — it never invents them.' },
  { icon: ShieldCheck, title: 'Remediation Guidance', body: 'Step-by-step fixes, verified by a follow-up scan.' },
];

const WORKFLOW_PREVIEW = [
  { icon: GitBranch, label: 'Connect repository' },
  { icon: ScanSearch, label: 'Security analysis' },
  { icon: Bug, label: 'Review findings' },
  { icon: ShieldCheck, label: 'Fix & re-scan' },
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
  return (
    <div className="sx-page-enter min-w-0">
      {/* Hero */}
      <section className="sx-ambient relative overflow-hidden">
        <div className="sx-grid-bg pointer-events-none absolute inset-0" aria-hidden />
        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 pt-12 pb-10 sm:px-6 sm:pt-16 sm:pb-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12 lg:pt-20 [&>*]:min-w-0">
          <Reveal className="min-w-0">
            <p className="inline-flex max-w-full flex-wrap items-center gap-2 rounded-full border border-[#2B3D5C] bg-[#0D1423] px-3.5 py-1.5 text-xs font-medium text-[#94A3B8]">
              <span className="sx-pulse-dot h-2 w-2 rounded-full bg-[#22D3EE]" aria-hidden />
              VibeGuard · source-code security scanner
            </p>
            <h1 className="sx-display mt-6 break-words">Build with AI.<br />Ship with <span className="text-[#22D3EE]">Confidence.</span></h1>
            <p className="mt-6 max-w-xl text-base leading-relaxed break-words text-[#94A3B8] sm:text-lg">
              SHIELD-X finds security weaknesses in your code before they reach production —
              with evidence-backed findings and AI-assisted guidance you can act on.
            </p>
            <div className="mt-8 flex flex-col gap-3 min-[430px]:flex-row min-[430px]:flex-wrap">
              <LinkButton to="/login?tab=register" className="min-h-12 w-full px-6 py-3.5 text-base min-[430px]:w-auto">
                Get Started <ArrowRight size={17} aria-hidden />
              </LinkButton>
              <LinkButton to="/features" variant="secondary" className="min-h-12 w-full px-6 py-3.5 text-base min-[430px]:w-auto">
                Explore Features
              </LinkButton>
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

      {/* Short value proposition */}
      <section className="mx-auto max-w-7xl min-w-0 px-4 py-8 sm:px-6 sm:py-10">
        <Reveal className="mx-auto max-w-3xl text-center">
          <p className="text-xs font-bold tracking-[0.2em] text-[#22D3EE] uppercase">Why SHIELD-X</p>
          <h2 className="sx-h1 mt-3 break-words">Real scanners detect. AI helps you understand.</h2>
          <p className="mt-4 leading-relaxed break-words text-[#94A3B8]">
            A finding you cannot understand is a finding you cannot fix. SHIELD-X pairs real
            security analysis with plain-language explanations, so weaknesses in authorized
            repositories become clear, prioritized and fixable — before deployment.
          </p>
        </Reveal>
      </section>

      {/* Featured capabilities preview — detail lives on #/features */}
      <section className="mx-auto max-w-7xl min-w-0 px-4 pb-10 sm:px-6 sm:pb-12" aria-label="Featured capabilities">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <Reveal>
            <p className="text-xs font-bold tracking-[0.2em] text-[#22D3EE] uppercase">Featured Capabilities</p>
            <h2 className="sx-h1 mt-3 break-words">Built for developers who ship fast</h2>
          </Reveal>
          <a href="#/features" className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-[#22D3EE] transition duration-150 hover:text-white">
            All features <ArrowRight size={15} aria-hidden />
          </a>
        </div>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4 [&>*]:min-w-0">
          {HIGHLIGHTS.map((c, i) => (
            <Reveal key={c.title} delay={i * 60} className="h-full">
              <a href="#/features" aria-label={`${c.title} — see all features`}
                className="sx-card sx-card-hover group block h-full min-w-0 p-5 transition-transform duration-300 sm:p-6 sm:hover:-translate-y-1">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#2B3D5C] bg-[#0D1423] text-[#22D3EE]">
                  <c.icon size={20} aria-hidden />
                </div>
                <h3 className="mt-4 font-semibold break-words">{c.title}</h3>
                <p className="mt-2 text-sm leading-relaxed break-words text-[#94A3B8]">{c.body}</p>
                <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-[#22D3EE] transition duration-150 group-hover:text-white">
                  Learn more <ArrowRight size={14} aria-hidden />
                </span>
              </a>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Compact workflow preview — full process lives on #/how-it-works */}
      <section className="border-y border-[#1E2C44] bg-[#0D1423]/60" aria-label="Workflow preview">
        <div className="mx-auto max-w-7xl min-w-0 px-4 py-10 sm:px-6 sm:py-12">
          <Reveal className="text-center">
            <p className="text-xs font-bold tracking-[0.2em] text-[#22D3EE] uppercase">How It Works</p>
            <h2 className="sx-h1 mt-3 break-words">From repository URL to remediation</h2>
          </Reveal>
          <ol className="relative mx-auto mt-10 grid max-w-4xl grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4 [&>*]:min-w-0">
            <span aria-hidden className="absolute top-7 right-[12%] left-[12%] hidden h-px bg-gradient-to-r from-[#3B82F6]/50 via-[#2B3D5C] to-[#22D3EE]/50 md:block" />
            {WORKFLOW_PREVIEW.map((s, i) => (
              <li key={s.label} className="relative flex min-w-0 flex-col items-center text-center">
                <Reveal delay={i * 70} className="flex flex-col items-center">
                  <div className="relative z-10 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#2B3D5C] bg-[#0D1423] text-[#22D3EE]">
                    <s.icon size={22} aria-hidden />
                  </div>
                  <p className="mt-3 font-mono text-[11px] font-bold text-[#5B6B85]" aria-hidden>{String(i + 1).padStart(2, '0')}</p>
                  <p className="mt-1 text-sm font-semibold break-words">{s.label}</p>
                </Reveal>
              </li>
            ))}
          </ol>
          <Reveal className="mt-10 text-center">
            <LinkButton to="/how-it-works" variant="secondary" className="min-h-12 px-6 py-3.5 text-base">
              See the Full Workflow <ArrowRight size={16} aria-hidden />
            </LinkButton>
          </Reveal>
        </div>
      </section>

      <FinalCta
        title="Scan before you ship."
        body="Connect an authorized repository and see what VibeGuard finds — or explore the platform first."
        secondaryLabel="Explore Features"
        secondaryTo="/features"
      />
    </div>
  );
}
