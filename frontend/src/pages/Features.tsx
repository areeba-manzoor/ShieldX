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
    points: ['Static analysis with established rule sets', 'Gitleaks secret detection results', 'Dependency checks when a supported lockfile is present'],
  },
  {
    icon: GitBranch, visual: 'repo',
    title: 'Repository-Based Security Scanning',
    what: 'You submit a public GitHub repository URL you own or are authorized to scan. The backend retrieves the default branch and runs the configured scanners synchronously.',
    value: 'No ZIP uploads or pasted tokens. The current backend supports public GitHub repositories only.',
    points: ['Public github.com HTTPS URLs only', 'Private repositories are not supported', 'Scan results return after processing; no live stage updates'],
  },
  {
    icon: Bug, visual: 'evidence',
    title: 'Scanner-Reported Findings',
    what: 'Normalized findings include scanner, rule, severity, description, recommendation, and file/line when provided. The findings table does not store confidence or category; scanner report JSON may contain additional output.',
    value: 'You can inspect the original scanner description and available location without presenting missing fields as known.',
    points: ['Scanner description and available location', 'Severity and rule metadata when provided', 'Additional scanner output is retained in report JSON'],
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
    what: 'The scan report may return AI explanation and impact content for scanner findings. This advisory content is displayed separately from the original scanner result.',
    value: 'Beginners and solo developers understand findings without needing a security specialist to translate them.',
    points: ['Plain-language impact explanation', 'Selected finding fields sent to AI with pattern-based redaction', 'Detection stays with real scanners'],
  },
  {
    icon: Wrench, visual: 'fix',
    title: 'Remediation Recommendations',
    what: 'Findings can include a scanner recommendation and, when matched from the report JSON, a separate AI explanation, impact, and remediation. The backend does not provide verification results.',
    value: 'The source scanner result remains distinguishable from advisory AI text.',
    points: ['Original scanner recommendation', 'AI guidance is shown only when returned and matched', 'Follow-up verification and re-scan are not exposed by the current API'],
  },
  {
    icon: ListChecks, visual: 'manage',
    title: 'Security Findings Management',
    what: 'Findings live in one workspace with search, severity, status, project and scan filters, sorting and pagination. Category and confidence filters are unavailable for live API data because those fields are not stored.',
    value: 'Large scans stay manageable, and nothing important gets lost in a raw scanner output file.',
    points: ['Search, filter and sort findings', 'Detail view with original scanner data and available AI guidance', 'Finding status updates are not exposed by the current API'],
  },
  {
    icon: FileBarChart2, visual: 'report',
    title: 'Scan History and Reports',
    what: 'Scan history and the returned report are available in the dashboard. The frontend can compare available completed scans, but the backend does not expose re-scan or fix-verification operations.',
    value: 'Review returned scan data and print or save the report.',
    points: ['Scan history from the backend', 'Comparison derived from available completed scan records', 'Print / save-as-PDF report'],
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
        {kind === 'evidence' && <span className="rounded-full border border-[#2B3D5C] bg-[#0D1423] px-3 py-1 font-mono text-[11px] text-[#94A3B8]">scanner · rule · location</span>}
        {kind === 'ai' && <span className="rounded-full border border-cyan-500/30 bg-cyan-500/8 px-3 py-1 text-[11px] font-medium text-cyan-100">Scanners detect · AI explains</span>}
        {kind === 'fix' && <span className="rounded-full border border-[#2B3D5C] bg-[#0D1423] px-3 py-1 text-[11px] text-[#94A3B8]">Scanner data + AI guidance</span>}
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
        body="SHIELD-X is an AI-assisted application security platform, currently a prototype. It scans supported public GitHub repositories and presents returned scanner findings with any matched AI guidance."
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
        body="Connect an authorized public GitHub repository and review the completed scan results."
        secondaryLabel="How It Works"
        secondaryTo="/how-it-works"
      />
    </div>
  );
}
