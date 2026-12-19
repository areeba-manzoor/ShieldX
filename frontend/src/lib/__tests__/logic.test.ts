import { describe, expect, it } from 'vitest';
import {
  compareScans, filterFindings, paginate, severityCounts, sortFindings,
  validateBranchName, validateRepositoryUrl,
} from '../logic';
import type { Finding, ProjectScan } from '../../types';

const finding = (over: Partial<Finding>): Finding => ({
  finding_id: 'f1', scan_project_id: 's1', rule_id: 'RULE-1', title: 'Issue',
  severity: 'High', confidence: 'High', category: 'Other',
  file_path: 'src/a.js', line_number: 10, evidence: 'x',
  explanation: 'e', remediation: 'r', status: 'Open',
  detected_at: '2026-12-01T00:00:00Z', ...over,
});
const scan = (over: Partial<ProjectScan>): ProjectScan => ({
  scan_project_id: 's1', user_id: 'u1', project_name: 'P',
  repository_url: 'https://github.com/owner/repo', scan_status: 'Completed',
  total_findings: 0, started_at: '2026-12-01T00:00:00Z', ...over,
});

describe('validateRepositoryUrl', () => {
  it.each([
    'https://github.com/owner/repository',
    'https://github.com/owner/repository.git',
    'https://gitlab.com/group/project',
    'https://bitbucket.org/team/repo',
    'https://www.github.com/owner/repository',
  ])('accepts %s', (url) => expect(validateRepositoryUrl(url).valid).toBe(true));

  it.each([
    '', 'not-a-url', 'http://github.com/owner/repo',
    'https://github.com/owner',
    'https://github.com/owner/repo/issues',
    'https://evil.example.com/owner/repo',
    'https://github.com.evil.com/owner/repo',
    'https://user:token@github.com/owner/repo',
    'https://github.com/owner/repo?access_token=secret',
    'https://github.com/owner/repo#readme',
    'https://github.com:8443/owner/repo',
    'javascript:alert(1)',
    'https://127.0.0.1/owner/repo',
    'https://github.com/.hidden/repo',
  ])('rejects %s', (url) => expect(validateRepositoryUrl(url).valid).toBe(false));
});

describe('validateBranchName', () => {
  it.each(['', 'main', 'feature/login-fix', 'release-1.2'])(
    'accepts %s', (b) => expect(validateBranchName(b).valid).toBe(true));
  it.each(['-rf', 'a..b', 'a b', 'a//b', 'feature/', 'x.lock', 'a@{b}'])(
    'rejects %s', (b) => expect(validateBranchName(b).valid).toBe(false));
});

describe('filterFindings / sortFindings / paginate', () => {
  const rows = [
    finding({ finding_id: 'a', severity: 'Low', title: 'Alpha', scan_project_id: 's1' }),
    finding({ finding_id: 'b', severity: 'Critical', title: 'Beta', scan_project_id: 's2', category: 'Exposed Secrets' }),
    finding({ finding_id: 'c', severity: 'Critical', title: 'Gamma', scan_project_id: 's1', status: 'Fixed' }),
  ];
  const names = new Map([['s1', 'Project One'], ['s2', 'Project Two']]);
  const all = {
    search: '', severity: 'All', confidence: 'All', status: 'All',
    category: 'All', project: 'All', scanId: 'All',
  };

  it('filters by severity, project, scan and search', () => {
    expect(filterFindings(rows, { ...all, severity: 'Critical' }, names)).toHaveLength(2);
    expect(filterFindings(rows, { ...all, project: 'Project Two' }, names).map((x) => x.finding_id)).toEqual(['b']);
    expect(filterFindings(rows, { ...all, scanId: 's1', status: 'Fixed' }, names).map((x) => x.finding_id)).toEqual(['c']);
    expect(filterFindings(rows, { ...all, search: 'beta' }, names).map((x) => x.finding_id)).toEqual(['b']);
    expect(filterFindings(rows, { ...all, category: 'Exposed Secrets' }, names)).toHaveLength(1);
  });

  it('sorts by severity with deterministic tie-break and direction', () => {
    expect(sortFindings(rows, 'severity', 1).map((x) => x.finding_id)).toEqual(['b', 'c', 'a']);
    expect(sortFindings(rows, 'severity', -1).map((x) => x.finding_id)).toEqual(['a', 'c', 'b']);
    expect(sortFindings(rows, 'title', 1).map((x) => x.title)).toEqual(['Alpha', 'Beta', 'Gamma']);
  });

  it('paginates and clamps out-of-range pages', () => {
    const items = Array.from({ length: 20 }, (_, i) => i);
    expect(paginate(items, 1, 8).rows).toHaveLength(8);
    expect(paginate(items, 3, 8).rows).toEqual([16, 17, 18, 19]);
    expect(paginate(items, 99, 8).page).toBe(3);
    expect(paginate([], 5, 8)).toEqual({ rows: [], page: 1, pages: 1, total: 0 });
  });

  it('counts severities and ignores unknown values without NaN', () => {
    const weird = finding({ severity: 'Bogus' as Finding['severity'] });
    const counts = severityCounts([...rows, weird]);
    expect(counts.Critical).toBe(2);
    expect(counts.Low).toBe(1);
    expect(Object.values(counts).every((n) => Number.isFinite(n))).toBe(true);
  });
});

describe('compareScans', () => {
  const earlier = scan({ scan_project_id: 's1' });
  const later = scan({ scan_project_id: 's2' });
  const a = finding({ finding_id: 'a', scan_project_id: 's1' });
  const b = finding({ finding_id: 'b', scan_project_id: 's1', rule_id: 'RULE-2', line_number: 20 });
  const bLater = finding({ finding_id: 'b2', scan_project_id: 's2', rule_id: 'RULE-2', line_number: 20, severity: 'Critical' });
  const c = finding({ finding_id: 'c', scan_project_id: 's2', rule_id: 'RULE-3', line_number: 30 });

  it('classifies new, resolved, persistent and severity-changed', () => {
    const diff = compareScans(earlier, later, [a, b], [bLater, c]);
    expect(diff.comparable).toBe(true);
    expect(diff.newOnes.map((x) => x.finding.finding_id)).toEqual(['c']);
    expect(diff.resolved.map((x) => x.finding.finding_id)).toEqual(['a']);
    expect(diff.persistent.map((x) => x.finding.finding_id)).toEqual(['b2']);
    expect(diff.severityChanged).toHaveLength(1);
    expect(diff.severityChanged[0]?.note).toContain('High → Critical');
  });

  it('refuses comparison when either scan is not completed', () => {
    const failed = scan({ scan_project_id: 's2', scan_status: 'Failed' });
    const diff = compareScans(earlier, failed, [a, b], []);
    expect(diff.comparable).toBe(false);
    expect(diff.resolved).toHaveLength(0); // never "resolved" from a failed scan
  });

  it('handles duplicate identities as a multiset', () => {
    const dup1 = finding({ finding_id: 'd1', scan_project_id: 's1' });
    const dup2 = finding({ finding_id: 'd2', scan_project_id: 's1' });
    const one = finding({ finding_id: 'd3', scan_project_id: 's2' });
    const diff = compareScans(earlier, later, [dup1, dup2], [one]);
    expect(diff.persistent).toHaveLength(1);
    expect(diff.resolved).toHaveLength(1);
    expect(diff.newOnes).toHaveLength(0);
  });
});
