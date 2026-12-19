import {
  SEVERITIES, findingIdentity,
  type Finding, type ProjectScan, type Severity,
} from '../types';

/**
 * Pure, testable frontend logic. No React, no storage, no network —
 * components and the API layer call these; unit tests cover them directly.
 */

/* --------------------------- Repository URL --------------------------- */

export const SUPPORTED_HOSTS = ['github.com', 'gitlab.com', 'bitbucket.org'];

export interface RepoUrlValidation { valid: boolean; error?: string; }

/**
 * Client-side repository URL check. The backend MUST repeat this with
 * SSRF protections (host allow-list, no internal targets, isolated clone).
 * Strict on purpose: https only, supported host, exactly owner/repository
 * path, no credentials, no port, no query string or fragment (tokens are
 * sometimes smuggled in query parameters).
 */
export function validateRepositoryUrl(raw: string): RepoUrlValidation {
  const value = raw.trim();
  if (!value) return { valid: false, error: 'Repository URL is required.' };
  let url: URL;
  try { url = new URL(value); }
  catch { return { valid: false, error: 'Enter a valid repository URL, e.g. https://github.com/owner/repository' }; }
  if (url.protocol !== 'https:')
    return { valid: false, error: 'Only https:// repository URLs are supported.' };
  if (url.username || url.password)
    return { valid: false, error: 'This URL contains embedded credentials. Remove them — never paste a personal access token into the repository URL.' };
  if (url.port)
    return { valid: false, error: 'Repository URLs with a custom port are not supported.' };
  if (url.search || url.hash)
    return { valid: false, error: 'Remove the query string / fragment — submit the plain repository URL, never a URL containing a token.' };
  const host = url.hostname.toLowerCase().replace(/^www\./, '');
  if (!SUPPORTED_HOSTS.includes(host))
    return { valid: false, error: 'Only GitHub, GitLab, or Bitbucket repository URLs are supported.' };
  const segments = url.pathname.split('/').filter(Boolean);
  if (segments.length !== 2)
    return { valid: false, error: 'URL must point to a repository, e.g. https://github.com/owner/repository' };
  const [owner, repo] = segments as [string, string];
  const repoName = repo.replace(/\.git$/i, '');
  if (!/^[\w.-]+$/.test(owner) || !/^[\w.-]+$/.test(repoName) || owner.startsWith('.') || repoName.startsWith('.'))
    return { valid: false, error: 'Repository owner or name contains unsupported characters.' };
  return { valid: true };
}

/** Conservative Git branch-name check (subset of git check-ref-format). */
export function validateBranchName(raw: string): RepoUrlValidation {
  const branch = raw.trim();
  if (!branch) return { valid: true }; // optional field
  if (
    branch.length > 255 ||
    /[\s~^:?*[\\]/.test(branch) ||
    branch.includes('..') || branch.includes('//') || branch.includes('@{') ||
    branch.startsWith('-') || branch.startsWith('/') || branch.startsWith('.') ||
    branch.endsWith('/') || branch.endsWith('.') || branch.endsWith('.lock')
  ) return { valid: false, error: 'Branch name contains invalid characters.' };
  return { valid: true };
}

/* ------------------------------ Findings ------------------------------ */

export type FindingSortKey = 'severity' | 'title' | 'detected_at' | 'status';

export interface FindingFilters {
  search: string;
  severity: string;
  confidence: string;
  status: string;
  category: string;
  project: string;
  scanId: string;
}

const SEV_RANK: Record<Severity, number> = {
  Critical: 0, High: 1, Medium: 2, Low: 3, Informational: 4,
};

export function filterFindings(
  findings: Finding[],
  filters: FindingFilters,
  projectNameByScanId: ReadonlyMap<string, string>,
): Finding[] {
  const q = filters.search.trim().toLowerCase();
  return findings.filter((x) => (
    (filters.scanId === 'All' || x.scan_project_id === filters.scanId) &&
    (filters.severity === 'All' || x.severity === filters.severity) &&
    (filters.confidence === 'All' || x.confidence === filters.confidence) &&
    (filters.status === 'All' || x.status === filters.status) &&
    (filters.category === 'All' || x.category === filters.category) &&
    (filters.project === 'All' || projectNameByScanId.get(x.scan_project_id) === filters.project) &&
    (!q || x.title.toLowerCase().includes(q) || x.rule_id.toLowerCase().includes(q) ||
      x.file_path.toLowerCase().includes(q))
  ));
}

export function sortFindings(
  findings: Finding[], sortKey: FindingSortKey, sortDir: 1 | -1,
): Finding[] {
  return [...findings].sort((a, b) => {
    let cmp: number;
    switch (sortKey) {
      case 'severity':
        cmp = (SEV_RANK[a.severity] ?? 99) - (SEV_RANK[b.severity] ?? 99);
        break;
      case 'title': cmp = a.title.localeCompare(b.title); break;
      case 'status': cmp = a.status.localeCompare(b.status); break;
      default:
        cmp = (+new Date(a.detected_at ?? 0) || 0) - (+new Date(b.detected_at ?? 0) || 0);
    }
    // Stable, deterministic tie-break so pagination never shuffles rows.
    if (cmp === 0) cmp = a.finding_id.localeCompare(b.finding_id);
    return cmp * sortDir;
  });
}

export interface Page<T> { rows: T[]; page: number; pages: number; total: number; }

export function paginate<T>(items: T[], page: number, pageSize: number): Page<T> {
  const pages = Math.max(1, Math.ceil(items.length / pageSize));
  const safePage = Math.min(Math.max(1, page), pages);
  return {
    rows: items.slice((safePage - 1) * pageSize, safePage * pageSize),
    page: safePage, pages, total: items.length,
  };
}

/** Severity counts; unknown severities from a future backend are ignored, never NaN. */
export function severityCounts(findings: Finding[]): Record<Severity, number> {
  const counts = Object.fromEntries(SEVERITIES.map((s) => [s, 0])) as Record<Severity, number>;
  for (const x of findings) {
    if (x.severity in counts) counts[x.severity] += 1;
  }
  return counts;
}

/* --------------------------- Scan comparison --------------------------- */

export interface ComparedFinding { finding: Finding; note?: string; }
export interface ScanComparison {
  comparable: boolean;
  newOnes: ComparedFinding[];
  resolved: ComparedFinding[];
  persistent: ComparedFinding[];
  severityChanged: ComparedFinding[];
}

/**
 * Compare two scans by finding identity (rule + file + line).
 * Duplicate identities are handled as a multiset: if the earlier scan has
 * two findings with the same identity and the later has one, exactly one
 * counts as resolved. Only two COMPLETED scans are comparable — a finding
 * is never "resolved" because a failed/incomplete scan did not report it.
 */
export function compareScans(
  earlier: ProjectScan, later: ProjectScan,
  earlierFindings: Finding[], laterFindings: Finding[],
): ScanComparison {
  const comparable =
    earlier.scan_status === 'Completed' && later.scan_status === 'Completed';
  if (!comparable) {
    return { comparable: false, newOnes: [], resolved: [], persistent: [], severityChanged: [] };
  }
  const earlierById = new Map<string, Finding[]>();
  for (const x of earlierFindings) {
    const id = findingIdentity(x);
    earlierById.set(id, [...(earlierById.get(id) ?? []), x]);
  }
  const newOnes: ComparedFinding[] = [];
  const persistent: ComparedFinding[] = [];
  for (const x of laterFindings) {
    const bucket = earlierById.get(findingIdentity(x));
    const before = bucket?.shift();
    if (!before) {
      newOnes.push({ finding: x });
    } else {
      persistent.push({
        finding: x,
        note: before.severity !== x.severity
          ? `Severity changed: ${before.severity} → ${x.severity}` : undefined,
      });
    }
  }
  const resolved: ComparedFinding[] = [];
  for (const bucket of earlierById.values()) {
    for (const x of bucket) resolved.push({ finding: x });
  }
  return {
    comparable: true,
    newOnes, resolved, persistent,
    severityChanged: persistent.filter((p) => p.note),
  };
}
