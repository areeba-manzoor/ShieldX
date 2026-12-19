import type {
  AuthSession, CreateScanInput, Finding, FindingStatus, ProjectScan, Report, ScanStatus, User,
} from '../types';
import { SAMPLE_USER_ID, sampleFindings, sampleReportFor, sampleScans } from './sampleData';
import { SUPPORTED_HOSTS, validateRepositoryUrl } from './logic';

export { SUPPORTED_HOSTS, validateRepositoryUrl };

/**
 * Centralized SHIELD-X API client.
 * Endpoints: POST /api/auth/register|login, GET|POST /api/projects,
 * GET /api/projects-scans/:id, POST /api/projects-scans/:id/rescan,
 * GET /api/projects-scans/:id/findings, GET /api/findings/:id,
 * GET /api/projects-scans/:id/report.
 *
 * Data mode (VITE_DATA_MODE):
 *  - "sample" (default): product-preview mode. Reads/writes use the small
 *    central dataset in sampleData.ts plus localStorage, so the full UI
 *    can be reviewed before the backend is connected. No network calls.
 *  - "api": every call goes to VITE_API_BASE_URL. Sample data is never
 *    mixed in; failures surface as clean error/empty states.
 * Never put backend secrets or AI keys in frontend env vars.
 * Client-side route protection is UX only — backend authorization decides.
 */

export const DATA_MODE: 'sample' | 'api' =
  (import.meta.env.VITE_DATA_MODE as string | undefined) === 'api' ? 'api' : 'sample';
const API_BASE_URL: string =
  (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/$/, '') ??
  'http://localhost:5000';

export interface ApiResult<T> { data: T; }

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) { super(message); this.status = status; }
}

const SESSION_KEY = 'shieldx_session';
const LOCAL_SCANS_KEY = 'shieldx_local_scans';
const LOCAL_FINDINGS_KEY = 'shieldx_local_findings';
const LOCAL_STATUS_KEY = 'shieldx_finding_status';

let unauthorizedHandler: (() => void) | null = null;
export function onUnauthorized(handler: () => void): void { unauthorizedHandler = handler; }

function readJson<T>(key: string, fallback: T): T {
  try { const raw = localStorage.getItem(key); return raw ? (JSON.parse(raw) as T) : fallback; }
  catch { return fallback; }
}
function writeJson(key: string, value: unknown): void {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage unavailable */ }
}

function isValidSession(value: unknown): value is AuthSession {
  if (!value || typeof value !== 'object') return false;
  const s = value as Partial<AuthSession>;
  return !!s.user && typeof s.user === 'object'
    && typeof s.user.user_id === 'string' && typeof s.user.full_name === 'string'
    && typeof s.user.email === 'string' && typeof s.token === 'string';
}
export function getSession(): AuthSession | null {
  // Corrupted/foreign storage values must never crash the shell.
  for (const store of [localStorage, sessionStorage]) {
    try {
      const raw = store.getItem(SESSION_KEY);
      if (!raw) continue;
      const parsed: unknown = JSON.parse(raw);
      if (isValidSession(parsed)) return parsed;
      store.removeItem(SESSION_KEY);
    } catch { /* storage unavailable or invalid JSON */ }
  }
  return null;
}
/**
 * Persist the session. remember=true -> localStorage (survives browser
 * restart); remember=false -> sessionStorage (cleared when the tab closes).
 * The token is the only credential material stored; passwords never are.
 */
export function saveSession(session: AuthSession | null, remember = true): void {
  try {
    localStorage.removeItem(SESSION_KEY);
    sessionStorage.removeItem(SESSION_KEY);
    if (session) (remember ? localStorage : sessionStorage).setItem(SESSION_KEY, JSON.stringify(session));
  } catch { /* storage unavailable */ }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const session = getSession();
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 8000);
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...init,
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        ...(session?.token ? { Authorization: `Bearer ${session.token}` } : {}),
        ...(init?.headers ?? {}),
      },
    });
  } catch {
    throw new ApiError('We could not reach the SHIELD-X service. Check your connection and try again.', 0);
  } finally { window.clearTimeout(timeout); }

  if (!response.ok) {
    let message = response.status >= 500
      ? 'Something went wrong on our side. Please try again in a moment.'
      : `Request failed (${response.status}).`;
    if (response.status < 500) {
      try {
        const body = (await response.json()) as { message?: string; error?: string };
        const serverMessage = body.message ?? body.error;
        // Cap length: never render unbounded/internal server text in the UI.
        if (serverMessage && serverMessage.length <= 240) message = serverMessage;
      } catch { /* keep default */ }
    }
    if (response.status === 401) { saveSession(null); unauthorizedHandler?.(); }
    throw new ApiError(message, response.status);
  }
  return (await response.json()) as T;
}

/* ------------------------- Local (sample-mode) store ------------------------ */

function localScans(): ProjectScan[] {
  const local = readJson<ProjectScan[]>(LOCAL_SCANS_KEY, []);
  const ids = new Set(local.map((s) => s.scan_project_id));
  return [...local, ...sampleScans.filter((s) => !ids.has(s.scan_project_id))]
    .sort((a, b) => +new Date(b.started_at) - +new Date(a.started_at));
}
function localFindings(): Finding[] {
  const local = readJson<Finding[]>(LOCAL_FINDINGS_KEY, []);
  const overrides = readJson<Record<string, FindingStatus>>(LOCAL_STATUS_KEY, {});
  return [...local, ...sampleFindings].map((x) =>
    overrides[x.finding_id] ? { ...x, status: overrides[x.finding_id] } : x);
}
function persistLocalScan(scan: ProjectScan): void {
  const local = readJson<ProjectScan[]>(LOCAL_SCANS_KEY, []);
  writeJson(LOCAL_SCANS_KEY, [scan, ...local.filter((s) => s.scan_project_id !== scan.scan_project_id)]);
}
export function advanceLocalScanStatus(scanId: string, status: ScanStatus): ProjectScan | null {
  const scan = localScans().find((s) => s.scan_project_id === scanId);
  if (!scan) return null;
  const updated: ProjectScan = {
    ...scan, scan_status: status,
    ...(status === 'Completed' || status === 'Failed' ? { completed_at: new Date().toISOString() } : {}),
  };
  persistLocalScan(updated);
  return updated;
}
export function completeLocalScan(scanId: string): ProjectScan | null {
  if (localFindings().filter((x) => x.scan_project_id === scanId).length === 0) {
    const cloned = sampleFindings.filter((x) => x.scan_project_id === 'scan-1').map((x, i) => ({
      ...x, finding_id: `${scanId}-finding-${i + 1}`, scan_project_id: scanId,
      detected_at: new Date().toISOString(),
    }));
    writeJson(LOCAL_FINDINGS_KEY, [...cloned, ...readJson<Finding[]>(LOCAL_FINDINGS_KEY, [])]);
  }
  const scan = advanceLocalScanStatus(scanId, 'Completed');
  if (!scan) return null;
  const withCount = { ...scan, total_findings: localFindings().filter((x) => x.scan_project_id === scanId).length };
  persistLocalScan(withCount);
  return withCount;
}
export function updateLocalFindingStatus(findingId: string, status: FindingStatus): void {
  const overrides = readJson<Record<string, FindingStatus>>(LOCAL_STATUS_KEY, {});
  writeJson(LOCAL_STATUS_KEY, { ...overrides, [findingId]: status });
}

function localSession(fullName: string, email: string): AuthSession {
  const user: User = {
    user_id: SAMPLE_USER_ID, full_name: fullName || 'SHIELD-X User', email,
    created_at: new Date().toISOString(),
  };
  return { user, token: '' };
}

/* ---------------------------------- Auth --------------------------------- */

export async function register(fullName: string, email: string, password: string): Promise<ApiResult<AuthSession>> {
  if (DATA_MODE === 'sample') return { data: localSession(fullName, email) };
  const data = await request<AuthSession>('/api/auth/register', {
    method: 'POST', body: JSON.stringify({ full_name: fullName, email, password }),
  });
  return { data };
}
export async function login(email: string, password: string): Promise<ApiResult<AuthSession>> {
  if (DATA_MODE === 'sample') {
    const name = (email.split('@')[0] ?? 'SHIELD-X User').replace(/[._-]+/g, ' ')
      .replace(/\b\w/g, (c) => c.toUpperCase());
    return { data: localSession(name, email) };
  }
  const data = await request<AuthSession>('/api/auth/login', {
    method: 'POST', body: JSON.stringify({ email, password }),
  });
  return { data };
}

/* ------------------------------ Scans/projects --------------------------- */

export async function getProjects(): Promise<ApiResult<ProjectScan[]>> {
  if (DATA_MODE === 'sample') return { data: localScans() };
  return { data: await request<ProjectScan[]>('/api/projects') };
}
export async function createProject(input: CreateScanInput): Promise<ApiResult<ProjectScan>> {
  if (DATA_MODE === 'sample') {
    const scan: ProjectScan = {
      scan_project_id: `scan-${Date.now()}`,
      user_id: getSession()?.user.user_id ?? SAMPLE_USER_ID,
      project_name: input.project_name, repository_url: input.repository_url,
      branch: input.branch || undefined, scan_status: 'Queued', total_findings: 0,
      started_at: new Date().toISOString(),
    };
    persistLocalScan(scan);
    return { data: scan };
  }
  return { data: await request<ProjectScan>('/api/projects', { method: 'POST', body: JSON.stringify(input) }) };
}
export async function getScan(scanId: string): Promise<ApiResult<ProjectScan | null>> {
  if (DATA_MODE === 'sample')
    return { data: localScans().find((s) => s.scan_project_id === scanId) ?? null };
  return { data: await request<ProjectScan>(`/api/projects-scans/${encodeURIComponent(scanId)}`) };
}
export async function rescan(scanId: string): Promise<ApiResult<ProjectScan>> {
  if (DATA_MODE === 'sample') {
    const original = localScans().find((s) => s.scan_project_id === scanId);
    if (!original) throw new Error('Scan not found.');
    const scan: ProjectScan = {
      ...original, scan_project_id: `scan-${Date.now()}`,
      scan_status: 'Queued', total_findings: 0,
      started_at: new Date().toISOString(), completed_at: undefined, failure_reason: undefined,
    };
    persistLocalScan(scan);
    return { data: scan };
  }
  return { data: await request<ProjectScan>(`/api/projects-scans/${encodeURIComponent(scanId)}/rescan`, { method: 'POST' }) };
}

/* -------------------------------- Findings ------------------------------- */

export async function getScanFindings(scanId: string): Promise<ApiResult<Finding[]>> {
  if (DATA_MODE === 'sample')
    return { data: localFindings().filter((x) => x.scan_project_id === scanId) };
  return { data: await request<Finding[]>(`/api/projects-scans/${encodeURIComponent(scanId)}/findings`) };
}
export async function getAllFindings(): Promise<ApiResult<Finding[]>> {
  if (DATA_MODE === 'sample') return { data: localFindings() };
  const projects = await request<ProjectScan[]>('/api/projects');
  const perScan = await Promise.all(projects.map((p) =>
    request<Finding[]>(`/api/projects-scans/${encodeURIComponent(p.scan_project_id)}/findings`)));
  return { data: perScan.flat() };
}
export async function getFinding(findingId: string): Promise<ApiResult<Finding | null>> {
  if (DATA_MODE === 'sample')
    return { data: localFindings().find((x) => x.finding_id === findingId) ?? null };
  return { data: await request<Finding>(`/api/findings/${encodeURIComponent(findingId)}`) };
}

/* --------------------------------- Report -------------------------------- */

export async function getReport(scanId: string): Promise<ApiResult<Report | null>> {
  if (DATA_MODE === 'sample') {
    const scan = localScans().find((s) => s.scan_project_id === scanId);
    return { data: scan ? sampleReportFor(scan, localFindings()) : null };
  }
  return { data: await request<Report>(`/api/projects-scans/${encodeURIComponent(scanId)}/report`) };
}
