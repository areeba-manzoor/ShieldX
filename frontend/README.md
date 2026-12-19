# SHIELD-X Frontend

Frontend for **ShieldX**, an AI-assisted application security platform. Users
submit a supported public GitHub repository URL, configured scanners return
findings, and the scan report may include separate AI explanations and remediation.

> SHIELD-X does not guarantee that an application is completely secure and is not
> a replacement for a professional security audit.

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
VITE_DATA_MODE=sample   # use "api" to connect to the backend
VITE_API_BASE_URL=http://localhost:5000
```

Never put secrets or AI API keys in frontend env vars — `VITE_*` values ship to
the browser.

## Backend API

`src/lib/api.ts` calls the implemented backend routes only:

| Method | Route | Use |
| --- | --- | --- |
| `POST` | `/api/auth/register` | Register with `full_name`, `email`, and `password` |
| `POST` | `/api/auth/resend-verification` | Resend signup confirmation email with `email` |
| `POST` | `/api/auth/login` | Sign in with `email` and `password` |
| `GET` | `/api/auth/me` | Retrieve the signed-in user profile |
| `POST` | `/api/scans` | Start a synchronous scan with `repository_url` |
| `GET` | `/api/scans/history` | List the signed-in user's scans |
| `GET` | `/api/scans/:scanId` | Retrieve a scan with findings and reports |

Auth responses provide `user` and `session` at the top level; the bearer token
is `session.access_token`. Registration can succeed with a `null` session when
email confirmation is required. Scan routes require authentication and return
`{ success, message, data }`; scan detail data contains the scan, findings, and
reports. Scan creation waits for processing to finish; the API does not provide
live stage updates.

### Supabase email verification

Live registration never authenticates the user, even if Supabase unexpectedly
returns a signup session. With email confirmation enabled, registration shows
a pending-verification message. The email link redirects to `/auth/callback`;
the callback submits the returned access token to `/api/auth/me`, which validates
it with Supabase before reporting verification success. Signing in remains a
separate step. API-mode resend requests use the backend's Supabase client.

Configure Supabase manually:

1. In **Authentication → Providers → Email**, enable email/password sign-in and
   turn **Confirm email** on.
2. In **Authentication → URL Configuration**, set **Site URL** to
   `https://<your-frontend-host>/auth/callback` and add these **Redirect URLs**:
   `https://<your-frontend-host>/auth/callback` and
   `http://localhost:5173/auth/callback`. Add exact callback URLs for any other
   deployed or preview frontend origins.
3. Keep the **Confirm signup** email template using Supabase's
   `{{ .ConfirmationURL }}` link.
4. Configure the backend `FRONTEND_URL` with the matching allowed origins,
   comma-separated when needed, e.g.
   `http://localhost:5173,https://<your-frontend-host>`. The backend only
   redirects to `/auth/callback` for an origin on this allowlist.
5. Ensure the deployed frontend host serves its SPA entry point for the direct
   `/auth/callback` path.

The callback uses the Supabase access token only to call the backend profile
route; it does not persist or authenticate from the registration response.
Protected backend routes continue to validate bearer tokens with Supabase and
reject users whose email is not confirmed.

The frontend adapts database `id` fields and lowercase severity/status values
to the existing display model. The normalized findings array does not include
confidence, category, code evidence, or verification results. AI explanation data is read
from the report JSON and attached only when its `findingIndex` can be matched
to the original scanner finding; it is not joined using a severity-sorted
database array position.

The current backend does not expose project CRUD, re-scan, individual finding
or report endpoints, finding status updates, profile editing, private GitHub
repository access, branch selection, Google/GitHub OAuth, password reset,
account deletion, or live scan progress. Related UI is retained where
practical, with unsupported actions disabled or explained. Profile edits and
finding status changes in sample mode affect only the local preview.

The npm audit scanner currently runs only when a root `package-lock.json` is
present. Without it, the backend reports `skipped` with the reason; this is
not a completed dependency check. Add and commit the npm lockfile, or extend
backend scanner support for other lockfile formats.

## Data mode: sample preview vs live API

`VITE_DATA_MODE` controls where data comes from.

- **`sample` (default):** explicitly labelled illustrative records from
  `src/lib/sampleData.ts` are shown for preview. They are not live scan results
  and do not represent backend data. Google/GitHub sign-in is not implemented.
- **`api`:** requests use `VITE_API_BASE_URL`; sample records are not mixed
  into live API responses. API errors surface in the existing error states.
  Scan results appear after the synchronous backend request completes; the UI
  does not invent progress.

## Screens & routes

`#/` Landing · `#/features` Features · `#/how-it-works` How It Works ·
`#/about` About SHIELD-X · `#/team` Our Team · `#/terms` ·
`#/privacy` · `#/login` Sign in/up (Google/GitHub buttons interface-only) ·
`#/dashboard` · `#/scans` My Scans/history ·
`#/new-scan` · `#/scan/:id/progress` (scan result) · `#/findings` (filters, sorting,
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

Scan comparison is a frontend view derived from two available completed scans;
it is not a backend verification result. A re-scan API is not currently
available, and incomplete scans are not treated as verified fixes.

## Structure

```
frontend/
  docs/FRONTEND-AUDIT-AND-DELIVERY.md
  src/
    App.tsx            Lazy routes, auth guard, 401 handling, toasts
    index.css          Design tokens, typography, ambient/print styles
    types.ts           Frontend domain and API-adapted types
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

- Live scans currently accept public `github.com` HTTPS repository URLs only.
  Private repositories, GitLab, Bitbucket, and ZIP uploads are not supported
  by the backend scan route.
- Never put credentials or access tokens in repository URLs. Only scan
  repositories you are authorized to assess. The normalized findings array
  has no code-evidence field, but stored report JSON may contain additional
  scanner output; review it before sharing.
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
