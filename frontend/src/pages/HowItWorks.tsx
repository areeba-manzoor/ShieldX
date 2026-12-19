import {
  ArrowRight, Bug, FileBarChart2, GitBranch, ScanSearch, ShieldCheck, Sparkles,
  type LucideIcon,
} from 'lucide-react';
import { LinkButton } from '../components/ui';
import { Reveal } from '../components/motion';
import { FinalCta, PublicHero } from '../components/public';

/**
 * Dedicated How It Works page (#/how-it-works): the complete six-step
 * workflow as a visual timeline. Live scan processing is synchronous; this
 * page describes the available request and result flow, not live stages.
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
    body: 'Sign in and submit a public GitHub repository URL you own or have explicit permission to scan. The current backend does not accept private repositories or ZIP uploads.',
    detail: 'Only scan repositories you are authorized to assess.',
  },
  {
    icon: ShieldCheck, title: 'Validate Repository', actor: 'Platform',
    body: 'The backend accepts public github.com HTTPS repository URLs and retrieves the repository default branch for scanning.',
    detail: 'Private repository access and branch selection are not currently supported.',
  },
  {
    icon: ScanSearch, title: 'Security Analysis', actor: 'Scanners',
    body: 'The synchronous scan runs Semgrep and Gitleaks; npm audit runs when a root package-lock.json is present and is otherwise skipped.',
    detail: 'The API does not provide live scanner-stage updates. Skipped scanners are not completed checks.',
  },
  {
    icon: Bug, title: 'Review Findings', actor: 'Platform',
    body: 'Returned findings include scanner data such as severity, title, description and recommendation, with file and line when available.',
    detail: 'Category, confidence and code evidence are not stored in the live finding response.',
  },
  {
    icon: Sparkles, title: 'AI-Assisted Explanations', actor: 'AI',
    body: 'The scan report may include AI explanation, impact and remediation content associated with scanner findings.',
    detail: 'AI content is shown separately from the original scanner finding when its mapping is unambiguous.',
  },
  {
    icon: FileBarChart2, title: 'Reports and Remediation', actor: 'You',
    body: 'Review the returned findings and report, then use scan history and the frontend comparison view to inspect available completed scans.',
    detail: 'The backend does not expose a re-scan endpoint or verified-fix results.',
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
        title={<>From repository URL to <span className="text-[#22D3EE]">scan results</span></>}
        body="Submit a supported public GitHub repository and review the completed scan results. Processing is synchronous; live pipeline progress and verified-fix results are not available."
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
                Scanner results are returned with the metadata the backend stores,
                including descriptions and recommendations when available.
              </p>
            </div>
            <div className="sx-card min-w-0 p-5 sm:p-6">
              <h2 className="flex items-center gap-2.5 font-bold">
                <Sparkles size={18} className="shrink-0 text-[#22D3EE]" aria-hidden /> What AI does
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed break-words text-[#94A3B8]">
                AI report content can explain a scanner finding and offer impact or
                remediation guidance when returned by the backend.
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
        body="Start with an authorized public GitHub repository URL and review the completed scan results."
        secondaryLabel="Explore Features"
        secondaryTo="/features"
      />
    </div>
  );
}
