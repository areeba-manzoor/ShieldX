import { describe, expect, it } from 'vitest';
import { buildReportPdf, reportPdfFilename, sanitizeFilenamePart } from '../reportPdf';
import { formatElapsed } from '../../components/ScanExperience';
import type { Finding, ProjectScan, Report } from '../../types';

const scan: ProjectScan = {
  scan_project_id: 'scan-123',
  project_name: 'My Repo!',
  repository_url: 'https://github.com/owner/my-repo',
  scan_status: 'Partial',
  total_findings: 2,
  started_at: '2026-12-20T10:00:00Z',
  completed_at: '2026-12-20T10:02:30Z',
};

const report: Report = {
  report_id: 'report-1',
  scan_project_id: 'scan-123',
  report_format: 'JSON',
  generated_at: '2026-12-20T10:02:31Z',
  summary: '2 findings: 1 critical, 0 high, 0 medium, 1 low, 0 informational.',
  checks_performed: ['semgrep completed'],
  checks_not_performed: ['npm-audit skipped: no package-lock.json'],
  limitations: [],
  ai_status: 'generated',
  scanners: [
    { scanner: 'semgrep', status: 'completed' },
    { scanner: 'gitleaks', status: 'completed' },
    { scanner: 'npm-audit', status: 'skipped', error: 'No root package-lock.json found.' },
  ],
};

const findings: Finding[] = [
  {
    finding_id: 'f1', scan_project_id: 'scan-123', rule_id: 'rule.x', title: 'Critical issue',
    severity: 'Critical', status: 'Open', scanner: 'semgrep',
    file_path: 'src/a/very/long/path/that/should/wrap/correctly/in/the/pdf/output/file.ts',
    line_number: 42, description: 'Scanner description. '.repeat(30),
    explanation: 'AI explanation.', impact: 'Impact.', remediation: 'Fix it.',
    evidence: 'SECRET_VALUE_MUST_NOT_APPEAR',
  },
  {
    finding_id: 'f2', scan_project_id: 'scan-123', rule_id: 'rule.y', title: 'Low issue',
    severity: 'Low', status: 'Open', scanner: 'gitleaks', file_path: 'src/b.ts',
  },
];

describe('report PDF', () => {
  it('sanitizes filenames', () => {
    expect(sanitizeFilenamePart('My Repo!')).toBe('My-Repo');
    expect(sanitizeFilenamePart('///')).toBe('project');
    expect(reportPdfFilename('My Repo!', new Date('2026-12-20T00:00:00Z')))
      .toBe('SHIELD-X-Security-Report-My-Repo-2026-12-20.pdf');
  });

  it('builds a real multi-section PDF without evidence/secrets', async () => {
    const { blob, filename, pages } = await buildReportPdf({
      scan, report, findings, generatedAt: new Date('2026-12-20T12:00:00Z'),
    });
    expect(filename).toBe('SHIELD-X-Security-Report-My-Repo-2026-12-20.pdf');
    expect(pages).toBeGreaterThanOrEqual(2);
    expect(blob.size).toBeGreaterThan(4000);
    const text = await blob.text();
    expect(text.startsWith('%PDF')).toBe(true);
    expect(text).not.toContain('SECRET_VALUE_MUST_NOT_APPEAR');
  });

  it('formats real elapsed time', () => {
    expect(formatElapsed(0)).toBe('00:00');
    expect(formatElapsed(65_000)).toBe('01:05');
    expect(formatElapsed(3_661_000)).toBe('1:01:01');
  });
});
