import {
  ArrowRight, BookOpenCheck, CheckCircle2, FileSearch, FlaskConical, GitBranch, KeyRound, Lock,
  PackageSearch, ScanSearch, ShieldCheck, Sparkles, Target, TriangleAlert, Users,
} from 'lucide-react';
import { LinkButton } from '../components/ui';
import { Reveal } from '../components/motion';

const CAPABILITIES = [
  { icon: FileSearch, title: 'Static code analysis', body: 'Established scanner rules (such as Semgrep) inspect source code for injection flaws, weak authentication, unsafe file handling and insecure configuration.' },
  { icon: KeyRound, title: 'Exposed-secret detection', body: 'Tools such as Gitleaks flag hardcoded API keys, passwords and credentials, reported with redacted evidence — never the secret itself.' },
  { icon: PackageSearch, title: 'Dependency checks', body: 'For supported Node.js projects, dependency data (such as npm audit) identifies known-vulnerable package versions.' },
  { icon: Sparkles, title: 'AI-assisted explanation', body: 'AI explains each scanner finding in plain language — impact, remediation and how to verify the fix. It never invents findings or evidence.' },
];

const WORKFLOW = [
  'Sign in and submit a Git repository URL you own or are authorized to scan.',
  'The URL and repository access are validated; private repositories require secure authorization.',
  'The repository is cloned into an isolated environment and its structure is validated.',
  'VibeGuard runs the selected security scanners without executing your code.',
  'Findings are normalized into one consistent format with severity, confidence and evidence.',
  'AI generates explanations and remediation guidance from redacted, minimal finding context.',
  'Results are stored and presented as a structured report in your dashboard.',
  'Fix the issues and re-scan — a finding counts as resolved only when a follow-up scan no longer detects it.',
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
            SHIELD-X is an AI-assisted application security platform. Its first product,
            <strong className="text-[#F1F5F9]"> VibeGuard</strong>, is a source-code security scanner
            built for the AI-coding era: developers ship generated code fast, and hardcoded secrets,
            weak authentication and injection flaws can ship with it. SHIELD-X helps you find those
            weaknesses before deployment — and understand how to fix them.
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
              beginners — struggle to act on. SHIELD-X combines real security scanning tools with
              AI-assisted explanations, so every finding answers three questions: what is wrong,
              why does it matter, and how do I fix and verify it? The goal is to make application
              security smarter, simpler and more accessible before code reaches production.
            </p>
          </article>
          <article className="sx-card h-full min-w-0 p-5 sm:p-7">
            <h2 className="flex items-center gap-2.5 text-xl font-bold">
              <Users size={20} className="text-[#22D3EE]" aria-hidden /> Who it is for
            </h2>
            <p className="mt-3.5 leading-relaxed break-words text-[#94A3B8]">
              The primary audience is beginner and solo developers who build supported web
              applications with AI coding tools. Detection is always performed by actual scanning
              tools and deterministic rules; AI is responsible only for explanation and remediation
              guidance, clearly identified as advisory.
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
              SHIELD-X exists to close that gap: find the weakness, prove it with evidence, and
              explain the fix in language a developer can use the same day.
            </p>
          </article>
          <article className="sx-card h-full min-w-0 p-5 sm:p-7">
            <h2 className="flex items-center gap-2.5 text-xl font-bold">
              <Target size={20} className="text-[#22D3EE]" aria-hidden /> Our objectives
            </h2>
            <ul className="mt-3.5 space-y-3 leading-relaxed break-words text-[#94A3B8]">
              <li>Make pre-deployment security scanning simple enough for beginner and solo developers.</li>
              <li>Keep detection evidence-based: real scanners and deterministic rules, never AI guesswork.</li>
              <li>Turn every finding into understanding — impact, remediation and verification.</li>
              <li>Report coverage and limitations honestly, including checks that were not performed.</li>
              <li>Protect the code being scanned: authorized access only, isolation, redacted secrets.</li>
            </ul>
          </article>
        </div>
      </section>

      <section className="border-y border-[#1E2C44] bg-[#0D1423]/60" aria-label="Capabilities">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14">
          <p className="text-xs font-bold tracking-[0.2em] text-[#22D3EE] uppercase">VibeGuard Capabilities</p>
          <Reveal><h2 className="sx-h1 mt-3 break-words">What VibeGuard checks</h2></Reveal>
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
        <Reveal><h2 className="sx-h1 mt-3 break-words">From repository URL to verified fix</h2></Reveal>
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
                ['Developer-friendly insights', 'Severity, confidence, exact file and line — prioritized so the most dangerous issues come first.'],
                ['Evidence-backed detection', 'Every finding links to scanner evidence with secrets redacted. No evidence, no claim.'],
                ['Understandable remediation', 'Plain-language explanations, impact, secure-code examples, and how to verify each fix.'],
                ['Honest coverage', 'Checks performed and checks not performed are both listed. No silent gaps.'],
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
                  ['Severity & category breakdown', 'Critical to informational, grouped by weakness type.'],
                  ['Evidence & remediation', 'Redacted scanner evidence with step-by-step fixes.'],
                  ['Checks performed — and not performed', 'Coverage limits stated plainly.'],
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
              <li>Repository URLs are strictly validated; personal access tokens are never pasted into the URL field, and private access uses secure authorization only.</li>
              <li>Cloning and scanning happen in isolated environments; repository code is treated as untrusted and is not executed.</li>
              <li>Secrets are redacted from evidence, logs and AI requests.</li>
              <li>AI data minimization: AI receives only the minimal, redacted finding context needed to explain it — not your whole codebase or credentials.</li>
            </ul>
          </article>
          <article className="sx-card h-full min-w-0 p-5 sm:p-7">
            <h2 className="flex items-center gap-2.5 text-xl font-bold">
              <FlaskConical size={20} className="text-[#22D3EE]" aria-hidden /> Current status
            </h2>
            <p className="mt-4 leading-relaxed break-words text-[#94A3B8]">
              SHIELD-X is a hackathon prototype: VibeGuard was scoped as a 48-hour MVP, and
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
