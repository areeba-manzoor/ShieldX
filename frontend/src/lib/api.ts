import type {
  AuthSession, CreateScanInput, Finding, FindingStatus, ProjectScan, Report, ScanStatus, Severity, User,
} from '../types';
import { SAMPLE_USER_ID, sampleFindings, sampleReportFor, sampleScans } from './sampleData';
import { SUPPORTED_HOSTS, validateRepositoryUrl } from './logic';

export { SUPPORTED_HOSTS, validateRepositoryUrl };

/**
 * Centralized SHIELD-X API client.
 * Endpoints: POST /api/auth/register|login, GET /api/auth/me,
 * POST /api/scans, GET /api/scans/history, GET /api/scans/:scanId.
 *
 * Data mode (VITE_DATA_MODE):
 *  - "sample" (default): illustrative preview records from sampleData.ts
 *    plus localStorage. No network calls; preview records are not live data.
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
    && typeof s.user.id === 'string'
    && (s.user.full_name === undefined || typeof s.user.full_name === 'string')
    && typeof s.user.email === 'string' && typeof s.access_token === 'string';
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

async function request<T>(
  path: string, init?: RequestInit, timeoutMs = 15000, token?: string, notifyUnauthorized = true,
): Promise<T> {
  const session = getSession();
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), timeoutMs);
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...init,
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        ...(token || session?.access_token ? { Authorization: `Bearer ${token ?? session?.access_token}` } : {}),
        ...(init?.headers ?? {}),
      },
    });
  } catch {
    if (controller.signal.aborted) {
      const message = path === '/api/scans'
        ? 'The scan request timed out after 10 minutes. No result was received. The backend may still be processing or may have saved the scan; check My Scans before retrying.'
        : 'The request took too long. Please try again.';
      throw new ApiError(message, 408);
    }
    const message = path === '/api/scans'
      ? 'The connection was lost before the scan result arrived. Check My Scans before retrying to avoid starting a duplicate scan.'
      : 'We could not reach the SHIELD-X service. Check your connection and try again.';
    throw new ApiError(message, 0);
  } finally { window.clearTimeout(timeout); }

  let body: unknown;
  try { body = await response.json(); }
  catch { throw new ApiError('The SHIELD-X service returned an invalid response.', response.status); }

  if (!response.ok) {
    let message = response.status >= 500
      ? path === '/api/scans'
        ? 'The scan could not be completed. Check My Scans for its recorded status before trying again.'
        : 'Something went wrong on our side. Please try again in a moment.'
      : `Request failed (${response.status}).`;
    if (response.status < 500) {
      const errorBody = body as { message?: string; error?: string };
      const serverMessage = errorBody.message ?? errorBody.error;
      if (serverMessage && serverMessage.length <= 240) message = serverMessage;
    }
    if (response.status === 401 && notifyUnauthorized) { saveSession(null); unauthorizedHandler?.(); }
    throw new ApiError(message, response.status);
  }
  const envelope = body as { success?: boolean; message?: string; data?: T };
  if (envelope?.success === false) {
    throw new ApiError(envelope.message || 'The request could not be completed.', response.status);
  }
  return body as T;
}

function responseData<T>(body: unknown): T {
  if (body && typeof body === 'object' && 'data' in body) return (body as { data: T }).data;
  return body as T;
}

interface AuthApiResponse {
  user: { id: string; email?: string; full_name?: string; created_at?: string };
  session: { access_token: string } | null;
}

interface ApiScan {
  id: string;
  user_id?: string;
  project_name: string;
  repository_url: string;
  branch?: string | null;
  commit_sha?: string | null;
  scan_status: string;
  started_at?: string | null;
  completed_at?: string | null;
  total_findings?: number;
  total_reports?: number;
  critical?: number;
  high?: number;
}

interface ApiFinding {
  id: string;
  project_scan_id?: string;
  title: string;
  description?: string | null;
  severity: string;
  status: string;
  file_path?: string | null;
  line_number?: number | null;
  cwe_id?: string | null;
  recommendation?: string | null;
  scanner?: string | null;
  rule_id?: string | null;
  reference_url?: string | null;
  created_at?: string;
}

interface ApiReport {
  id: string;
  project_scan_id: string;
  report_name: string;
  report_format: string;
  file_url?: string | null;
  summary?: string | null;
  generated_at?: string;
}

interface StoredReportSummary {
  summary?: {
    totalFindings?: number;
    critical?: number;
    high?: number;
    medium?: number;
    low?: number;
    info?: number;
  };
  scanners?: {
    scanner: string;
    status: string;
    error?: string;
    findings?: {
      scanner?: string;
      title?: string;
      ruleId?: string;
      filePath?: string | null;
      lineNumber?: number | null;
      description?: string;
    }[];
  }[];
  aiReport?: {
    status?: 'generated' | 'unavailable' | 'skipped';
    findings?: { findingIndex: number; explanation: string; impact: string; remediation: string }[];
  };
}

interface AiFinding {
  findingIndex: number;
  explanation: string;
  impact: string;
  remediation: string;
}

interface ApiScanDetails {
  scan: ApiScan;
  findings: ApiFinding[];
  reports: ApiReport[];
}

export interface ScanDetails {
  scan: ProjectScan;
  findings: Finding[];
  reports: Report[];
}

function scanStatus(value: string): ScanStatus {
  const labels: Record<string, ScanStatus> = {
    pending: 'Pending', running: 'Running', completed: 'Completed',
    partial: 'Partial', failed: 'Failed',
  };
  const mapped = labels[value.toLowerCase()];
  if (!mapped) throw new ApiError(`Unsupported scan status returned by the backend: ${value}`, 502);
  return mapped;
}

function severity(value: string): Severity {
  const labels: Record<string, Severity> = {
    critical: 'Critical', high: 'High', medium: 'Medium', low: 'Low', info: 'Informational',
  };
  const mapped = labels[value.toLowerCase()];
  if (!mapped) throw new ApiError(`Unsupported finding severity returned by the backend: ${value}`, 502);
  return mapped;
}

function findingStatus(value: string): FindingStatus {
  const labels: Record<string, FindingStatus> = {
    open: 'Open', fixed: 'Fixed', accepted: 'Accepted',
  };
  const mapped = labels[value.toLowerCase()];
  if (!mapped) throw new ApiError(`Unsupported finding status returned by the backend: ${value}`, 502);
  return mapped;
}

function mapScan(row: ApiScan, findingCount = row.total_findings ?? 0): ProjectScan {
  return {
    scan_project_id: row.id,
    ...(row.user_id ? { user_id: row.user_id } : {}),
    project_name: row.project_name,
    repository_url: row.repository_url,
    // The backend currently persists a hard-coded branch value, not the fetched default branch.
    scan_status: scanStatus(row.scan_status),
    total_findings: findingCount,
    ...(row.total_reports != null ? { total_reports: row.total_reports } : {}),
    ...(row.started_at ? { started_at: row.started_at } : {}),
    ...(row.completed_at ? { completed_at: row.completed_at } : {}),
  };
}

function parseStoredSummary(raw?: string | null): StoredReportSummary | null {
  if (!raw) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed as StoredReportSummary : null;
  } catch {
    return null;
  }
}

function scannerFindingKey(finding: {
  scanner?: string | null;
  title?: string | null;
  ruleId?: string | null;
  filePath?: string | null;
  lineNumber?: number | null;
  description?: string | null;
}): string {
  return [
    finding.scanner ?? '',
    finding.ruleId ?? '',
    finding.filePath ?? '',
    finding.lineNumber ?? '',
    finding.title ?? '',
    finding.description ?? '',
  ].join('|');
}

function explanationMap(summary: StoredReportSummary | null): Map<string, AiFinding> {
  const byIndex = new Map((summary?.aiReport?.findings ?? []).map((item) => [item.findingIndex, item]));
  const candidates = new Map<string, AiFinding[]>();
  let index = 0;
  for (const scanner of summary?.scanners ?? []) {
    for (const source of scanner.findings ?? []) {
      const explanation = byIndex.get(index++);
      if (!explanation) continue;
      const key = scannerFindingKey({ ...source, scanner: source.scanner ?? scanner.scanner });
      candidates.set(key, [...(candidates.get(key) ?? []), explanation]);
    }
  }
  const map = new Map<string, AiFinding>();
  for (const [key, matches] of candidates) {
    if (matches.length === 1) map.set(key, matches[0]!);
  }
  return map;
}

function mapReport(row: ApiReport): Report {
  const stored = parseStoredSummary(row.summary);
  const scanners = stored?.scanners ?? [];
  const performed = scanners.filter((scanner) => scanner.status === 'completed')
    .map((scanner) => `${scanner.scanner} completed`);
  const notPerformed = scanners.filter((scanner) => scanner.status !== 'completed')
    .map((scanner) => `${scanner.scanner} ${scanner.status}${scanner.error ? `: ${scanner.error}` : ''}`);
  const counts = stored?.summary;
  const summary = counts
    ? `${counts.totalFindings ?? 0} findings: ${counts.critical ?? 0} critical, ${counts.high ?? 0} high, ${counts.medium ?? 0} medium, ${counts.low ?? 0} low, ${counts.info ?? 0} informational.`
    : row.summary ?? '';
  return {
    report_id: row.id,
    scan_project_id: row.project_scan_id,
    report_format: row.report_format,
    generated_at: row.generated_at ?? '',
    summary,
    checks_performed: performed,
    checks_not_performed: notPerformed,
    limitations: [],
    ...(stored?.aiReport?.status ? { ai_status: stored.aiReport.status } : {}),
    scanners: scanners.map(({ scanner, status, error }) => ({ scanner, status, ...(error ? { error } : {}) })),
  };
}

function mapFinding(row: ApiFinding, explanations: Map<string, AiFinding>, scanId: string): Finding {
  const key = scannerFindingKey({
    scanner: row.scanner, title: row.title, ruleId: row.rule_id,
    filePath: row.file_path, lineNumber: row.line_number, description: row.description,
  });
  const explanation = explanations.get(key);
  return {
    finding_id: row.id,
    scan_project_id: row.project_scan_id ?? scanId,
    rule_id: row.rule_id ?? '',
    title: row.title,
    severity: severity(row.severity),
    status: findingStatus(row.status),
    file_path: row.file_path ?? '',
    ...(row.line_number != null ? { line_number: row.line_number } : {}),
    ...(row.description ? { description: row.description } : {}),
    ...(row.cwe_id ? { cwe_id: row.cwe_id } : {}),
    ...(row.reference_url ? { reference_url: row.reference_url } : {}),
    ...(row.scanner ? { scanner: row.scanner } : {}),
    ...(row.created_at ? { detected_at: row.created_at } : {}),
    ...(row.recommendation ? { recommendation: row.recommendation } : {}),
    ...(explanation ? {
      explanation: explanation.explanation,
      impact: explanation.impact,
      remediation: explanation.remediation,
    } : {}),
  };
}

/* ------------------------- Local (sample-mode) store ------------------------ */

function localScans(): ProjectScan[] {
  const local = readJson<ProjectScan[]>(LOCAL_SCANS_KEY, []);
  const ids = new Set(local.map((s) => s.scan_project_id));
  return [...local, ...sampleScans.filter((s) => !ids.has(s.scan_project_id))]
    .sort((a, b) => +new Date(b.started_at ?? 0) - +new Date(a.started_at ?? 0));
}
function localFindings(): Finding[] {
  const local = readJson<Finding[]>(LOCAL_FINDINGS_KEY, []);
  const overrides = readJson<Record<string, FindingStatus>>(LOCAL_STATUS_KEY, {});
  return [...local, ...sampleFindings].map((x) =>
    overrides[x.finding_id] ? { ...x, status: overrides[x.finding_id] } : x);
}
export function updateLocalFindingStatus(findingId: string, status: FindingStatus): void {
  const overrides = readJson<Record<string, FindingStatus>>(LOCAL_STATUS_KEY, {});
  writeJson(LOCAL_STATUS_KEY, { ...overrides, [findingId]: status });
}

function localSession(fullName: string, email: string): AuthSession {
  const user: User = {
    id: SAMPLE_USER_ID, full_name: fullName || 'SHIELD-X User', email,
    created_at: new Date().toISOString(),
  };
  return { user, access_token: '' };
}

/* ---------------------------------- Auth --------------------------------- */

async function getCurrentUser(accessToken?: string, notifyUnauthorized = true): Promise<User> {
  const result = await request<{ user: User }>('/api/auth/me', undefined, 15000, accessToken, notifyUnauthorized);
  return result.user;
}

export interface RegisterResult extends ApiResult<AuthSession | null> {
  confirmationRequired: boolean;
}

export async function register(fullName: string, email: string, password: string): Promise<RegisterResult> {
  if (DATA_MODE === 'sample') return { data: localSession(fullName, email), confirmationRequired: false };
  const result = await request<AuthApiResponse>('/api/auth/register', {
    method: 'POST', body: JSON.stringify({ full_name: fullName, email, password }),
  });
  // Registration is not verification. Never persist or use a signup session;
  // only the confirmation callback or a later password login may authenticate.
  return { data: null, confirmationRequired: !result.session?.access_token };
}

export async function resendVerificationEmail(email: string): Promise<string> {
  if (DATA_MODE === 'sample') {
    throw new ApiError('Email verification is unavailable in sample mode.', 400);
  }
  const result = await request<{ message: string }>('/api/auth/resend-verification', {
    method: 'POST', body: JSON.stringify({ email }),
  });
  return result.message;
}

export async function verifyEmailAccessToken(accessToken: string): Promise<AuthSession> {
  if (DATA_MODE === 'sample') {
    throw new ApiError('Email verification is unavailable in sample mode.', 400);
  }
  const user = await getCurrentUser(accessToken, false);
  return { user, access_token: accessToken };
}
export async function login(email: string, password: string): Promise<ApiResult<AuthSession>> {
  if (DATA_MODE === 'sample') {
    const name = (email.split('@')[0] ?? 'SHIELD-X User').replace(/[._-]+/g, ' ')
      .replace(/\b\w/g, (c) => c.toUpperCase());
    return { data: localSession(name, email) };
  }
  const result = await request<AuthApiResponse>('/api/auth/login', {
    method: 'POST', body: JSON.stringify({ email, password }),
  });
  if (!result.session?.access_token) throw new ApiError('The sign-in response did not include a session.', 502);
  const user = await getCurrentUser(result.session.access_token);
  return { data: { user, access_token: result.session.access_token } };
}

/* ------------------------------ Scans/projects --------------------------- */

export async function getProjects(): Promise<ApiResult<ProjectScan[]>> {
  if (DATA_MODE === 'sample') return { data: localScans() };
  const rows = responseData<ApiScan[]>(await request<unknown>('/api/scans/history'));
  if (!Array.isArray(rows)) throw new ApiError('The scan history response had an unexpected format.', 502);
  return { data: rows.map((row) => mapScan(row)) };
}
export async function createProject(input: CreateScanInput): Promise<ApiResult<ProjectScan>> {
  if (DATA_MODE === 'sample') {
    throw new ApiError('Live scanning is unavailable in sample preview mode. Switch VITE_DATA_MODE to api to scan a repository.', 501);
  }
  const created = responseData<{ scanId: string }>(await request<unknown>(
    '/api/scans',
    { method: 'POST', body: JSON.stringify({ repository_url: input.repository_url }) },
    600000,
  ));
  if (!created?.scanId) throw new ApiError('The scan response did not include a scan ID.', 502);
  const details = await getScanDetails(created.scanId);
  if (!details.data) throw new ApiError('The completed scan could not be loaded from scan history.', 502);
  return { data: details.data.scan };
}
export async function getScanDetails(scanId: string): Promise<ApiResult<ScanDetails | null>> {
  if (DATA_MODE === 'sample') {
    const scan = localScans().find((item) => item.scan_project_id === scanId);
    if (!scan) return { data: null };
    const findings = localFindings().filter((item) => item.scan_project_id === scanId);
    const report = sampleReportFor(scan, findings);
    return { data: { scan, findings, reports: [report] } };
  }
  const response = responseData<ApiScanDetails>(await request<unknown>(
    `/api/scans/${encodeURIComponent(scanId)}`,
  ));
  if (!response?.scan || !Array.isArray(response.findings) || !Array.isArray(response.reports)) {
    throw new ApiError('The scan details response had an unexpected format.', 502);
  }
  const rawReport = response.reports[0];
  const summary = parseStoredSummary(rawReport?.summary);
  const explanations = explanationMap(summary);
  return {
    data: {
      scan: mapScan(response.scan, response.findings.length),
      findings: response.findings.map((item) => mapFinding(item, explanations, response.scan.id)),
      reports: response.reports.map(mapReport),
    },
  };
}
export async function getScan(scanId: string): Promise<ApiResult<ProjectScan | null>> {
  const details = await getScanDetails(scanId);
  return { data: details.data?.scan ?? null };
}

/* -------------------------------- Findings ------------------------------- */

export async function getScanFindings(scanId: string): Promise<ApiResult<Finding[]>> {
  if (DATA_MODE === 'sample')
    return { data: localFindings().filter((x) => x.scan_project_id === scanId) };
  const details = await getScanDetails(scanId);
  return { data: details.data?.findings ?? [] };
}
export async function getAllFindings(): Promise<ApiResult<Finding[]>> {
  if (DATA_MODE === 'sample') return { data: localFindings() };
  const projects = (await getProjects()).data;
  const perScan = await Promise.all(projects.map(async (scan) =>
    (await getScanDetails(scan.scan_project_id)).data?.findings ?? []));
  return { data: perScan.flat() };
}
export async function getFinding(findingId: string): Promise<ApiResult<Finding | null>> {
  if (DATA_MODE === 'sample')
    return { data: localFindings().find((x) => x.finding_id === findingId) ?? null };
  const findings = await getAllFindings();
  return { data: findings.data.find((item) => item.finding_id === findingId) ?? null };
}

/* --------------------------------- Report -------------------------------- */

export async function getReport(scanId: string): Promise<ApiResult<Report | null>> {
  if (DATA_MODE === 'sample') {
    const scan = localScans().find((s) => s.scan_project_id === scanId);
    return { data: scan ? sampleReportFor(scan, localFindings()) : null };
  }
  const details = await getScanDetails(scanId);
  return { data: details.data?.reports[0] ?? null };
}
