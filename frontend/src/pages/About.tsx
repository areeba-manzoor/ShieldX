import {
  ArrowRight, BookOpenCheck, CheckCircle2, FileSearch, FlaskConical, GitBranch, KeyRound, Lock,
  PackageSearch, ScanSearch, ShieldCheck, Sparkles, Target, TriangleAlert, Users,
} from 'lucide-react';
import { LinkButton } from '../components/ui';
import { Reveal } from '../components/motion';

const CAPABILITIES = [
  { icon: FileSearch, title: 'Static code analysis', body: 'Established scanner rules (such as Semgrep) inspect source code for injection flaws, weak authentication, unsafe file handling and insecure configuration.' },
  { icon: KeyRound, title: 'Exposed-secret detection', body: 'Gitleaks scans for secret-like values; report the stored scanner outcome and review scanner details before sharing reports.' },
  { icon: PackageSearch, title: 'Dependency checks', body: 'npm audit checks dependency data when the repository root contains package-lock.json; otherwise that scanner is reported as skipped.' },
  { icon: Sparkles, title: 'AI-assisted explanation', body: 'The scan report may include separate AI explanation, impact and remediation content for scanner findings.' },
];

const WORKFLOW = [
  'Sign in and submit a Git repository URL you own or are authorized to scan.',
  'The backend accepts public GitHub HTTPS repository URLs and retrieves the default branch.',
  'The scan request runs synchronously and returns after processing completes.',
  'ShieldX runs Semgrep and Gitleaks; npm audit runs only when a root package-lock.json is present.',
  'Scanner findings include the fields returned by the backend, such as severity, description, recommendation and optional location.',
  'The report may contain AI explanation, impact and remediation content associated with scanner findings.',
  'Scan results and reports are presented in the dashboard and scan detail views.',
  'Re-scan and verified-fix results are not available through the current backend API.',
];

const EVIDENCE = [
  {
    stat: '45%', source: 'Veracode, 2025 GenAI Code Security Report',
    body: 'In a controlled benchmark (80 coding tasks, four languages, 100+ models), 45% of generation tasks introduced a detectable known flaw. This is a benchmark result — not a claim that 45% of all real-world AI code is vulnerable.',
  },
  {
    stat: '1 in 5', source: 'Wiz Research, September 2025',
    body: 'Systemic security exposure was reported in one in five organizations in the examined vibe-coding research. The unit is organizations, not individual applications.',
  },
  {
    stat: '87.9%', source: 'Schreiber & Tippe, 2025',
    body: 'CodeQL analysis of 7,703 AI-attributed GitHub files found no identifiable CWE-mapped vulnerability in 87.9% of files. That does not prove those files are completely secure.',
  },
];

export function About() {
  return (
    <>
      <section className="sx-ambient relative overflow-hidden">
        <div className="sx-grid-bg pointer-events-none absolute inset-0" aria-hidden />
        <Reveal className="relative mx-auto max-w-7xl min-w-0 px-4 pt-12 pb-12 sm:px-6 sm:pt-16 sm:pb-14">
          <p className="text-xs font-bold tracking-[0.2em] text-[#22D3EE] uppercase">About SHIELD-X</p>
          <h1 className="sx-display mt-4 max-w-3xl break-words">Security scanning developers can actually understand</h1>
          <p className="mt-6 max-w-3xl text-base leading-relaxed break-words text-[#94A3B8] sm:text-lg">
            ShieldX scans supported public GitHub repositories with its configured security scanners
            and presents the resulting findings with any AI guidance returned in the scan report.
          </p>
          <div className="mt-8 flex flex-col gap-3 min-[430px]:flex-row min-[430px]:flex-wrap">
            <LinkButton to="/login?tab=register" className="min-h-12 w-full px-6 py-3 min-[430px]:w-auto">Start a Security Scan <ArrowRight size={16} aria-hidden /></LinkButton>
            <LinkButton to="/team" variant="secondary" className="min-h-12 w-full px-6 py-3 min-[430px]:w-auto"><Users size={16} aria-hidden /> Meet the Team</LinkButton>
          </div>
        </Reveal>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14" aria-label="Vision and audience">
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2 [&>*]:min-w-0">
          <article className="sx-card h-full min-w-0 p-5 sm:p-7">
            <h2 className="flex items-center gap-2.5 text-xl font-bold">
              <ShieldCheck size={20} className="text-[#22D3EE]" aria-hidden /> Our vision
            </h2>
            <p className="mt-3.5 leading-relaxed break-words text-[#94A3B8]">
              Traditional scanners produce technical reports that many developers — especially
              beginners — struggle to act on.               SHIELD-X presents findings from configured security scanners and may include
              separate AI-generated explanation, impact, and remediation when report generation
              succeeds. The application does not return fix-verification results. The goal is to
              make scanner output easier to review.
            </p>
          </article>
          <article className="sx-card h-full min-w-0 p-5 sm:p-7">
            <h2 className="flex items-center gap-2.5 text-xl font-bold">
              <Users size={20} className="text-[#22D3EE]" aria-hidden /> Who it is for
            </h2>
            <p className="mt-3.5 leading-relaxed break-words text-[#94A3B8]">
              The primary audience is beginner and solo developers who build supported web
              applications with AI coding tools. Findings come from configured scanners; AI
              report text is advisory and appears only when returned by the backend.
            </p>
          </article>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-10 sm:px-6 sm:pb-14" aria-label="Problem and objectives">
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2 [&>*]:min-w-0">
          <article className="sx-card h-full min-w-0 p-5 sm:p-7">
            <h2 className="flex items-center gap-2.5 text-xl font-bold">
              <TriangleAlert size={20} className="text-[#22D3EE]" aria-hidden /> The problem we solve
            </h2>
            <p className="mt-3.5 leading-relaxed break-words text-[#94A3B8]">
              AI coding tools let developers build applications faster than ever — but speed can
              ship hardcoded secrets, weak authentication, injection flaws and vulnerable
              dependencies straight to production. Traditional scanners often report these issues
              in dense technical language that beginners cannot act on, so findings get ignored.
              SHIELD-X aims to make scanner findings and available guidance easier to review.
            </p>
          </article>
          <article className="sx-card h-full min-w-0 p-5 sm:p-7">
            <h2 className="flex items-center gap-2.5 text-xl font-bold">
              <Target size={20} className="text-[#22D3EE]" aria-hidden /> Our objectives
            </h2>
            <ul className="mt-3.5 space-y-3 leading-relaxed break-words text-[#94A3B8]">
              <li>Make pre-deployment security scanning simple enough for beginner and solo developers.</li>
              <li>Present scanner findings separately from AI-generated advisory content.</li>
              <li>Show impact and remediation guidance only when returned by the backend.</li>
              <li>Report current product limitations, including unavailable re-scan and verification actions.</li>
              <li>Scan only public GitHub repositories that you are authorized to assess.</li>
            </ul>
          </article>
        </div>
      </section>

      <section className="border-y border-[#1E2C44] bg-[#0D1423]/60" aria-label="Capabilities">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14">
          <p className="text-xs font-bold tracking-[0.2em] text-[#22D3EE] uppercase">ShieldX Capabilities</p>
          <Reveal><h2 className="sx-h1 mt-3 break-words">What ShieldX scans</h2></Reveal>
          <div className="mt-9 grid grid-cols-1 gap-4 min-[560px]:grid-cols-2 xl:grid-cols-4 [&>*]:min-w-0">
            {CAPABILITIES.map((c) => (
              <Reveal key={c.title} delay={CAPABILITIES.indexOf(c) * 60} className="h-full"><article className="sx-card sx-card-hover h-full min-w-0 p-5 transition-transform duration-300 sm:p-6 sm:hover:-translate-y-1">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#2B3D5C] bg-[#0D1423] text-[#22D3EE]">
                  <c.icon size={20} aria-hidden />
                </div>
                <h3 className="mt-4 font-semibold">{c.title}</h3>
                <p className="mt-2 text-sm leading-relaxed break-words text-[#94A3B8]">{c.body}</p>
              </article></Reveal>
            ))}
          </div>
          <p className="mt-7 max-w-3xl text-sm leading-relaxed break-words text-[#94A3B8]">
            Coverage is reported honestly: every report lists the checks performed and the checks
            not performed. Scanner integrations are selected by project compatibility — a check is
            never claimed unless it actually ran.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14" aria-label="Workflow">
        <p className="flex items-center gap-2 text-xs font-bold tracking-[0.2em] text-[#22D3EE] uppercase">
          <GitBranch size={14} aria-hidden /> Workflow
        </p>
        <Reveal><h2 className="sx-h1 mt-3 break-words">From repository URL to scan results</h2></Reveal>
        <ol className="mt-9 grid grid-cols-1 gap-4 md:grid-cols-2 [&>*]:min-w-0">
          {WORKFLOW.map((step, i) => (
            <li key={step} className="sx-card flex min-w-0 gap-3.5 p-4 transition-transform duration-300 sm:gap-4 sm:p-5 sm:hover:-translate-y-0.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#3B82F6]/15 font-mono text-sm font-bold text-[#60A5FA]">
                {i + 1}
              </span>
              <p className="min-w-0 flex-1 leading-relaxed break-words text-[#CBD5E1]">{step}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-10 sm:px-6 sm:pb-14" aria-label="Security report">
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-2 lg:gap-12 [&>*]:min-w-0">
          <Reveal className="min-w-0">
            <p className="text-xs font-bold tracking-[0.2em] text-[#22D3EE] uppercase">The Report</p>
            <h2 className="sx-h1 mt-3 break-words">Security reports developers can actually act on</h2>
            <ul className="mt-7 space-y-5">
              {[
                ['Developer-friendly insights', 'Severity, scanner, rule, and file/line when those values are returned by the scanner.'],
                ['Original scanner details', 'Scanner descriptions and recommendations are kept separate from AI advisory text; code evidence is not stored.'],
                ['Understandable remediation', 'AI explanations, impact, and remediation are displayed only when returned and matched to a scanner finding.'],
                ['Honest coverage', 'Scanner completion and failure outcomes are shown from the stored report JSON.'],
              ].map(([t, b]) => (
                <li key={t} className="flex gap-3.5">
                  <CheckCircle2 size={19} className="mt-0.5 shrink-0 text-emerald-400" aria-hidden />
                  <span className="min-w-0 flex-1 break-words"><strong className="font-semibold">{t}.</strong>{' '}
                    <span className="text-[#94A3B8]">{b}</span></span>
                </li>
              ))}
            </ul>
          </Reveal>
          <Reveal delay={60} className="min-w-0">
            <div className="sx-card min-w-0 overflow-hidden" aria-label="Security report structure">
              <div className="border-b border-[#1E2C44] px-5 py-3.5">
                <span className="flex items-center gap-2 text-sm font-semibold">
                  <FileSearch size={16} className="text-[#22D3EE]" aria-hidden /> Security report structure
                </span>
              </div>
              <dl className="space-y-4 px-4 py-5 text-sm sm:px-5">
                {[
                  ['Executive summary', 'What was scanned, what was found, what to fix first.'],
                  ['Severity summary', 'Severity counts from the returned scan findings.'],
                  ['Scanner findings & AI guidance', 'Original scanner data is shown separately from any matched AI guidance.'],
                  ['Checks performed', 'Scanner outcomes returned by the backend report.'],
                  ['Limitations', 'What a static scan cannot prove, in writing.'],
                ].map(([t, b]) => (
                  <div key={t} className="flex gap-3">
                    <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-emerald-400" aria-hidden />
                    <div className="min-w-0 flex-1"><dt className="font-medium break-words">{t}</dt><dd className="mt-0.5 break-words text-[#94A3B8]">{b}</dd></div>
                  </div>
                ))}
              </dl>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="border-y border-[#1E2C44] bg-[#0D1423]/60" aria-label="Research evidence">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14">
          <p className="flex items-center gap-2 text-xs font-bold tracking-[0.2em] text-[#22D3EE] uppercase">
            <BookOpenCheck size={14} aria-hidden /> Why This Matters
          </p>
          <h2 className="sx-h1 mt-3 max-w-3xl break-words">AI-generated code can contain weaknesses — it is not automatically insecure</h2>
          <div className="mt-9 grid grid-cols-1 gap-4 lg:grid-cols-3 [&>*]:min-w-0">
            {EVIDENCE.map((e) => (
              <Reveal key={e.source} delay={EVIDENCE.indexOf(e) * 60} className="h-full"><article className="sx-card sx-card-hover h-full min-w-0 p-5 transition-transform duration-300 sm:p-6 sm:hover:-translate-y-1">
                <p className="text-4xl font-extrabold tracking-tight break-words text-[#22D3EE]">{e.stat}</p>
                <p className="mt-2 text-sm font-semibold break-words">{e.source}</p>
                <p className="mt-2.5 text-sm leading-relaxed break-words text-[#94A3B8]">{e.body}</p>
              </article></Reveal>
            ))}
          </div>
          <p className="mt-7 max-w-3xl text-sm leading-relaxed break-words text-[#94A3B8]">
            These figures come from different samples and methods; they must not be averaged or
            treated as directly comparable. Together they support a careful conclusion: generated
            code deserves the same security review as any other code.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14" aria-label="Security, privacy and status">
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2 [&>*]:min-w-0">
          <article className="sx-card h-full min-w-0 p-5 sm:p-7">
            <h2 className="flex items-center gap-2.5 text-xl font-bold">
              <Lock size={20} className="text-[#22D3EE]" aria-hidden /> Security &amp; privacy approach
            </h2>
            <ul className="mt-4 space-y-3 leading-relaxed break-words text-[#94A3B8]">
              <li>Only repositories you own or are explicitly authorized to scan — you confirm this before any scan.</li>
              <li>The live scan endpoint currently supports public GitHub HTTPS repository URLs only; do not include credentials in a URL.</li>
              <li>Only scan repositories you own or are explicitly authorized to assess.</li>
              <li>Normalized finding records omit code evidence; report JSON may include additional scanner output.</li>
              <li>AI output is advisory and is displayed only when returned in the scan report and matched to its scanner finding.</li>
            </ul>
          </article>
          <article className="sx-card h-full min-w-0 p-5 sm:p-7">
            <h2 className="flex items-center gap-2.5 text-xl font-bold">
              <FlaskConical size={20} className="text-[#22D3EE]" aria-hidden /> Current status
            </h2>
            <p className="mt-4 leading-relaxed break-words text-[#94A3B8]">
              SHIELD-X is a hackathon prototype, and
              real-world validation with live scans and developer interviews is still pending.
              We would rather state that plainly than claim results we have not measured.
            </p>
            <p className="mt-4 flex items-start gap-2.5 rounded-xl border border-[#2B3D5C] bg-[#0D1423] px-4 py-3.5 text-sm leading-relaxed break-words text-[#CBD5E1]">
              <ScanSearch size={16} className="mt-0.5 shrink-0 text-[#22D3EE]" aria-hidden />
              SHIELD-X is a security-assistance platform. It does not guarantee that an application
              is completely secure, and its results are not a replacement for a professional
              security audit.
            </p>
          </article>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-2 [&>*]:min-w-0">
          <article className="sx-card h-full min-w-0 p-5 sm:p-7">
            <h2 className="flex items-center gap-2.5 text-xl font-bold">
              <TriangleAlert size={20} className="text-[#22D3EE]" aria-hidden /> Limitations &amp; intended use
            </h2>
            <ul className="mt-4 space-y-3 leading-relaxed break-words text-[#94A3B8]">
              <li>Static analysis finds known weakness patterns; it cannot prove an application has no vulnerabilities.</li>
              <li>Coverage depends on the scanners selected for your project type — unsupported checks are reported as not performed, never silently skipped.</li>
              <li>AI explanations are advisory guidance. Always review a suggested fix before applying it.</li>
              <li>Intended use: pre-deployment review of repositories you own or are authorized to assess — not a substitute for penetration testing or a professional audit.</li>
            </ul>
          </article>
          <article className="sx-card h-full min-w-0 p-5 sm:p-7">
            <h2 className="flex items-center gap-2.5 text-xl font-bold">
              <Users size={20} className="text-[#22D3EE]" aria-hidden /> A collaborative team project
            </h2>
            <p className="mt-4 leading-relaxed break-words text-[#94A3B8]">
              SHIELD-X is built by a student team working together — Muhammad Shaf (Team Lead),
              Areeba (Co-Leader), and team members Maryam Zahra, Insha, Abeeha Farrukh and Nadia —
              combining software engineering, artificial intelligence and cybersecurity. It is a
              team collaboration, not a solo product.
            </p>
            <p className="mt-5">
              <LinkButton to="/team" variant="secondary" className="min-h-11 px-5 py-2.5">
                <Users size={15} aria-hidden /> Meet the Team
              </LinkButton>
            </p>
          </article>
        </div>
      </section>
    </>
  );
}
