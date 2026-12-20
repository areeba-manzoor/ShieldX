import type { Finding, ProjectScan, Report } from '../types';

/**
 * SAMPLE / DEMO DATA ONLY — isolated here, never mixed with real API data.
 * The backend exposes no endpoints yet; when unreachable the API layer falls
 * back to this data, flags every result demo, and the UI shows a visible
 * "Demo data — backend not connected" banner plus Sample tags. None of these
 * records are real scan results.
 *
 * Two completed scans of the same repository (scan-4 older,
 * scan-1 newer) share finding identities so scan comparison can show
 * new / resolved / persistent / severity-changed honestly from sample data.
 */

export const SAMPLE_USER_ID = 'user-1';

export const sampleScans: ProjectScan[] = [
  {
    scan_project_id: 'scan-1',
    user_id: SAMPLE_USER_ID,
    project_name: 'Task Manager API',
    repository_url: 'https://github.com/example/task-manager-api',
    branch: 'main',
    framework: 'Node.js / Express',
    scan_status: 'Completed',
    total_findings: 5,
    started_at: '2026-12-16T10:24:00.000Z',
    completed_at: '2026-12-16T10:26:31.000Z',
  },
  {
    scan_project_id: 'scan-5',
    user_id: SAMPLE_USER_ID,
    project_name: 'E-commerce Storefront',
    repository_url: 'https://github.com/example/storefront',
    branch: 'develop',
    framework: 'React',
    scan_status: 'Completed',
    total_findings: 0,
    started_at: '2026-12-18T09:40:00.000Z',
    completed_at: '2026-12-18T09:42:00.000Z',
  },
  {
    scan_project_id: 'scan-2',
    user_id: SAMPLE_USER_ID,
    project_name: 'E-commerce Storefront',
    repository_url: 'https://github.com/example/storefront',
    branch: 'main',
    framework: 'React',
    scan_status: 'Completed',
    total_findings: 3,
    started_at: '2026-12-14T15:02:00.000Z',
    completed_at: '2026-12-14T15:04:12.000Z',
  },
  {
    scan_project_id: 'scan-4',
    user_id: SAMPLE_USER_ID,
    project_name: 'Task Manager API',
    repository_url: 'https://github.com/example/task-manager-api',
    branch: 'main',
    framework: 'Node.js / Express',
    scan_status: 'Completed',
    total_findings: 4,
    started_at: '2026-12-10T08:15:00.000Z',
    completed_at: '2026-12-10T08:17:44.000Z',
  },
  {
    scan_project_id: 'scan-3',
    user_id: SAMPLE_USER_ID,
    project_name: 'Task Manager API',
    repository_url: 'https://github.com/example/task-manager-api',
    branch: 'main',
    framework: 'Node.js / Express',
    scan_status: 'Failed',
    total_findings: 0,
    started_at: '2026-12-12T09:11:00.000Z',
    completed_at: '2026-12-12T09:11:40.000Z',
    failure_reason:
      'Repository could not be cloned. Check the URL, branch, and that the repository is public or authorized, then retry.',
  },
];

const f = (x: Finding): Finding => x;

export const sampleFindings: Finding[] = [
  /* ---- scan-1 (newer Task Manager scan) ---- */
  f({
    finding_id: 'finding-1', scan_project_id: 'scan-1', rule_id: 'generic-api-key',
    title: 'Hardcoded API key in source code', severity: 'Critical', confidence: 'High',
    category: 'Exposed Secrets', file_path: 'src/config/payments.js', line_number: 14,
    evidence: 'const apiKey = "sk_live_••••••••••••••••"; // value redacted',
    explanation: 'A secret API key appears to be written directly in the source code. Anyone who can read the repository can copy this key and use it as if they were your application.',
    impact: 'If this key is real and active, an attacker could make API calls billed to your account, access connected data, or impersonate your service.',
    remediation: 'Revoke and rotate the exposed key immediately. Move the new key into a server-only environment variable and add .env to .gitignore. Never commit real secrets to Git.',
    remediation_code: 'const apiKey = process.env.PAYMENTS_API_KEY;\nif (!apiKey) throw new Error("PAYMENTS_API_KEY is not set");',
    verification: 'Re-run the scan after rotating the key. The finding should no longer be detected, and the old key should be confirmed revoked with the provider.',
    status: 'Open', scanner: 'Gitleaks', detected_at: '2026-12-16T10:25:10.000Z',
  }),
  f({
    finding_id: 'finding-2', scan_project_id: 'scan-1', rule_id: 'javascript.express.sql-injection',
    title: 'Possible SQL injection via string concatenation', severity: 'High', confidence: 'Medium',
    category: 'Injection Vulnerabilities', file_path: 'src/routes/users.js', line_number: 42,
    evidence: 'db.query("SELECT * FROM users WHERE id = " + req.params.id);',
    explanation: 'User input from the URL is joined directly into a SQL query. An attacker can craft input that changes the meaning of the query instead of being treated as plain data.',
    impact: 'An attacker may be able to read or modify database records they should not have access to, including other users’ data.',
    remediation: 'Use parameterized queries and validate that the id has the expected format before querying.',
    remediation_code: 'db.query("SELECT * FROM users WHERE id = $1", [req.params.id]);',
    verification: 'Re-run the scan and confirm the rule no longer fires. Test with input such as 1 OR 1=1 and confirm no extra records are returned.',
    status: 'Open', scanner: 'Semgrep', detected_at: '2026-12-16T10:25:18.000Z',
  }),
  f({
    finding_id: 'finding-3', scan_project_id: 'scan-1', rule_id: 'javascript.express.missing-auth',
    title: 'Admin route without authentication check', severity: 'High', confidence: 'Medium',
    category: 'Authentication Weaknesses', file_path: 'src/routes/admin.js', line_number: 8,
    evidence: 'router.get("/admin/users", listAllUsers);',
    explanation: 'This route returns user data but no authentication or authorization middleware was detected in front of it, so it may be reachable by anyone.',
    impact: 'Unauthenticated visitors could enumerate user accounts and personal data exposed by this endpoint.',
    remediation: 'Add authentication middleware and an admin-role check before the handler; verify role on the server for every request.',
    remediation_code: 'router.get("/admin/users", requireAuth, requireRole("admin"), listAllUsers);',
    verification: 'Re-run the scan, then request the endpoint without logging in and confirm it returns 401/403 instead of user data.',
    status: 'Open', scanner: 'Semgrep', detected_at: '2026-12-16T10:25:21.000Z',
  }),
  f({
    finding_id: 'finding-4', scan_project_id: 'scan-1', rule_id: 'npm-audit:lodash-prototype-pollution',
    title: 'Vulnerable dependency version detected', severity: 'Medium', confidence: 'High',
    category: 'Dependency Vulnerabilities', file_path: 'package.json', line_number: 21,
    evidence: '"lodash": "4.17.20"',
    explanation: 'The pinned version of this dependency has a known published vulnerability. Attackers commonly scan for applications running outdated library versions.',
    impact: 'Depending on usage, crafted input could pollute object prototypes and affect application behaviour.',
    remediation: 'Update the dependency to a patched version, run tests, and commit the updated lockfile.',
    remediation_code: 'npm update lodash && npm audit',
    verification: 'Run npm audit after updating and confirm the advisory no longer appears, then re-run the scan.',
    status: 'Open', scanner: 'npm audit', detected_at: '2026-12-16T10:25:31.000Z',
  }),
  f({
    finding_id: 'finding-6', scan_project_id: 'scan-1', rule_id: 'javascript.express.stack-trace',
    title: 'Error responses may expose stack traces', severity: 'Low', confidence: 'Low',
    category: 'Insecure Configuration', file_path: 'src/middleware/errors.js', line_number: 11,
    evidence: 'res.status(500).json({ error: err.stack });',
    explanation: 'Internal error details such as file paths and library versions help attackers plan targeted attacks and should not be sent to clients.',
    impact: 'Information disclosure that makes other attacks easier, though not directly exploitable on its own.',
    remediation: 'Return a generic error message to the client and log the full stack trace on the server only.',
    remediation_code: 'res.status(500).json({ error: "Internal server error" });',
    verification: 'Trigger a server error and confirm the response contains no stack trace, then re-run the scan.',
    status: 'Open', scanner: 'Semgrep', detected_at: '2026-12-16T10:25:35.000Z',
  }),

  /* ---- scan-4 (older Task Manager scan — comparison baseline) ---- */
  f({
    finding_id: 'finding-41', scan_project_id: 'scan-4', rule_id: 'generic-api-key',
    title: 'Hardcoded API key in source code', severity: 'Critical', confidence: 'High',
    category: 'Exposed Secrets', file_path: 'src/config/payments.js', line_number: 14,
    evidence: 'const apiKey = "sk_live_••••••••••••••••"; // value redacted',
    explanation: 'A secret API key appears to be written directly in the source code.',
    impact: 'An attacker with repository access could use this key as your application.',
    remediation: 'Revoke and rotate the key; move it to a server-only environment variable.',
    remediation_code: 'const apiKey = process.env.PAYMENTS_API_KEY;',
    verification: 'Re-run the scan after rotation and confirm the old key is revoked.',
    status: 'Open', scanner: 'Gitleaks', detected_at: '2026-12-10T08:16:20.000Z',
  }),
  f({
    finding_id: 'finding-42', scan_project_id: 'scan-4', rule_id: 'javascript.express.sql-injection',
    title: 'Possible SQL injection via string concatenation', severity: 'Medium', confidence: 'Medium',
    category: 'Injection Vulnerabilities', file_path: 'src/routes/users.js', line_number: 42,
    evidence: 'db.query("SELECT * FROM users WHERE id = " + req.params.id);',
    explanation: 'User input is joined directly into a SQL query.',
    impact: 'Possible unauthorized database access.',
    remediation: 'Use parameterized queries.',
    remediation_code: 'db.query("SELECT * FROM users WHERE id = $1", [req.params.id]);',
    verification: 'Re-run the scan and test with 1 OR 1=1 input.',
    status: 'Open', scanner: 'Semgrep', detected_at: '2026-12-10T08:16:28.000Z',
  }),
  f({
    finding_id: 'finding-43', scan_project_id: 'scan-4', rule_id: 'javascript.cors.wildcard',
    title: 'CORS allows any origin', severity: 'Medium', confidence: 'High',
    category: 'Insecure Configuration', file_path: 'src/app.js', line_number: 17,
    evidence: 'app.use(cors({ origin: "*" }));',
    explanation: 'The API accepts browser requests from any website.',
    impact: 'Malicious sites may call your API from a victim’s browser.',
    remediation: 'Restrict CORS to your own frontend origin(s).',
    remediation_code: 'app.use(cors({ origin: process.env.FRONTEND_URL }));',
    verification: 'Re-run the scan; confirm your real frontend can still call the API.',
    status: 'Open', scanner: 'Semgrep', detected_at: '2026-12-10T08:16:33.000Z',
  }),
  f({
    finding_id: 'finding-45', scan_project_id: 'scan-4', rule_id: 'javascript.express.helmet-missing',
    title: 'Security headers middleware not detected', severity: 'Informational', confidence: 'Medium',
    category: 'Insecure Configuration', file_path: 'src/server.js', line_number: 1,
    evidence: 'No helmet() or equivalent header configuration found.',
    explanation: 'Security response headers reduce the impact of several browser-based attacks.',
    impact: 'Loss of defence-in-depth; not directly exploitable alone.',
    remediation: 'Add a headers middleware such as helmet and review CSP.',
    remediation_code: 'app.use(helmet());',
    verification: 'Inspect response headers after deploying, then re-run the scan.',
    status: 'Open', scanner: 'Semgrep', detected_at: '2026-12-10T08:16:42.000Z',
  }),

  /* ---- scan-2 (storefront) ---- */
  f({
    finding_id: 'finding-7', scan_project_id: 'scan-2', rule_id: 'react.dangerously-set-inner-html',
    title: 'Unsanitized HTML rendering', severity: 'High', confidence: 'Medium',
    category: 'Injection Vulnerabilities', file_path: 'src/components/ProductDescription.jsx', line_number: 23,
    evidence: '<div dangerouslySetInnerHTML={{ __html: product.description }} />',
    explanation: 'HTML from product data is inserted into the page without sanitization. Attacker-controlled markup could execute script in visitors’ browsers (XSS).',
    impact: 'Cross-site scripting could let an attacker act in other users’ sessions.',
    remediation: 'Render as text, or sanitize with DOMPurify before inserting as HTML.',
    remediation_code: '<div>{product.description}</div>',
    verification: 'Re-run the scan; test with a script tag in the description and confirm it is harmless.',
    status: 'Open', scanner: 'Semgrep', detected_at: '2026-12-14T15:03:10.000Z',
  }),
  f({
    finding_id: 'finding-11', scan_project_id: 'scan-2', rule_id: 'javascript.express.idor',
    title: 'Order lookup without ownership check', severity: 'Medium', confidence: 'Medium',
    category: 'Authorization Issues', file_path: 'src/routes/orders.js', line_number: 31,
    evidence: 'const order = await Order.findById(req.params.id); // no owner check',
    explanation: 'An order is returned by ID without verifying it belongs to the signed-in user (IDOR).',
    impact: 'Users could view other customers’ orders by guessing or enumerating IDs.',
    remediation: 'Scope the query to the authenticated user and return 404 when not owned.',
    remediation_code: 'Order.findOne({ _id: req.params.id, userId: req.user.id })',
    verification: 'Re-run the scan; request another user’s order ID and confirm 404.',
    status: 'Open', scanner: 'Semgrep', detected_at: '2026-12-14T15:03:16.000Z',
  }),
  f({
    finding_id: 'finding-8', scan_project_id: 'scan-2', rule_id: 'generic-password',
    title: 'Possible hardcoded password in test fixture', severity: 'Low', confidence: 'Low',
    category: 'Exposed Secrets', file_path: 'src/__tests__/fixtures.js', line_number: 5,
    evidence: 'password: "••••••••" // value redacted',
    explanation: 'A password-like value was found in a test fixture.',
    impact: 'Low if throwaway; serious if reused anywhere real.',
    remediation: 'Confirm it is not used anywhere real; prefer obviously fake fixture values.',
    verification: 'Mark false positive if confirmed fake, otherwise rotate and re-scan.',
    status: 'False Positive', scanner: 'Gitleaks', detected_at: '2026-12-14T15:03:20.000Z',
  }),
];

export function sampleReportFor(scan: ProjectScan, findings: Finding[]): Report {
  const own = findings.filter((x) => x.scan_project_id === scan.scan_project_id);
  return {
    report_id: `report-${scan.scan_project_id}`,
    scan_project_id: scan.scan_project_id,
    report_format: 'HTML',
    generated_at: scan.completed_at ?? scan.started_at ?? '',
    summary:
      `The scanners reported ${own.length} finding(s) for ${scan.project_name}. ` +
      'Review each finding, apply the remediation guidance, then re-scan to verify fixes.',
    checks_performed: [
      'Static source-code analysis rules (Semgrep)',
      'Exposed secrets and credentials detection (Gitleaks)',
      'Dependency vulnerability check (npm audit)',
    ],
    checks_not_performed: [
      'Dynamic/runtime testing of the deployed application — not performed',
      'Manual code review or penetration testing — not performed',
      'Infrastructure, cloud, and network configuration review — not performed',
    ],
    scanners: scan.scan_status === 'Failed'
      ? [
        { scanner: 'semgrep', status: 'failed', error: 'Scanner did not complete for this sample record.' },
        { scanner: 'gitleaks', status: 'skipped' },
        { scanner: 'npm-audit', status: 'skipped' },
      ]
      : [
        { scanner: 'semgrep', status: 'completed' },
        { scanner: 'gitleaks', status: 'completed' },
        { scanner: 'npm-audit', status: 'completed' },
      ],
    limitations: [
      'Findings reflect the checks performed at scan time; code changed after the scan is not covered.',
      'Static scanning cannot detect every vulnerability; runtime and configuration issues may be missed.',
      'AI explanations are advisory and are not scanner evidence.',
      'SHIELD-X does not guarantee that an application is completely secure and is not a replacement for a professional security audit.',
    ],
  };
}
