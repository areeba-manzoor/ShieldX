<div align="center">

<img src="docs/assets/hero-banner.svg" alt="SHIELD-X — Scan, Understand, Secure" width="100%"/>

<img src="frontend/src/assets/brand/logo.jpg" alt="Official SHIELD-X logo" width="110"/>

# SHIELD-X

### Build with AI. Ship with Confidence.

**An AI-assisted application security platform that analyzes authorized source-code
repositories, organizes evidence-backed security findings, and helps developers
understand vulnerabilities and remediation.**

[![Status: Hackathon Prototype](https://img.shields.io/badge/status-hackathon%20prototype-0D2A52?style=for-the-badge)](https://shieldx-by-st.vercel.app/)
[![Frontend: React 19](https://img.shields.io/badge/frontend-React%2019-3B82F6?style=for-the-badge&logo=react&logoColor=white)](#technology-stack)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](#technology-stack)
[![Tailwind CSS 4](https://img.shields.io/badge/Tailwind%20CSS-4.1-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](#technology-stack)
[![Backend: Express 5](https://img.shields.io/badge/backend-Express%205-22D3EE?style=for-the-badge&logo=express&logoColor=black)](#technology-stack)
[![Database: PostgreSQL](https://img.shields.io/badge/database-PostgreSQL-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)](#database-design)
[![Tests: 37 passing](https://img.shields.io/badge/frontend%20tests-37%20passing-12B76A?style=for-the-badge)](#testing-and-verification)

**[Live Website](https://shieldx-by-st.vercel.app/)** ·
**[Features](#key-features)** ·
**[How It Works](#how-it-works)** ·
**[Architecture](#system-architecture)** ·
**[Getting Started](#installation-and-local-setup)** ·
**[Team](#project-team-and-credits)**

</div>

> **Scanners detect. AI explains.**
> Real security scanners and deterministic rules detect vulnerabilities.
> AI assists with understanding impact and remediation — it is **not** the
> independent vulnerability detection engine, and SHIELD-X never guarantees
> that an application is completely secure.

---

## Table of Contents

- [Project Overview](#project-overview)
- [Project Module — VibeGuard](#project-module--vibeguard)
- [Key Features](#key-features)
- [How It Works](#how-it-works)
- [System Architecture](#system-architecture)
- [Technology Stack](#technology-stack)
- [Project Structure](#project-structure)
- [Installation and Local Setup](#installation-and-local-setup)
- [Environment Variables](#environment-variables)
- [API Overview](#api-overview)
- [Security and Privacy](#security-and-privacy)
- [Database Design](#database-design)
- [Screenshots and Product Preview](#screenshots-and-product-preview)
- [Testing and Verification](#testing-and-verification)
- [Project Status and Roadmap](#project-status-and-roadmap)
- [Contribution Guidelines](#contribution-guidelines)
- [Project Team and Credits](#project-team-and-credits)
- [License and Legal Information](#license-and-legal-information)
- [Contact and Project Links](#contact-and-project-links)

---

## Project Overview

Modern applications are increasingly built quickly with AI coding tools. That speed
is valuable, but generated or rapidly written code can ship with hardcoded secrets,
injection flaws, missing authorization checks, unsafe file handling, and vulnerable
dependencies — often without the developer realizing it.

**SHIELD-X** is an AI-assisted application security platform designed to close that
gap. A developer submits an **authorized Git repository URL**, the platform analyzes
the source code with configured security scanners, and every finding is presented
with severity, exact file and line evidence, impact, and practical remediation
guidance.

### Who it is for

- Beginner and solo developers building with AI coding tools
- Students and hackathon teams shipping fast who still want a security review step
- Small teams that need understandable findings, not raw scanner noise

### What makes the approach useful

| Principle | Meaning |
| --- | --- |
| **Evidence-backed findings** | Every finding points to a real file, line, and scanner result — never an invented issue |
| **Scanners detect, AI explains** | Detection stays deterministic and verifiable; AI translates findings into plain language |
| **Authorized repositories only** | Users scan only repositories they own or have explicit permission to assess |
| **No code execution** | Repository content is treated as untrusted input and is never run by default |
| **Honest scope** | No fake statistics, no fabricated progress, no guarantee of complete security |

---

## Project Module — VibeGuard

**VibeGuard** is the first SHIELD-X module: a source-code security scanner for
authorized Git repositories. It owns the scan workflow end to end — submission,
validation, analysis, findings, explanations, reports, and history.

| Component | Responsibility | Status |
| --- | --- | --- |
| Repository submission UI | Submit an authorized Git repository URL (no ZIP upload) | ✅ Implemented (frontend) |
| Repository URL validation | Strict owner/repository format; rejects ports, query strings, fragments, token smuggling | ✅ Implemented (frontend) |
| Authentication | Register / login / current-user endpoints with auth middleware | ✅ Implemented (backend) |
| Database schema | Four core tables with SQL migrations | ✅ Implemented (backend) |
| Dashboard, findings, reports UI | Severity overview, finding details, report view, scan history and comparison | ✅ Implemented (frontend) |
| Project / scan / findings / report APIs | REST endpoints the frontend already calls | 🔄 In development (backend) |
| Isolated repository cloning | Clone and process repositories in an isolated environment | 📋 Planned (backend) |
| Project validation | Verify project structure and supported technologies before scanning | 📋 Planned (backend) |
| Security scanning layer | Configured scanners — candidate tools: Semgrep, Gitleaks, npm audit | 📋 Planned (backend) |
| Finding normalization | Convert scanner output into one evidence-backed finding format | 📋 Planned (backend) |
| AI-assisted explanations | Explain real findings, impact, and remediation in plain language | 📋 Planned |
| Google / GitHub OAuth | Provider sign-in buttons exist in the UI | 📋 Planned (presentation-only today) |

> Status key: ✅ Implemented · 🔄 In development · 📋 Planned.
> Planned components are never presented as completed functionality.

---

## Key Features

| Feature | Purpose | Developer value | Status |
| --- | --- | --- | --- |
| **Repository-Based Security Analysis** | Analyze an authorized Git repository from its URL | No manual code uploads; the real project is assessed | UI ✅ · scanning 📋 |
| **Evidence-Based Findings** | Each finding carries file, line, and scanner evidence | Findings can be verified instead of trusted blindly | UI ✅ · pipeline 📋 |
| **Severity Classification** | Critical, High, Medium, Low, Informational | Fix the most dangerous issues first | ✅ Implemented |
| **AI-Assisted Explanations** | Plain-language impact and fix guidance for real findings | Beginners understand *why* something is risky | 📋 Planned |
| **Remediation Recommendations** | Concrete fix direction stored with each finding | Shorter path from detection to resolution | Schema ✅ · generation 📋 |
| **Findings Management** | Search, filter by severity/category, sort, paginate | Large result sets stay manageable | ✅ Implemented (frontend) |
| **Scan History & Comparison** | Every scan is its own record; compare new / still present / resolved | Progress is measurable across rescans | UI ✅ · APIs 🔄 |
| **Security Reports** | Report view with checks performed/not performed and limitations | Shareable, honest summary of a scan | UI ✅ · generation 📋 |
| **Secure Repository Processing** | Isolated cloning, no script execution, secret redaction | Scanning untrusted code must not create new risk | Design requirement 📋 |

---

## How It Works

```mermaid
flowchart TD
    A["1 · Connect Repository<br/>User submits an authorized Git URL"] --> B["2 · Validate Repository<br/>URL, access and safety checks"]
    B --> C["3 · Security Analysis<br/>Configured scanners analyze source code"]
    C --> D["4 · Review Findings<br/>Severity, evidence, file and line"]
    D --> E["5 · AI-Assisted Explanations<br/>Impact and remediation in plain language"]
    E --> F["6 · Reports and Remediation<br/>Fix, rescan, and verify resolution"]
    F -.->|"rescan"| A
```

1. **Connect Repository** — The user signs in and submits a Git repository URL they
   own or have explicit permission to scan. That URL is the only submission method:
   no ZIP uploads, and users are never asked to paste a personal access token.
2. **Validate Repository** — The platform validates the URL format and checks that
   the repository can be processed safely before any analysis begins.
3. **Security Analysis** — Configured scanners analyze supported source code and
   security indicators in isolation. Repository code is analyzed, never executed.
4. **Review Findings** — Findings are normalized and organized by severity, with
   evidence and exact file locations in the dashboard.
5. **AI-Assisted Explanations** — AI explains actual scanner findings: what they
   mean, their possible impact, and how to remediate them. AI does not invent or
   independently detect vulnerabilities.
6. **Reports and Remediation** — The user reviews the report, applies fixes, and
   rescans. A finding counts as resolved only when a follow-up scan no longer
   detects it.

---

## System Architecture

```mermaid
flowchart LR
    subgraph Client["Frontend — React 19 + TypeScript + Vite"]
        UI["Public pages · Auth · Dashboard<br/>Findings · Reports · History"]
    end
    subgraph Server["Backend API — Node.js + Express 5 + TypeScript"]
        AUTH["Auth routes + middleware"]
        API["Projects / Scans / Findings / Reports API"]
        SCAN["Repository processing +<br/>security scanning layer"]
        AI["AI explanation layer"]
    end
    DB[("PostgreSQL<br/>USERS · PROJECTS_SCANS<br/>FINDINGS · REPORTS")]
    REPO["Authorized Git repository"]
    UI -->|"HTTPS / JSON"| AUTH
    UI -->|"HTTPS / JSON"| API
    API --> SCAN
    SCAN -->|"validated clone"| REPO
    SCAN -->|"normalized findings"| DB
    API --> AI
    AI -->|"explanations for real findings"| API
    AUTH --> DB
    API --> DB
```

| Component | Responsibility | Status |
| --- | --- | --- |
| **Frontend** (`frontend/`) | Public site, authentication UI, dashboard, scan workflow, findings, reports, history, settings; mobile-first responsive design | ✅ Implemented |
| **Backend API** (`backend/`) | Express 5 + TypeScript REST API; health check and auth routes live today | 🔄 In development |
| **Auth layer** | Register, login, current user, protected-route middleware (Supabase-backed) | ✅ Implemented |
| **Repository processing** | URL validation today in the frontend; isolated cloning and project validation in the backend | 🔄 / 📋 |
| **Security scanning layer** | Configured scanners producing evidence-backed findings (candidates: Semgrep, Gitleaks, npm audit) | 📋 Planned |
| **AI explanation layer** | Plain-language impact and remediation for scanner findings, with secret redaction and minimal context | 📋 Planned |
| **Database** | PostgreSQL with exactly four core tables; SQL migrations in `backend/src/database/migrations/` | ✅ Schema implemented |
| **Reporting** | Report records (`pdf` / `json` / `html`) linked to scans and users; report UI implemented | 🔄 In development |

**Data flow:** the frontend talks only to the backend API over JSON. The backend
owns repository access, scanning, AI calls, and all database writes. Secrets and
AI provider keys never reach the browser.

**Security boundaries:** repository content is untrusted input; scanning runs in
isolation without executing repository scripts or hooks; user records are scoped
to their owner; secrets are redacted before any external AI processing.

---

## Technology Stack

### Frontend — implemented

| Technology | Version | Purpose |
| --- | --- | --- |
| React | 19.1 | Component-based user interface |
| TypeScript | 5.8 | Type-safe code and typed data models |
| Vite | 6.3 | Dev server, production build, route-level code splitting |
| Tailwind CSS | 4.1 | Utility-first styling and design tokens |
| Lucide React | 1.94 | Consistent iconography |
| Inter Variable (Fontsource) | 5.3 | Self-hosted typography |
| Vitest | 3.2 | Automated unit tests |

### Backend — in development

| Technology | Version | Purpose |
| --- | --- | --- |
| Node.js + Express | Express 5.3 | REST API server |
| TypeScript | 7.1 | Type-safe backend code |
| PostgreSQL (`pg`) | 8.23 | Primary database |
| Supabase JS | 2.120 | Auth and database client |
| dotenv | 18.0 | Environment configuration |
| tsx | 4.23 | TypeScript dev runner and migrations |

### Planned

| Area | Candidate approach | Status |
| --- | --- | --- |
| Security scanning | Semgrep, Gitleaks, npm audit — selected by compatibility and time | 📋 Planned |
| AI explanations | External AI API with redacted, minimal finding context | 📋 Planned |
| OAuth | Google and GitHub provider sign-in | 📋 Planned (UI presentation-only) |
| Deployment | Frontend prototype live on Vercel; backend hosting to be finalized | 🔄 In progress |

---

## Project Structure

```text
ShieldX/
├── README.md                  # This document
├── docs/
│   └── assets/                # README banner and genuine product screenshots
├── frontend/                  # React + TypeScript + Vite application
│   ├── public/
│   │   ├── favicon.jpg
│   │   └── legal/             # Official Privacy Policy & Terms (PDF + DOCX)
│   ├── docs/                  # Frontend audit and delivery report
│   └── src/
│       ├── assets/            # Official logo and team photographs
│       ├── components/        # Layouts, navigation, UI component library, motion
│       ├── content/           # Team profiles and verbatim legal content
│       ├── lib/               # Router, API client, logic, sample data, tests
│       ├── pages/             # Landing, Features, How It Works, About, Team,
│       │                      # Auth, Dashboard, Scans, Findings, Reports, Settings
│       ├── types.ts           # Typed models for the four core entities
│       └── main.tsx           # Application entry point
└── backend/                   # Node.js + Express + TypeScript API
    └── src/
        ├── config/            # Database and Supabase configuration
        ├── controllers/       # Request handlers (auth today)
        ├── database/
        │   ├── migrate.ts     # Migration runner
        │   └── migrations/    # SQL for the four core tables
        ├── middleware/        # Authentication middleware
        ├── routes/            # API route definitions
        ├── app.ts             # Express application and route mounting
        └── server.ts          # Server entry point
```

---

## Installation and Local Setup

### Prerequisites

- Node.js 18 or newer and npm
- Git
- For the backend: a PostgreSQL database (for example via Supabase)

### Clone the repository

```bash
git clone https://github.com/areeba-manzoor/ShieldX.git
cd ShieldX
```

### Frontend

```bash
cd frontend
npm install
npm run dev        # development server
```

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm test` | Run the Vitest unit test suite (37 tests) |
| `npm run typecheck` | TypeScript type checking |
| `npm run build` | Type-check and create the production build |
| `npm run preview` | Preview the production build locally |

By default the frontend runs in **sample mode** (`VITE_DATA_MODE=sample`): the
complete product can be reviewed with a small internal dataset and no network
calls. To use the real backend, copy `frontend/.env.example` to `frontend/.env`
and set `VITE_DATA_MODE=api` with `VITE_API_BASE_URL` pointing at the backend.
Sample data is never mixed into API mode.

### Backend

```bash
cd backend
npm install
cp .env.example .env   # then fill in your own values — never commit .env
npm run db:migrate     # apply the four-table SQL migrations
npm run dev            # start the API with tsx watch
```

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the API in watch mode (`tsx watch src/server.ts`) |
| `npm run db:migrate` | Run database migrations |
| `npm run build` | Compile TypeScript to `dist/` |
| `npm start` | Run the compiled server (`node dist/server.js`) |

> The backend is under active development. Auth endpoints and the database schema
> are implemented; project, scan, findings, and report endpoints plus the scanning
> pipeline are being built. Setup details may change as the backend grows.

---

## Environment Variables

### Frontend (`frontend/.env`)

| Variable | Required | Purpose | Example |
| --- | --- | --- | --- |
| `VITE_DATA_MODE` | No (default `sample`) | `sample` for the internal preview dataset, `api` for the real backend | `sample` |
| `VITE_API_BASE_URL` | Only in `api` mode | Base URL of the SHIELD-X backend API | `http://localhost:5000` |

> Never put secrets or API keys in frontend variables — `VITE_*` values are
> shipped to the browser.

### Backend (`backend/.env`)

| Variable | Required | Purpose | Example |
| --- | --- | --- | --- |
| `PORT` | No (default `5000`) | Port the API server listens on | `5000` |
| `DATABASE_URL` | Yes | PostgreSQL connection string | `postgresql://user:password@host:5432/dbname` |

Real secret values must never be committed. Only placeholder names belong in
`.env.example` files.

---

## API Overview

Implemented today:

| Method | Endpoint | Purpose | Status |
| --- | --- | --- | --- |
| `GET` | `/health` | Service health check | ✅ Implemented |
| `POST` | `/api/auth/register` | Register a new user | ✅ Implemented |
| `POST` | `/api/auth/login` | Log in | ✅ Implemented |
| `GET` | `/api/auth/me` | Current user profile (protected) | ✅ Implemented |

Agreed API surface the frontend already calls, being implemented in the backend:

| Method | Endpoint | Purpose | Status |
| --- | --- | --- | --- |
| `GET` | `/api/projects` | List the user's projects/scans | 🔄 In development |
| `POST` | `/api/projects` | Submit a repository for scanning | 🔄 In development |
| `GET` | `/api/projects-scans/:id` | Scan details and status | 🔄 In development |
| `POST` | `/api/projects-scans/:id/rescan` | Rescan a repository | 🔄 In development |
| `GET` | `/api/projects-scans/:id/findings` | Findings for a scan | 🔄 In development |
| `GET` | `/api/findings/:id` | Single finding details | 🔄 In development |
| `GET` | `/api/projects-scans/:id/report` | Security report for a scan | 🔄 In development |

---

## Security and Privacy

SHIELD-X scans other people's code, so its own security posture matters as much
as the findings it reports. Controls are separated honestly below.

### Implemented today

- **Strict repository URL validation** in the frontend — only the
  owner/repository format is accepted; ports, query strings, fragments, deep
  paths, and embedded tokens are rejected.
- **Authorized-only submission model** — the product only accepts Git repository
  URLs, never ZIP uploads or pasted personal access tokens.
- **No secrets in the frontend** — no API keys in browser code or `VITE_*`
  variables; passwords are never stored in the browser.
- **Authenticated API routes** — backend auth middleware protects user endpoints,
  and records are scoped to their owner in the schema.
- **Honest reporting** — reports state checks performed, checks not performed,
  and limitations; no complete-security guarantee is ever claimed.

### Design requirements for the scanning backend

These are agreed requirements for the in-development scanning pipeline, not yet
all implemented:

- Validate repository URLs and supported hosts server-side; prevent SSRF and
  internal-network access.
- Clone and process repositories in isolated environments with timeouts and
  resource limits.
- Never execute untrusted repository scripts, hooks, or code by default.
- Treat all repository content as untrusted input, including prompt-injection
  attempts inside source files and comments.
- Redact secrets from stored evidence, logs, and any external AI request; send
  only the minimal context needed for an explanation.
- Enforce per-user access control on every project, scan, finding, and report.
- Minimize source-code retention and clearly disclose when data is transmitted
  to external AI services.

---

## Database Design

The core data model contains **exactly four tables**. SQL migrations are
implemented in `backend/src/database/migrations/`.

```mermaid
erDiagram
    USERS ||--o{ PROJECTS_SCANS : "owns"
    USERS ||--o{ REPORTS : "owns"
    PROJECTS_SCANS ||--o{ FINDINGS : "produces"
    PROJECTS_SCANS ||--o{ REPORTS : "summarized by"
    USERS {
        uuid id PK
        varchar full_name
        varchar email UK
        varchar role
        timestamptz created_at
    }
    PROJECTS_SCANS {
        uuid id PK
        uuid user_id FK
        varchar project_name
        text repository_url
        varchar branch
        varchar commit_sha
        varchar scan_status
        timestamptz started_at
        timestamptz completed_at
        timestamptz created_at
    }
    FINDINGS {
        uuid id PK
        uuid project_scan_id FK
        varchar title
        text description
        varchar severity
        varchar status
        text file_path
        int line_number
        varchar cwe_id
        text recommendation
        timestamptz created_at
    }
    REPORTS {
        uuid id PK
        uuid project_scan_id FK
        uuid user_id FK
        varchar report_name
        varchar report_format
        text file_url
        text summary
        timestamptz generated_at
    }
```

| Table | Responsibility |
| --- | --- |
| `USERS` | Registered users; unique email; role is `user` or `admin` |
| `PROJECTS_SCANS` | Project and scan combined — **every scan or rescan is a separate row**; status `pending` / `running` / `completed` / `failed` |
| `FINDINGS` | Scanner findings per scan; severity `critical` / `high` / `medium` / `low` / `info`; status `open` / `fixed` / `accepted`; file, line, and CWE evidence |
| `REPORTS` | Generated reports per scan and user; format `pdf` / `json` / `html` |

---

## Screenshots and Product Preview

Genuine screenshots of the current frontend (sample-data preview mode):

| Landing page | Features page |
| --- | --- |
| ![SHIELD-X landing page](docs/assets/landing.jpg) | ![SHIELD-X features page](docs/assets/features.jpg) |

| How It Works page | Dashboard |
| --- | --- |
| ![SHIELD-X how it works page](docs/assets/how-it-works.jpg) | ![SHIELD-X dashboard](docs/assets/dashboard.jpg) |

---

## Testing and Verification

- **37/37 frontend unit tests pass** (Vitest): repository URL and branch
  validation, findings filtering/sorting/pagination, severity counts, and scan
  comparison — including duplicate-finding and incomplete-scan cases.
- TypeScript typecheck passes with zero errors; production build succeeds with
  route-level code splitting.
- Headless Chrome verification across desktop, tablet, and mobile widths
  (320–1280px): zero horizontal overflow, zero console errors, real-click
  navigation journeys, and mobile drawer tap tests.
- A full engineering audit (logic, architecture, security, accessibility,
  performance) is documented in
  [`frontend/docs/FRONTEND-AUDIT-AND-DELIVERY.md`](frontend/docs/FRONTEND-AUDIT-AND-DELIVERY.md).

---

## Project Status and Roadmap

SHIELD-X is a **hackathon prototype** under active development by a student team.

### ✅ Completed

- Complete frontend: landing, Features, How It Works, About, Our Team, legal
  pages, authentication UI, dashboard, scan workflow, findings, reports, history,
  settings — mobile-first and responsive
- Official branding, team profiles with real photographs, verbatim Privacy
  Policy and Terms & Conditions pages
- Backend foundation: Express 5 + TypeScript server, health check, Supabase-backed
  auth endpoints and middleware
- Four-table PostgreSQL schema with SQL migrations

### 🔄 In progress

- Backend project / scan / findings / report APIs and frontend API-mode wiring
- Pull request review and merge of the completed frontend

### 📋 Planned

- Isolated repository cloning and project validation
- Scanner integrations (candidates: Semgrep, Gitleaks, npm audit)
- Finding normalization and evidence pipeline
- AI-assisted explanations with secret redaction
- Google / GitHub OAuth sign-in
- Report generation (PDF / JSON / HTML)
- Additional scanner integrations and expanded repository support
- Legal document placeholders (privacy contact, jurisdiction) to be finalized
  before any public launch

No release dates or completion percentages are promised; status above reflects
the actual repository state.

---

## Contribution Guidelines

SHIELD-X is developed by its project team. The following are **recommendations**
for anyone with repository access, not an official contribution policy:

- Work on a feature branch; never push directly to `main`.
- Open a pull request describing what changed, why, and how it was verified.
- Keep changes scoped: frontend work in `frontend/`, backend work in `backend/`.
- Run `npm test`, `npm run typecheck`, and `npm run build` in `frontend/`
  before requesting review.
- Develop security-consciously: never commit secrets, never weaken URL
  validation or access control, and treat repository content as untrusted.
- Report bugs and security concerns through GitHub Issues on this repository.
  Please do not disclose sensitive security details publicly before the team
  has had a chance to respond.

---

## Project Team and Credits

SHIELD-X is a **collaborative team project**, built together — not a solo product.

| Member | Role |
| --- | --- |
| **Muhammad Shaf** | Team Lead |
| **Areeba** | Co-Leader |
| Maryam Zahra | Team Member |
| Insha | Team Member |
| Abeeha Farrukh | Team Member |
| Nadia | Team Member |

Team profiles, photographs, and skills are on the
[Our Team](https://shieldx-by-st.vercel.app/) page of the live website.

---

## License and Legal Information

This repository does **not yet include a license file**, so no open-source
license is claimed. All rights are reserved by the SHIELD-X team unless a
license is added later.

The official **Privacy Policy** and **Terms & Conditions** are published in the
product and stored in this repository at
[`frontend/public/legal/`](frontend/public/legal/) (PDF and DOCX). Some
bracketed placeholders in those documents still need to be finalized by the
team before a public launch.

---

## Contact and Project Links

- **Live website:** https://shieldx-by-st.vercel.app/
- **Repository:** https://github.com/areeba-manzoor/ShieldX
- **Issues:** https://github.com/areeba-manzoor/ShieldX/issues
- **Frontend documentation:** [`frontend/README.md`](frontend/README.md) ·
  [`frontend/docs/FRONTEND-AUDIT-AND-DELIVERY.md`](frontend/docs/FRONTEND-AUDIT-AND-DELIVERY.md)

<div align="center">

**SHIELD-X — Scan · Understand · Secure**

*Scanners detect. AI explains. Developers ship with confidence.*

</div>
