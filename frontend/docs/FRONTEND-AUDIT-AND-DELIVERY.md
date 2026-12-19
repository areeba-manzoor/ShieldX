# SHIELD-X Frontend — Phase 1 Audit & Phase 6 Final Delivery Report

Date: 2026-12-18 · Scope: `frontend/` only · Backend: not connected yet (teammate
will connect later) · Nothing pushed to GitHub in this pass.

## 1. Existing frontend audit (pre-upgrade version)

Inspected before changing anything: folder/component structure, React/TypeScript,
Tailwind setup, routing, components, pages, responsiveness, dependencies,
interactions, build config.

What existed and worked: React 19 + TS strict + Tailwind v4 + Vite; hash routing;
10 blueprint screens; API client for blueprint endpoints with labelled demo
fallback; repo-URL validation; demo scan stage walk; report print styles;
production build passing (single ~300 kB JS chunk, 89 kB gzip).

### Problems found against the 7 phase prompts

1. **No design system:** zinc/teal palette, no tokens, system font, hand-rolled
   inline SVG icons, generic look — not the specified navy/blue/cyan identity.
2. **Thin component library:** no Dialog/Dropdown/Tooltip/Tabs/Pagination/
   CodeSnippet/toasts/breadcrumbs/skeletons as reusable primitives.
3. **Weak shell:** sidebar only; no topbar global search, notifications,
   profile menu, breadcrumbs; New Scan not prominent.
4. **Landing/Auth below spec:** missing required headline/sections/hero visual;
   auth lacked password visibility, confirm password, terms, remember-me,
   forgot-password handling.
5. **Dashboard incomplete:** missing Total Projects card set as specified,
   project security overview, greeting; severity view basic.
6. **Scan progress:** 8 stages (missing Project Validation), no scanner
   activity, weak failure/retry guidance, no submit confirmation.
7. **Findings incomplete:** no category/confidence/project/scan filters, no
   sorting, pagination, or row selection; columns missing rule/project/date.
8. **Finding detail/report gaps:** no category, copy reference, status handling,
   checks-not-performed, category breakdown, report history polish.
9. **No scan comparison; settings thin** (no password/session/privacy sections).
10. **Engineering:** no route code-splitting, no 401/expired-session handling,
    mock data too small for comparison (no two comparable completed scans).

## 2. Proposed architecture (implemented)

- **Routes:** `#/` landing, `#/login`, `#/dashboard`, `#/scans`, `#/new-scan`,
  `#/scan/:id/progress`, `#/findings`, `#/finding/:id`, `#/reports`,
  `#/report/:id`, `#/compare?a=&b=`, `#/settings`. Hash routing, lazy pages.
- **Components:** `components/ui.tsx` (tokens-driven primitives + toasts +
  brand), `components/Layout.tsx` (shell/search/notifications/profile/
  breadcrumbs/drawer), `components/shared.tsx` (`useAsync`, `ScanTable`).
- **Design tokens:** CSS variables + Tailwind theme — bg `#080D18`, secondary
  `#0D1423`, surface `#111B2D`, elevated `#17243A`, primary `#3B82F6`, cyan
  `#22D3EE`, text `#F1F5F9/#94A3B8`; severity red/orange/amber/blue/slate.
  Inter Variable self-hosted; mono stack for code; display/h1/h2/body/meta scale.
- **Dependencies added:** `lucide-react`, `@fontsource-variable/inter` only.
  Runtime deps: react, react-dom, lucide-react, fontsource. No router/chart libs
  (charts are accessible CSS/SVG-free bars with legends and aria labels).
- **API strategy:** centralized `lib/api.ts`, `VITE_API_BASE_URL`, Bearer header,
  normalized `ApiError`, 401 clears real session + redirects with message.
- **Mock strategy:** isolated `lib/mockData.ts`, demo-flagged results, banner +
  Sample tags everywhere, demo auth/scan/status explicitly local-only.
- **Development sequence followed:** audit → tokens/components/shell → landing/
  auth → dashboard/new-scan/progress → findings/detail/report → history/
  compare/settings → polish/QA.

## 3. Completed screens & interactions

Landing (exact headline/subcopy/CTAs, simulated findings hero labelled sample,
capabilities, 4-step workflow, showcase, why, privacy/security, final CTA,
footer) · Auth (visibility, remember me, honest forgot-password dialog, confirm,
terms, inline validation, loading/error/success toast) · Dashboard (greeting,
5 stat cards navigating, severity chart + legend, recent scans/findings,
project overview, empty state) · New Scan (hosts/private-repo guidance,
validation, confirmation dialog) · Scan Progress (9 stages, no percentages,
labelled demo simulation, scanner activity, failure + retry) · Findings
(6 filters + search, sorting, pagination, row selection with honest bulk note) ·
Finding Detail (location, redacted evidence with line numbers, AI advisory
label, remediation snippet, verification, copy reference, demo-only status) ·
Report (branding, metadata, executive summary, severity + category breakdown,
grouped findings, checks performed/not performed, limitations, print/Save PDF)
+ report history · History (critical/high counts, re-scan confirm, compare
picker) · Compare (new/resolved/persistent/severity-changed by rule+file+line;
incomplete scans refused with explanation) · Settings (profile/account,
password/session honest notes, sign-out confirm, repo guidance, privacy).
Shell: functional global search (scans+findings, Enter/Esc), notifications
derived from data and demo-labelled, profile menu, breadcrumbs, mobile drawer,
active states, focus rings, disabled states. No dead buttons: unsupported
actions explain the missing backend endpoint instead of pretending.

## 4. API endpoints integrated (client-side)

`POST /api/auth/register`, `POST /api/auth/login`, `GET /api/projects`,
`POST /api/projects`, `GET /api/projects-scans/:id`,
`POST /api/projects-scans/:id/rescan`, `GET /api/projects-scans/:id/findings`,
`GET /api/findings/:id`, `GET /api/projects-scans/:id/report`.
Auth response shape assumed `{ user, token }` — confirm with backend team.
No status-update/profile/password/reset endpoints exist in the contract; UI
says so honestly.

## 5. Demo-only functionality

Demo auth session; sample scans/findings/reports (5 scans incl. failed +
in-progress, 15 findings across categories/severities/confidences/statuses,
two comparable completed scans of one repo); simulated stage progression;
local finding-status changes; local profile-name change; notifications derived
from sample data. All labelled in UI.

## 6. Known limitations

- Backend not connected: no real scanning/auth; demo data until endpoints exist.
- Comparison identity (rule+file+line) treats moved code as resolved + new.
- Finding `category`, `detected_at`, `remediation_code`, report
  `checks_not_performed`, scan `failure_reason` are frontend-expected fields the
  backend should provide (types documented in `src/types.ts`).
- PDF is browser print-to-PDF, labelled as such; no server PDF generation.
- Screenshots not captured (no headless browser in this environment);
  responsive behaviour implemented via breakpoints/drawer/scrollable tables
  and verified by code inspection + build, not visual QA.

## 7. QA / build evidence (2026-12-18)

- `npm install` — succeeded (added lucide-react, @fontsource-variable/inter).
- `npm run build` (`tsc -b && vite build`) — **passes, zero TS errors**.
  Main chunk 288.55 kB (89.11 kB gzip); CSS 42.70 kB (8.96 kB gzip);
  route chunks 4.9–14.2 kB each (Landing largest); Inter woff2 subsets emitted.
- `npm run preview` smoke — HTTP 200, correct title, JS asset HTTP 200.
- Grep checks: no `console.log/debug`, no TODO/FIXME/lorem/placeholder
  components; no fake progress percentages (only explanatory copy).
- ~3,931 LOC across `src/` (TS/TSX/CSS).

## 8. Files

Modified/created inside `frontend/` only: `index.html`, `README.md`,
`docs/FRONTEND-AUDIT-AND-DELIVERY.md`, `package.json`/`package-lock.json`
(deps), `src/index.css`, `src/types.ts`, `src/App.tsx`, `src/lib/{api,mockData,router}.ts`,
`src/components/{ui,Layout,shared}.tsx`, `src/pages/{Landing,Auth,Dashboard,
NewScan,ScanProgress,Findings,FindingDetail,Report,History,Compare,Settings}.tsx`.
Removed obsolete `src/components/ScanTable.tsx` (superseded by `shared.tsx`).

**Confirmation:** no files outside `frontend/` were modified; backend, database,
and root configuration untouched; nothing pushed to GitHub.

---

## Final Refinement Pass — Delivery Report (2026-12-18)

Reference sources used: official SHIELD-X research report (v4.0) and team
reference document with photographs. Only `frontend/` modified; nothing pushed.

### 1. Pages created / redesigned
- New public pages: About SHIELD-X (`#/about`, research-report content only:
  vision, VibeGuard capabilities with coverage honesty, workflow, audience,
  research evidence with sample/method/limitation caveats, security/privacy
  approach, honest hackathon-prototype status, disclaimer), Our Team
  (`#/team`), Terms & Conditions (`#/terms`), Privacy Policy (`#/privacy`).
- No About Developers / Contact / biography pages.
- Public nav: About SHIELD-X | Our Team | Sign In (+ Get Started); footer adds
  Terms/Privacy. App nav unchanged. Landing nav/footer updated.

### 2. UI/UX improvements
- Removed every user-facing development message (demo/mock/backend-not-
  connected/sample/simulated/placeholder/testing wording, banners, tags,
  notices) — verified by grep: zero occurrences in UI source. The only
  "prototype" mention is the factual project-status statement on About.
- Notifications, settings, scan progress, finding status, auth and landing
  copy rewritten as clean finished-product language without fabricating
  backend success.

### 3. Data cleanup & architecture
- Sample dataset trimmed and centralized: `src/lib/sampleData.ts`
  (5 scans incl. 2 comparable completed same-repo + 1 failed + 1 in-progress,
  12 findings), structurally identical to backend responses.
- Env-controlled data mode `VITE_DATA_MODE=sample|api` (default sample).
  Sample mode: local preview session/data, stage walk-through, local status
  and profile updates. API mode: all calls to `VITE_API_BASE_URL`, no sample
  mixing, clean network/server/unauthorized error and empty states, progress
  from backend status only. Trade-off documented in README, not in UI.
- Centralized API client + endpoints, typed four-entity interfaces
  (Users, Projects_Scans, Findings, Reports), content separated into
  `src/content/` (team, legal), no hardcoded data in components, no secrets
  in env.

### 4. Backend integration readiness
- Set `VITE_DATA_MODE=api` + `VITE_API_BASE_URL` when the backend is
  connected; no UI rewrite needed. Backend should confirm auth response
  shape `{user, token}` and optional finding/report fields (`category`,
  `detected_at`, `remediation_code`, `checks_not_performed`,
  `failure_reason`). Status-update and profile endpoints do not exist in the
  current contract: in API mode those actions show a clean unavailable
  message instead of faking success.

### 5. Team page & PDF usage
- Actual photographs extracted from the team PDF (resize/compress only, faces
  untouched) in `src/assets/team/`, used as-is with alt text and object-cover.
- Hierarchy: Muhammad Shaf (Team Lead, prominent hero card with bio, skills,
  certifications), Areeba (Co-Leader, secondary leadership card), Maryam
  Zahra, Insha, Abeeha Farrukh, Nadia (consistent cards). Names PDF-exact
  (first names only where the PDF gives first names); roles limited to
  Team Lead / Co-Leader / Team Member; no invented qualifications.

### 6. Authentication UI
- Continue with Google / Continue with GitHub buttons with proper brand marks
  above the email form. OAuth is not integrated: clicking shows a clean
  "isn't available yet. Please continue with email." notice and never creates
  a session. `src/lib/authProviders.ts` documents the future wiring.
- Email/password login + registration with validation, visibility toggle,
  remember-me, terms acceptance (links to Terms page), loading/error/success
  states, honest forgot-password notice.

### 7. Temporary content awaiting owner input
- Terms & Conditions and Privacy Policy official text (structure + clearly
  marked temporary sections centralized in `src/content/legal.ts`, with a
  clean professional notice; not presented as approved legal policy).
- Google/GitHub OAuth backend integration; password-reset email flow;
  finding-status and profile persistence endpoints.

### 8. Build & testing results
- `npm run typecheck` — pass, zero errors. `npm run build` — pass
  (main chunk 282.26 kB / 87.65 kB gzip, CSS 45.11 kB / 9.33 gzip, lazy
  route chunks incl. About 11.47, Team 7.73, Legal 2.92 kB).
- Preview smoke: HTTP 200, correct title. All 6 team photos in build assets
  (43–84 kB each). Grep: zero banned development wording in UI, no
  console.log/TODO/lorem. All routes present in router: landing, about,
  team, terms, privacy, login, dashboard, scans, new-scan, scan progress,
  findings, finding detail, reports, report, compare, settings.
- Screenshots/visual QA not done (no headless browser in this environment);
  responsive behaviour is code-implemented (breakpoints, drawer, scrollable
  tables) and should be eyeballed locally.

### 9. Limitations
- Sample mode shows representative records for product preview; it performs
  no real authentication, scanning or reporting (documented in README).
- PDF export is browser print-to-PDF, labelled as such.
- Scan comparison identity is rule+file+line; moved code appears as
  resolved + new. Comparison only between completed scans.

---

## Final Engineering Audit (2026-12-18)

Critical review of the refined frontend. Only `frontend/` modified; nothing pushed.

### 1. Design problems found & corrected (anti "vibe-coded")
- Cards used a gradient + heavy shadow; now solid surface, 12px radius, no shadow.
- Ambient radial lighting and grid background roughly halved in opacity.
- Primary/New-Scan buttons had a blue glow shadow; removed.
- Card hover lift (translateY + shadow) removed; border-color change only.
- Page fade-up shortened (0.55s/10px rise -> 0.3s opacity only).
- Animated "scanline" decoration on the landing hero removed entirely.
- Landing repeated the identical hero visual in the showcase section; replaced
  with a distinct security-report structure panel.
- Landing mobile header had no About/Team links; compact nav added.

### 2. Logic / interaction bugs found & fixed (verified)
- Router crashed on malformed percent-escapes in the hash (decodeURIComponent
  throw); now falls back safely.
- App performed navigation during render (login/protected redirects); moved
  to an effect. Unknown routes silently showed Landing/Dashboard; now a real
  404 state (public and authenticated). Extra path segments on public pages
  no longer render the page.
- Findings scan filter did not sync when arriving via `?scan=` while the page
  was already mounted; now syncs. Finding title is a real keyboard-focusable
  link. Clearing a row selection no longer opens a needless confirm dialog.
- Scan comparison used a Map that silently dropped duplicate finding
  identities, skewing counts; now multiset-correct (unit-tested).
- Severity aggregation produced NaN on unknown backend severities; now guarded.
- History status filter missed intermediate scan stages; now lists all stages
  + Failed. Compare selects disable the scan chosen in the other select.
  Leftover empty element removed.
- Scan Progress "Scanner activity" claimed every tool in progress/completed
  regardless of stage; now stage-accurate (Pending/In progress/Completed).
  Unknown scan status no longer loops to Queued.
- Remember-me checkbox stored a flag nothing read; now functional
  (localStorage vs sessionStorage session). Password fields cleared after submit.
- Settings profile save claimed success in API mode with no endpoint; now an
  honest unavailable message there. Name field syncs with session changes.
- Global search was mounted twice (desktop + mobile) with duplicate data
  loads; now one responsive instance. Notifications only loaded on a span
  click (unreachable by keyboard); now load on mount with cancellation.
- Dialogs had no initial focus, focus trap, scroll lock, or focus restore;
  all added. Toast timers leaked on dismiss/unmount; now cleaned up.
- useAsync had no stale-response protection (setState after unmount / race
  on dep change); sequence-guarded.
- Error retries on Compare/Report reloaded the whole page; now refetch queries.
- Repository URL validation accepted ports, query strings (token smuggling),
  fragments, and deep paths (e.g. /owner/repo/issues); now strict:
  https, supported host, exactly owner/repository, no credentials/port/query.
  Branch validation strengthened (git-ref rules subset).

### 3. Architecture / code quality
- New `src/lib/logic.ts`: pure, tested logic (URL/branch validation, findings
  filter/sort/paginate, severity counts, scan comparison). Components no
  longer embed this logic; Findings/Compare/Dashboard/Report/NewScan consume it.
- `validateRepositoryUrl`/`SUPPORTED_HOSTS` re-exported from the API layer for
  compatibility; single implementation in logic.ts.
- No component imports sampleData directly (grep-verified; only api.ts does).
- Dead code removed (scanline CSS, empty elements, unused imports caught by tsc).

### 4. Backend integration readiness
- Types mirror the four entities (USERS, PROJECTS_SCANS, FINDINGS, REPORTS);
  centralized client, typed responses, 401 handling, clean network/server/
  unauthorized errors, empty states. Sample data central + minimal behind
  VITE_DATA_MODE; flip to `api` when the backend lands — no UI rewrite.
- Blocked by backend: real auth/OAuth/password reset, real scanning/progress,
  finding-status + profile persistence endpoints, auth response shape and
  optional finding/report fields still to confirm (README lists them).
  getAllFindings is N+1 in API mode; a backend aggregate endpoint would help.

### 5. Security review (frontend-only; not a security guarantee)
- No secrets/keys in source or env (grep-verified); no dangerouslySetInnerHTML
  anywhere (the only match is evidence text inside sample data, rendered as text).
- Session shape validated before use; corrupted storage cannot crash the shell
  and is purged. Passwords never stored; token only in web storage
  (remember-me controls persistence) — httpOnly cookies remain preferable once
  the backend exists, since web-storage tokens are XSS-readable.
- Server error text surfaced only for 4xx and length-capped; 5xx stays generic.
- Repository URL/branch validation hardened (above); backend must repeat with
  SSRF protections, isolated cloning, ownership checks — frontend checks are UX.

### 6. Performance / responsive
- Lazy route chunks intact (2.9–14.6 kB); main chunk 283.6 kB (88.1 gzip),
  CSS ~45 kB (9.3 gzip). Team photos 43–84 kB, lazy-loaded below the lead card.
- Static responsive review: tables scroll horizontally with min-width,
  min-w-0/truncate on long strings, drawer nav, single search instance.
- Not tested: screenshots/visual QA and real-device layouts (no headless
  browser in this environment); console errors in a real browser.

### 7. Our Team products update (per owner correction)
- No portfolio page exists in this frontend and none was created.
- AppReady AI removed from Muhammad Shaf's team bio project list (grep: zero
  occurrences in src/docs/README).
- New "Products & Projects / Featured work" section on Our Team:
  SHIELD-X card presented as team collaboration (Muhammad Shaf Team Lead,
  Areeba Co-Leader, contributors Maryam Zahra, Insha, Abeeha Farrukh, Nadia),
  evidence-based scanning + AI explanations, honest hackathon-prototype
  status, links to About page and the live site; King Eyewear Fashion card
  (Fashion/Eyewear, by Muhammad Shaf/ST-SOLUTIONS) with no invented history,
  sales, claims, image or link — structure ready for supplied assets.

### 8. Build & test results (fixed & verified)
- `npm test` — 37/37 vitest tests pass (URL/branch validation, findings
  filter/sort/pagination, severity counts, comparison incl. incomplete-scan
  refusal and duplicate identities).
- `npm run typecheck` — zero errors. `npm run build` — pass.
- Preview smoke: HTTP 200, correct title. Grep: no console.log/TODO/FIXME/
  lorem, no user-facing dev wording, no AppReady AI.

### 9. Remaining / not tested
- Blocked by backend: items in §4. Awaiting owner input: official Terms/
  Privacy text, King Eyewear Fashion link/image/description.
- Not tested: visual/screenshot QA, real-browser console, screen-reader pass,
  live API mode against a real backend.

## Mobile-First Redesign, Team Refinement & Motion (2026-12-18)

### Abeeha Farrukh profile
LeetCode and CGPA information removed completely (grep-verified zero
occurrences in src). Profile reorganized around verified information only:
BS Statistics (3rd semester), Sargodha; data-focused bio (statistics, data
analysis, machine learning); Stanford Code in Place X volunteer mentor;
Harvard CS50 Puzzle Day 8/9; goal of bridging statistical thinking with
clean Python logic; original photograph retained. Other members unchanged.

### Mobile audit — exact cause of right-side spacing
Measured with headless Chrome (chrome-headless-shell) against the production
preview before fixes: at a 390px viewport the layout viewport expanded to
458px (landing), 579px (dashboard/login) and 600px (finding detail); at
320px several public pages expanded to 334px. Root cause: grid/flex
children default to `min-width: auto` (min-content), so wide min-content —
the `min-w-[720px]` tables inside scroll wrappers, code snippets, long
unbreakable repository URLs/file paths and the landing hero visual — forced
containers (and the whole page) wider than the phone screen, producing the
excessive right-side gap / zoomed-out appearance. Fixed at the root:
zero-specificity `:where(.grid,.flex,.inline-flex) > * { min-width: 0 }`,
contained table/code scrollers (`max-w-full min-w-0 overflow-x-auto`),
`overflow-wrap: anywhere` for long URLs/paths, fluid type, and per-page
mobile layouts. `overflow-x: clip` on html/body is a commented safety net
only, not the fix.

### Mobile redesign
Animated app drawer + public drawer + landing mobile menu (Escape, scroll
lock, focus management, 44px targets, active indicators); dashboard stat
cards 2-column on phones; findings/scan tables become stacked cards on
mobile (tables from sm up); labelled 2-column findings filters; forms,
dialogs (bottom-sheet on mobile), dropdowns, tabs, toasts, team cards
(aspect-ratio photos), report/compare/settings/progress all reorganized for
320-430px rather than shrunk. Inputs use 16px text on mobile (no iOS zoom).

### Motion system
Tokens (easing cubic-bezier(.22,1,.36,1); 150/250/450/600ms), Reveal
component (IntersectionObserver, once, stagger delays), page-enter,
drawer/pop/fade animations, severity bar growth, hero entrance + subtle
scan indicator, team card stagger/hover elevation, ambient background drift
(disabled on mobile). Transform/opacity only. `prefers-reduced-motion`
disables all animation/transitions and forces revealed content visible
(verified in headless Chrome: reveal opacity 1 under reduced motion).

### Verification evidence
- Headless Chrome, production preview: 16 routes x 320/360/375/390/414/430px
  = 96 combinations, 0px document overflow and 0 offending elements in all,
  0 console errors. Screenshots (landing/team/dashboard/findings/new-scan/
  about at 360/390, landing menu, Abeeha card, app drawer) in
  ../mobile-qa/ (outside frontend/, not shipped).
- Interaction checks: landing mobile menu opens; app drawer opens and
  closes on Escape; Abeeha card contains no removed information.
- `npm test` 37/37 pass; typecheck zero errors; production build passes
  (main 287.65 kB / 88.92 kB gzip, lazy routes ~3-18 kB).
- Not tested: real physical devices, Safari/iOS rendering, screen readers.

## Branding, navigation & authentication pass (2026-12-18)

### Official assets applied
- Official SHIELD-X logo (circular emblem, white-background JPEG supplied by
  owner) optimized to `src/assets/brand/logo.jpg` (512px) and rendered ONLY
  through `src/components/BrandLogo.tsx` as a circular badge (white margin
  masked by the circle, artwork never distorted/recolored), paired with the
  SHIELD-X wordmark for legibility at small sizes. Used in public nav,
  mobile drawer, footer, app sidebar, app topbar (compact), auth header +
  brand panel, and report header. Favicon/apple-touch-icon:
  `public/favicon.jpg` (192px, same artwork). FUTURE LOGO SWAP: overwrite
  those two files; everything updates.
- Muhammad Shaf's new photograph replaces `src/assets/team/muhammad-shaf.jpg`
  (1200px wide, resize/compression only, appearance untouched), referenced
  once in `src/content/team.ts`; lead-card crop `object-position: 55% 25%`
  keeps his face framed on desktop and mobile. Other members untouched.
- Legal: supplied `shield_x_term_and_conditions.docx` contains BOTH the
  Privacy Policy (Part 1) and Terms of Service (Part 2), Version 1.0,
  December 2026. Both pages now render the full text verbatim, extracted
  programmatically into `src/content/legal.ts` (document order, both tables
  included, bracketed placeholders preserved exactly). Original document
  served at `public/legal/shield-x-privacy-and-terms.pdf` (LibreOffice
  conversion, "View original PDF") and `.docx` (download). Temporary legal
  structure removed. Owner must still fill bracketed placeholders
  ([privacy contact email], [jurisdiction], liability cap, etc.) before
  launch.

### Navigation root cause and fix
Reproduced in headless Chrome. Causes: (1) Landing owned a bespoke
header/footer (Features/How It Works/About/Team, dropdown menu <430px,
Sign In + Get Started always visible) while About/Team/Terms/Privacy used
PublicLayout (About/Team only, drawer <640px, auth actions hidden on
mobile) — moving Landing -> Our Team visibly replaced the navigation;
(2) each public page mounted its own layout and the lazy-route Suspense
fallback rendered NO navigation, so the header disappeared during chunk
loads; (3) public 404 and auth-redirect states rendered no navigation /
blank; (4) signed-in users still saw Sign In/Get Started on public pages
(clicking bounced to the dashboard), and the app shell offered no route
back to public pages.
Fix: ONE `PublicLayout`/`PublicNav` mounted once in `App.tsx` around every
public route (Landing included) with identical links everywhere
(Features, How It Works, About SHIELD-X, Our Team; section links navigate
home then scroll when used from other pages), identical mobile drawer +
compact Get Started/Dashboard action, correct `aria-current` active state,
session-aware actions (Dashboard/Sign out when signed in), nav present on
404 and during lazy loading and redirects. App sidebar gained SHIELD-X
Home / About / Our Team links; same BrandLogo treatment in both shells so
the public -> authenticated transition is intentional and consistent.

### Sign In / Sign Up
Root cause of the stretched desktop form: unlayered `.sx-card{max-width:100%}`
in index.css overrode Tailwind's layered `max-w-md`, so the card spanned the
full viewport width. `.sx-card` now lives in `@layer components`.
Redesign: balanced two-column desktop (official emblem + headline + trust
points left, 460px form card right), single centered card on tablet/mobile,
social buttons side-by-side >=480px, tighter rhythm — Sign In fits a
1280x800 viewport with zero scroll (was 881px tall), Sign Up fits 1440x900
(901px). Also fixed: tab did not sync with the URL (navigating to
#/login?tab=register while Auth was mounted kept Sign In); tabs and
cross-links ("Create an account" / "Sign in") now stay in sync both ways.
Email/password, Google/GitHub presentation-only honest notice, password
visibility, validation/loading/error states unchanged.

### Verification evidence (this pass)
Headless Chrome against production preview, real clicks: Landing -> Our
Team -> Features (scrolls to section, scrollY 663) -> About -> Terms ->
Privacy -> unknown route (nav present); auth tab cross-links; sign in ->
dashboard -> Our Team (Dashboard/Sign out shown) -> sign out -> Landing;
mobile drawer open/navigate/close at 390px. Route x width matrix:
8 public/auth routes x 320/360/375/390/414/430/768/1280 = 64 combinations,
0px overflow, header + logo present and loaded, 0 broken images, 0 console
errors. Terms/Privacy content assertions (Part 1/Part 2 headings, final
sections, disclaimer, retention table, PDF/DOCX links) all true. Screenshots
in ../mobile-qa/ (*-after.png + auth *-before.png). npm test 37/37,
typecheck zero errors, production build passes.
Not tested: physical devices, Safari/iOS, screen readers.

## Mobile nav + team images fix (2026-12-19)

- **Root cause (reproduced in headless Chrome, touch tap at 390px):** the public
  mobile drawer was rendered inside the sticky header. The header's
  `backdrop-blur` (backdrop-filter) makes it the containing block for
  `position: fixed` descendants, so the drawer's `fixed inset-0` meant the
  68px-tall header, not the viewport — the menu opened clipped to a 68px strip
  and looked like it disappeared. Earlier DOM-presence checks missed this;
  geometry checks (drawer height vs viewport) catch it.
- **Fix:** both public and app mobile drawers now render via
  `createPortal(..., document.body)`; hamburger toggles open/close with
  `aria-expanded`/`aria-controls`. Verified by real touch taps at
  320/360/375/390/414/430 (public + app): drawer = full viewport height,
  links ≥44px and hit-testable, link tap navigates + closes, backdrop tap
  closes, works after refresh, 0 horizontal overflow, 0 console errors.
- **Team images:** one `PhotoFrame` for lead/co-leader/members — identical
  square container, photo `object-contain` centered (complete, uncropped,
  undistorted at any original aspect: 1.34 landscape to 0.68 portrait),
  letterbox filled with a blurred darkened copy of the same photo over the
  theme surface. Inline `height:100%` is required because the global
  unlayered `img{height:auto}` overrides Tailwind's layered `h-full`.
  Verified geometrically + screenshots at 360/390/768/1280: all 6 frames
  square, full photo inside frame, 0 overflow.
- 37/37 tests, typecheck, production build pass. Screenshots:
  `../mobile-qa/public-menu-open-*.png`, `app-menu-open-390.png`,
  `team-contain-{360,390,768,1280}.png`.

## 2026-12-19 — Landing cleanup, About restructure, footer, King Eyewear removal

Per Muhammad Shaf's instruction (2026-12-19): King Eyewear Fashion removed
entirely from Our Team (grep: zero occurrences in `src/`); the page now
focuses exclusively on SHIELD-X and its team members, with the SHIELD-X
team-collaboration card retained. Landing shortened to five sections
(hero, what SHIELD-X does, four key capabilities, simple workflow, final
CTA) — measured height before: 3375px @1280 / 6206px @390. Detailed
content (problem, objectives, report structure, privacy approach,
limitations/intended use, team identity) consolidated into About
SHIELD-X, which is now the main information page; no duplicated
paragraphs between Home and About. Footer expanded to a professional
multi-column layout (brand + description, Navigation, Product, Legal,
copyright © 2026 SHIELD-X Team, security disclaimer); no invented
social/contact links. Not yet pushed — PR #1 branch update needs
separate approval.

## 2026-12-19 — Separate Features & How It Works pages, premium landing

Per Muhammad Shaf's instruction (2026-12-19): Features (`#/features`) and
How It Works (`#/how-it-works`) are now dedicated, lazy-loaded pages instead
of landing-page sections. Features details all eight capabilities (what it
does + developer value + icon visual panel, alternating layout, honest
prototype-scope note); How It Works is a six-step visual timeline with
You/Platform/Scanners/AI actor labels keeping the scanner-detects /
AI-explains boundary explicit. Landing is a short premium page (hero with
Get Started + Explore Features, value proposition, four capability
highlights linking to Features, compact workflow preview linking to How It
Works, final CTA) — measured height 2538 -> 2524px @1280 and 4966 -> 4692px
@390 despite the larger footer. Public navigation is now Home | Features |
How It Works | About SHIELD-X | Our Team, each its own route (scroll-to-
section removed entirely, including footer Product links and auth header);
desktop nav shows at lg+ (five links + brand + auth verified fitting at
1024/1280), hamburger drawer below lg with the same five links. Verified in
headless Chrome: direct load + refresh of both new routes, desktop and
mobile nav click journeys across all five public pages with correct active
indicators, CTA checks, landing/features/how/about/team x
320/360/375/390/414/430/768/1280 = 40 combos with 0 overflow and 0 console
errors (65 checks total, all pass); 37/37 tests, typecheck, production
build pass. Screenshots: `../mobile-qa/{landing-premium,features,how-it-works}-{1280,390}.png`.
Not yet pushed — PR #1 branch update needs separate approval.
