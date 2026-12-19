import {
  ArrowRight, Bug, FileSearch, FileBarChart2, Gauge, GitBranch, ListChecks,
  ShieldCheck, Sparkles, Wrench, type LucideIcon,
} from 'lucide-react';
import { LinkButton, SeverityBadge } from '../components/ui';
import { Reveal } from '../components/motion';
import { FinalCta, PublicHero } from '../components/public';

/**
 * Dedicated Features page (#/features): the detailed explanation of every
 * SHIELD-X capability. Home only previews highlights and links here.
 * Copy stays inside the actual project scope — SHIELD-X is a hackathon
 * prototype, scanners detect and AI explains, and nothing here claims a
 * capability is more finished than it is.
 */
interface Feature {
  icon: LucideIcon;
  title: string;
  what: string;
  value: string;
  points: string[];
  visual: 'code' | 'repo' | 'evidence' | 'severity' | 'ai' | 'fix' | 'manage' | 'report';
}

const FEATURES: Feature[] = [
  {
    icon: FileSearch, visual: 'code',
    title: 'Source Code Security Analysis',
    what: 'Established scanner rules inspect your source code for injection flaws, weak authentication, unsafe file handling, exposed secrets and insecure configuration — the weaknesses that commonly ship with fast, AI-assisted development.',
    value: 'You catch real, known vulnerability patterns before deployment instead of discovering them after an incident.',
    points: ['Static analysis with established rule sets', 'Exposed-secret detection with redacted evidence', 'Dependency checks for supported projects'],
  },
  {
    icon: GitBranch, visual: 'repo',
    title: 'Repository-Based Security Scanning',
    what: 'You submit a Git repository URL you own or are authorized to scan. The repository is validated and cloned into an isolated environment — your code is analyzed, never executed.',
    value: 'No ZIP uploads, no pasted tokens, no local setup. One authorized URL is all a scan needs.',
    points: ['Authorized repositories only', 'Strict URL validation, tokens never accepted in the URL', 'Isolated analysis, repository code is not run'],
  },
  {
    icon: Bug, visual: 'evidence',
    title: 'Evidence-Based Vulnerability Detection',
    what: 'Every finding is produced by a real scanner and carries its rule, category, exact file and line, and redacted evidence. If there is no scanner evidence, SHIELD-X makes no claim.',
    value: 'You can open the exact line, see why it was flagged, and trust that findings are not invented.',
    points: ['Rule, file and line on every finding', 'Secrets redacted from stored evidence', 'No evidence, no claim'],
  },
  {
    icon: Gauge, visual: 'severity',
    title: 'Severity Classification',
    what: 'Findings are classified from Critical to Informational, so a hardcoded production key never looks the same as a minor hardening suggestion.',
    value: 'You fix what matters most first, instead of working through an undifferentiated list.',
    points: ['Critical, High, Medium, Low, Informational', 'Consistent severity across every scan', 'Dashboard severity overview at a glance'],
  },
  {
    icon: Sparkles, visual: 'ai',
    title: 'AI-Assisted Finding Explanations',
    what: 'AI explains each scanner finding in plain language — what it is, why it matters, and what could happen if it is exploited. The AI works from minimal, redacted finding context and never invents vulnerabilities or evidence.',
    value: 'Beginners and solo developers understand findings without needing a security specialist to translate them.',
    points: ['Plain-language impact explanation', 'Minimal, redacted context sent to AI', 'Detection stays with real scanners'],
  },
  {
    icon: Wrench, visual: 'fix',
    title: 'Remediation Recommendations',
    what: 'Each finding comes with step-by-step fix guidance and secure-code direction, plus how to verify the fix. A finding counts as resolved only when a follow-up scan no longer detects it.',
    value: 'You know exactly what to change — and you can prove the issue is actually gone.',
    points: ['Step-by-step fix guidance', 'Secure-code direction, not just warnings', 'Re-scan verification before anything is marked resolved'],
  },
  {
    icon: ListChecks, visual: 'manage',
    title: 'Security Findings Management',
    what: 'All findings live in one workspace with search, severity and category filters, sorting and pagination, and a detail view for every issue.',
    value: 'Large scans stay manageable, and nothing important gets lost in a raw scanner output file.',
    points: ['Search, filter and sort findings', 'Detail view with evidence and guidance', 'Track open and resolved issues across scans'],
  },
  {
    icon: FileBarChart2, visual: 'report',
    title: 'Scan History and Reports',
    what: 'Every scan is kept in your history, scans can be compared to see what is new, still present or resolved, and each scan produces a structured security report you can print or save as PDF.',
    value: 'You can show progress over time and share a clear report with your team.',
    points: ['Full scan history with comparison', 'Checks performed — and not performed — stated honestly', 'Print / save-as-PDF report'],
  },
];

function FeatureVisual({ kind, icon: Icon }: { kind: Feature['visual']; icon: LucideIcon }) {
  return (
    <div className="sx-card relative flex min-h-44 min-w-0 flex-col items-center justify-center gap-4 overflow-hidden p-6" aria-hidden>
      <div className="sx-grid-bg pointer-events-none absolute inset-0 opacity-60" />
      <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl border border-[#2B3D5C] bg-[#0D1423] text-[#22D3EE]">
        <Icon size={30} />
      </div>
      <div className="relative flex max-w-full flex-wrap items-center justify-center gap-2">
        {kind === 'severity' && (<>
          <SeverityBadge severity="Critical" /><SeverityBadge severity="High" />
          <SeverityBadge severity="Medium" /><SeverityBadge severity="Low" />
        </>)}
        {kind === 'code' && <span className="rounded-full border border-[#2B3D5C] bg-[#0D1423] px-3 py-1 font-mono text-[11px] text-[#94A3B8]">src/ · rules · dependencies</span>}
        {kind === 'repo' && <span className="max-w-full truncate rounded-full border border-[#2B3D5C] bg-[#0D1423] px-3 py-1 font-mono text-[11px] text-[#94A3B8]">github.com/you/your-repo</span>}
        {kind === 'evidence' && <span className="rounded-full border border-[#2B3D5C] bg-[#0D1423] px-3 py-1 font-mono text-[11px] text-[#94A3B8]">file · line · rule · evidence</span>}
        {kind === 'ai' && <span className="rounded-full border border-cyan-500/30 bg-cyan-500/8 px-3 py-1 text-[11px] font-medium text-cyan-100">Scanners detect · AI explains</span>}
        {kind === 'fix' && <span className="rounded-full border border-[#2B3D5C] bg-[#0D1423] px-3 py-1 text-[11px] text-[#94A3B8]">Fix → re-scan → verified</span>}
        {kind === 'manage' && <span className="rounded-full border border-[#2B3D5C] bg-[#0D1423] px-3 py-1 text-[11px] text-[#94A3B8]">Search · filter · sort</span>}
        {kind === 'report' && <span className="rounded-full border border-[#2B3D5C] bg-[#0D1423] px-3 py-1 text-[11px] text-[#94A3B8]">History · compare · report</span>}
      </div>
    </div>
  );
}

export function Features() {
  return (
    <div className="sx-page-enter min-w-0">
      <PublicHero
        eyebrow="Features"
        title={<>Everything SHIELD-X does, <span className="text-[#22D3EE]">in detail</span></>}
        body="SHIELD-X is an AI-assisted application security platform, currently a hackathon prototype. Its scanner, VibeGuard, analyzes authorized Git repositories with real security tools — and AI explains every finding so developers can act on it. Here is each capability, honestly scoped."
      >
        <div className="flex flex-col gap-3 min-[430px]:flex-row min-[430px]:flex-wrap">
          <LinkButton to="/login?tab=register" className="min-h-12 w-full px-6 py-3.5 text-base min-[430px]:w-auto">
            Get Started <ArrowRight size={17} aria-hidden />
          </LinkButton>
          <LinkButton to="/how-it-works" variant="secondary" className="min-h-12 w-full px-6 py-3.5 text-base min-[430px]:w-auto">
            See How It Works
          </LinkButton>
        </div>
      </PublicHero>

      <section className="mx-auto max-w-7xl min-w-0 px-4 py-12 sm:px-6 sm:py-16" aria-label="SHIELD-X features">
        <div className="flex flex-col gap-12 sm:gap-16">
          {FEATURES.map((f, i) => (
            <Reveal key={f.title}>
              <article className={`grid min-w-0 items-center gap-6 lg:grid-cols-2 lg:gap-12 [&>*]:min-w-0 ${i % 2 === 1 ? 'lg:[&>*:first-child]:order-2' : ''}`}>
                <div className="min-w-0">
                  <p className="font-mono text-sm font-bold text-[#2B3D5C]" aria-hidden>{String(i + 1).padStart(2, '0')}</p>
                  <h2 className="sx-h1 mt-2 break-words">{f.title}</h2>
                  <p className="mt-4 leading-relaxed break-words text-[#94A3B8]">{f.what}</p>
                  <p className="mt-3 leading-relaxed break-words text-[#CBD5E1]">
                    <strong className="text-[#22D3EE]">Why it matters: </strong>{f.value}
                  </p>
                  <ul className="mt-5 space-y-2">
                    {f.points.map((p) => (
                      <li key={p} className="flex items-start gap-2.5 text-sm break-words text-[#94A3B8]">
                        <ShieldCheck size={15} className="mt-0.5 shrink-0 text-emerald-400" aria-hidden /> {p}
                      </li>
                    ))}
                  </ul>
                </div>
                <FeatureVisual kind={f.visual} icon={f.icon} />
              </article>
            </Reveal>
          ))}
        </div>

        <Reveal className="mx-auto mt-16 max-w-3xl">
          <div className="sx-card min-w-0 p-5 text-center sm:p-7">
            <h2 className="sx-h2">Honest scope</h2>
            <p className="mt-2.5 text-sm leading-relaxed break-words text-[#94A3B8]">
              SHIELD-X is a prototype built by a student team. It assists developers in finding
              and understanding weaknesses — it does not guarantee that an application is
              completely secure and does not replace a professional security audit.
            </p>
          </div>
        </Reveal>
      </section>

      <FinalCta
        title="See it on your own code."
        body="Connect an authorized repository and review evidence-backed findings with AI-assisted guidance."
        secondaryLabel="How It Works"
        secondaryTo="/how-it-works"
      />
    </div>
  );
}
