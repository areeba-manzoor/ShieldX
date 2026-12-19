import {
  ArrowRight, Bug, FileBarChart2, GitBranch, ScanSearch, ShieldCheck, Sparkles,
  type LucideIcon,
} from 'lucide-react';
import { LinkButton } from '../components/ui';
import { Reveal } from '../components/motion';
import { FinalCta, PublicHero } from '../components/public';

/**
 * Dedicated How It Works page (#/how-it-works): the complete six-step
 * workflow as a visual timeline. The scanner-vs-AI boundary is labelled on
 * every step — real scanners detect, AI only explains.
 */
interface Step {
  icon: LucideIcon;
  title: string;
  actor: 'You' | 'Platform' | 'Scanners' | 'AI';
  body: string;
  detail: string;
}

const STEPS: Step[] = [
  {
    icon: GitBranch, title: 'Connect Repository', actor: 'You',
    body: 'Sign in and submit a Git repository URL you own or have explicit permission to scan. That URL is the only submission method — no ZIP uploads, and you are never asked to paste a personal access token.',
    detail: 'Only scan repositories you are authorized to assess.',
  },
  {
    icon: ShieldCheck, title: 'Validate Repository', actor: 'Platform',
    body: 'The platform validates the URL format and checks whether the repository can be processed safely. Private repositories require secure provider authorization, and the code is cloned into an isolated environment.',
    detail: 'Repository content is treated as untrusted — scripts and hooks are not executed.',
  },
  {
    icon: ScanSearch, title: 'Security Analysis', actor: 'Scanners',
    body: 'Configured security scanners analyze the supported source code and security indicators: static code rules, exposed-secret detection and dependency checks for supported projects. This is where vulnerabilities are actually detected.',
    detail: 'Detection is done by real scanning tools — never by AI guessing.',
  },
  {
    icon: Bug, title: 'Review Findings', actor: 'Platform',
    body: 'Findings are normalized into one consistent format and organized by severity, category, evidence and exact file location, so you can see precisely what was flagged and where.',
    detail: 'Every finding carries its rule, file, line and redacted evidence.',
  },
  {
    icon: Sparkles, title: 'AI-Assisted Explanations', actor: 'AI',
    body: 'AI explains each actual scanner finding in plain language: what it is, its possible impact, and the recommended remediation. It works from minimal, redacted context and does not invent findings or evidence.',
    detail: 'AI explains scanner results — it does not independently detect vulnerabilities.',
  },
  {
    icon: FileBarChart2, title: 'Reports and Remediation', actor: 'You',
    body: 'Review the findings, apply the recommended fixes, and access the structured scan report. Then re-scan: a finding counts as resolved only when a follow-up scan no longer detects it.',
    detail: 'Scan history and comparison show what is new, still present, or resolved.',
  },
];

const ACTOR_CLS: Record<Step['actor'], string> = {
  You: 'border-blue-500/40 bg-blue-500/10 text-blue-200',
  Platform: 'border-slate-500/40 bg-slate-500/10 text-slate-200',
  Scanners: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200',
  AI: 'border-cyan-500/40 bg-cyan-500/10 text-cyan-100',
};

export function HowItWorks() {
  return (
    <div className="sx-page-enter min-w-0">
      <PublicHero
        eyebrow="How It Works"
        title={<>From repository URL to <span className="text-[#22D3EE]">verified fix</span></>}
        body="Six steps, with a clear boundary throughout: real security scanners detect vulnerabilities, and AI only helps you understand and remediate what the scanners found."
      >
        <div className="flex flex-col gap-3 min-[430px]:flex-row min-[430px]:flex-wrap">
          <LinkButton to="/login?tab=register" className="min-h-12 w-full px-6 py-3.5 text-base min-[430px]:w-auto">
            Get Started <ArrowRight size={17} aria-hidden />
          </LinkButton>
          <LinkButton to="/features" variant="secondary" className="min-h-12 w-full px-6 py-3.5 text-base min-[430px]:w-auto">
            Explore Features
          </LinkButton>
        </div>
      </PublicHero>

      <section className="mx-auto max-w-5xl min-w-0 px-4 py-12 sm:px-6 sm:py-16" aria-label="SHIELD-X workflow">
        <ol className="relative flex min-w-0 flex-col gap-8 sm:gap-10">
          {/* Timeline rail */}
          <span aria-hidden className="absolute top-2 bottom-2 left-[27px] w-px bg-gradient-to-b from-[#3B82F6]/60 via-[#2B3D5C] to-[#22D3EE]/60 sm:left-[31px]" />
          {STEPS.map((s, i) => (
            <li key={s.title} className="relative min-w-0">
              <Reveal delay={Math.min(i, 3) * 60}>
                <div className="flex min-w-0 items-start gap-4 sm:gap-6">
                  <div className="relative z-10 flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-2xl border border-[#2B3D5C] bg-[#0D1423] text-[#22D3EE] shadow-lg sm:h-16 sm:w-16">
                    <s.icon size={24} aria-hidden />
                    <span className="mt-0.5 font-mono text-[10px] font-bold text-[#5B6B85]" aria-hidden>
                      {String(i + 1).padStart(2, '0')}
                    </span>
                  </div>
                  <article className="sx-card sx-card-hover min-w-0 flex-1 p-5 transition-transform duration-300 sm:p-6 sm:hover:-translate-y-0.5">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                      <h2 className="text-lg font-bold break-words sm:text-xl">
                        <span className="sr-only">Step {i + 1}: </span>{s.title}
                      </h2>
                      <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold whitespace-nowrap ${ACTOR_CLS[s.actor]}`}>
                        {s.actor}
                      </span>
                    </div>
                    <p className="mt-3 leading-relaxed break-words text-[#94A3B8]">{s.body}</p>
                    <p className="mt-3 flex items-start gap-2 text-sm break-words text-[#CBD5E1]">
                      <ShieldCheck size={15} className="mt-0.5 shrink-0 text-emerald-400" aria-hidden />
                      {s.detail}
                    </p>
                  </article>
                </div>
              </Reveal>
            </li>
          ))}
        </ol>

        <Reveal className="mx-auto mt-14 max-w-3xl">
          <div className="grid min-w-0 gap-4 sm:grid-cols-2 [&>*]:min-w-0">
            <div className="sx-card min-w-0 p-5 sm:p-6">
              <h2 className="flex items-center gap-2.5 font-bold">
                <ScanSearch size={18} className="shrink-0 text-emerald-400" aria-hidden /> What scanners do
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed break-words text-[#94A3B8]">
                Detect. Every vulnerability SHIELD-X reports comes from a real security
                scanning tool, with rule-based evidence you can inspect.
              </p>
            </div>
            <div className="sx-card min-w-0 p-5 sm:p-6">
              <h2 className="flex items-center gap-2.5 font-bold">
                <Sparkles size={18} className="shrink-0 text-[#22D3EE]" aria-hidden /> What AI does
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed break-words text-[#94A3B8]">
                Explain. AI translates scanner findings into plain language — impact,
                remediation and verification — and never invents findings of its own.
              </p>
            </div>
          </div>
          <p className="mt-6 text-center text-sm leading-relaxed break-words text-[#94A3B8]">
            SHIELD-X is a hackathon prototype and a security-assistance platform. It does not
            guarantee that an application is completely secure.
          </p>
        </Reveal>
      </section>

      <FinalCta
        title="Ready to scan your repository?"
        body="Start with an authorized repository URL and review your first evidence-backed findings."
        secondaryLabel="Explore Features"
        secondaryTo="/features"
      />
    </div>
  );
}
