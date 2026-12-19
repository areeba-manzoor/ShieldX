# SHIELD-X Frontend

Frontend for **SHIELD-X**, an AI-assisted application security platform. Its first
product, **VibeGuard**, is a source-code security scanner: users submit a Git
repository URL, deterministic scanning tools detect vulnerabilities and exposed
secrets, and AI explains each finding with remediation guidance.

> SHIELD-X does not guarantee that an application is completely secure and is not
> a replacement for a professional security audit. Scanners detect; AI explains.

Implemented per the master blueprint, the 7 phase prompts, and the final
refinement pass (public About/Team/Terms/Privacy pages, provider auth UI,
clean finished-product UI, env-controlled data mode). Full audit + delivery report:
[`docs/FRONTEND-AUDIT-AND-DELIVERY.md`](docs/FRONTEND-AUDIT-AND-DELIVERY.md).

## Tech stack

- React 19 + TypeScript (strict) + Vite 6, route-level code splitting (`React.lazy`)
- Tailwind CSS v4 (`@tailwindcss/vite`) with design tokens as CSS variables
- Inter Variable (`@fontsource-variable/inter`, self-hosted, works offline)
- Lucide React icons, used consistently
- Hash-based routing in `src/lib/router.ts` (no router dependency; static-host friendly)

## Design system (Phase 2 tokens)

| Token | Value | Token | Value |
| --- | --- | --- | --- |
| Background | `#080D18` | Primary blue | `#3B82F6` |
| Secondary bg | `#0D1423` | Cyan accent | `#22D3EE` |
| Surface | `#111B2D` | Primary text | `#F1F5F9` |
| Elevated | `#17243A` | Secondary text | `#94A3B8` |
| Border | `#1E2C44` / `#2B3D5C` | | |

Severity: Critical red · High orange · Medium amber · Low blue · Informational slate.
Reusable components live in `src/components/ui.tsx` (Button, Input, Select,
SearchInput, Card, Dialog, ConfirmDialog, Dropdown, Tooltip, Tabs, table
primitives, SeverityBadge, StatusPill, EmptyState, Skeleton, ErrorState, toasts,
Breadcrumbs, Pagination, CodeSnippet) and the app shell in
`src/components/Layout.tsx` (sidebar, topbar with functional global search,
notifications, profile menu, breadcrumbs, mobile drawer).

## Getting started

```bash
cd frontend
npm install
npm run dev        # http://localhost:5173
npm run build      # tsc -b && vite build
npm run preview    # preview production build
npm run typecheck  # type-check only
npm test           # vitest unit tests (pure logic)
```

## Configuration

Copy `.env.example` to `.env`:

```bash
VITE_DATA_MODE=sample   # or "api" once the backend is connected
VITE_API_BASE_URL=http://localhost:5000
```

Never put secrets or AI API keys in frontend env vars — `VITE_*` values ship to
the browser.

## Backend API (ready for integration)

`src/lib/api.ts` is the centralized client (base URL env, Bearer auth header,
error normalization, 401/expired-session handling) implementing the blueprint
surface: `POST /api/auth/register|login`, `GET|POST /api/projects`,
`GET /api/projects-scans/:id`, `POST .../rescan`, `GET .../findings`,
`GET /api/findings/:id`, `GET .../report`. Types in `src/types.ts` mirror the
four-table design: Users, Projects_Scans (combined), Findings, Reports.

## Data mode: sample preview vs live API

`VITE_DATA_MODE` controls where data comes from; the UI itself carries no
development labelling and looks like the finished product in both modes.

- **`sample` (default):** product-preview mode for the prototype deployment.
  A small, central, realistic dataset (`src/lib/sampleData.ts`, 5 scans /
  12 findings, structurally identical to backend responses) plus
  localStorage powers every screen, including scan stage walk-through,
  status updates and profile edits. Email/password sign-in creates a local
  preview session only — copy never claims a server account was created.
  Google/GitHub buttons are interface-only: clicking shows a clean
  "isn't available yet" notice and never creates a session
  (`src/lib/authProviders.ts` documents the future OAuth wiring).
- **`api`:** every call goes to `VITE_API_BASE_URL`; sample data is never
  mixed in. Network/server/unauthorized failures surface as clean error
  states, and empty accounts show empty states. Scan progress then reflects
  only backend-reported status. Set this once the backend is connected —
  no UI changes needed.

Trade-off (documented here, not in the UI): in sample mode the product
preview necessarily shows representative records so the experience can be
reviewed end-to-end before backend integration. Nothing in sample mode
performs real authentication, scanning or reporting.

## Screens & routes

`#/` Landing · `#/features` Features · `#/how-it-works` How It Works ·
`#/about` About SHIELD-X · `#/team` Our Team · `#/terms` ·
`#/privacy` · `#/login` Sign in/up (Google/GitHub buttons interface-only) ·
`#/dashboard` · `#/scans` My Scans/history ·
`#/new-scan` · `#/scan/:id/progress` (9 stages) · `#/findings` (filters, sorting,
pagination, selection) · `#/finding/:id` · `#/reports` · `#/report/:id` (print /
Save as PDF) · `#/compare?a=&b=` scan comparison · `#/settings`.
Public nav: Home | Features | How It Works | About SHIELD-X | Our Team
(each its own route; Terms/Privacy in footer; hamburger drawer below lg).
Home is a short premium landing page (hero, value proposition, capability
highlights linking to Features, compact workflow preview linking to How It
Works, final CTA). Features explains all eight capabilities in detail, How
It Works is the full six-step workflow timeline, and About SHIELD-X carries
the background, vision and objectives — no duplicated content between them.
Our Team focuses exclusively on SHIELD-X and its team members.
App nav: Dashboard | My Scans | New Scan | Findings | Reports | Settings.

Scan comparison matches findings by rule + file + line across two **completed**
scans (new / resolved / persistent / severity-changed). A finding is never
called resolved from a failed or incomplete scan.

## Structure

```
frontend/
  docs/FRONTEND-AUDIT-AND-DELIVERY.md
  src/
    App.tsx            Lazy routes, auth guard, 401 handling, toasts
    index.css          Design tokens, typography, ambient/print styles
    types.ts           Four-table domain types, categories, stages
    lib/ api.ts · sampleData.ts · authProviders.ts · router.ts
    content/ team.ts · legal.ts (temporary legal structure)
    assets/team/ actual team photographs from the reference document
    components/ ui.tsx · Layout.tsx (shell) · PublicLayout.tsx (public nav/footer)
                public.tsx (shared public hero/CTA) · shared.tsx (useAsync, ScanTable)
    pages/ Landing Features HowItWorks About Team Legal(Terms/Privacy) Auth
           Dashboard NewScan
           ScanProgress Findings FindingDetail Report(+Reports) History
           Compare Settings
```

## Security notes

- Repo URLs validated client-side (https; GitHub/GitLab/Bitbucket; embedded
  credentials rejected). Backend must repeat + SSRF protections. Never paste a
  personal access token into the URL field. Git URL only — no ZIP submission.
- Evidence secrets are always redacted. Only scan authorized repositories.
- Client-side route protection is UX only; backend authorization decides access.

## Mobile & motion

Mobile-first responsive design verified in headless Chrome at
320/360/375/390/414/430px across all routes (0px horizontal overflow).
Motion system: design tokens in `src/index.css` (easing/durations),
`Reveal` scroll-entrance component in `src/components/motion.tsx`,
page/drawer/dialog transitions, animated severity bars. All motion
respects `prefers-reduced-motion`; ambient background drift is disabled
on small screens. See `docs/FRONTEND-AUDIT-AND-DELIVERY.md` for the full
mobile audit, root-cause analysis and verification evidence.

## Branding & legal assets

- Logo: `src/assets/brand/logo.jpg`, rendered only via
  `src/components/BrandLogo.tsx`. To change the logo, overwrite that file
  and `public/favicon.jpg`.
- Muhammad Shaf photo: `src/assets/team/muhammad-shaf.jpg` (single
  reference in `src/content/team.ts`); overwrite to replace.
- Privacy Policy + Terms: verbatim in `src/content/legal.ts`, extracted from
  the owner's document; originals in `public/legal/` (PDF + DOCX). Fill the
  bracketed placeholders in the source document and re-extract before launch.
