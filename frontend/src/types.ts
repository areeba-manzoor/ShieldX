/**
 * SHIELD-X domain types — mirror the four-table MVP design (blueprint §6):
 * Users, Projects_Scans (combined), Findings, Reports. No separate
 * Project/Scan types; each scan run is its own Projects_Scans record.
 */

export type Severity = 'Critical' | 'High' | 'Medium' | 'Low' | 'Informational';
export const SEVERITIES: Severity[] = ['Critical', 'High', 'Medium', 'Low', 'Informational'];

export type Confidence = 'High' | 'Medium' | 'Low';

export type FindingCategory =
  | 'Exposed Secrets'
  | 'Injection Vulnerabilities'
  | 'Authentication Weaknesses'
  | 'Authorization Issues'
  | 'Insecure Configuration'
  | 'Dependency Vulnerabilities'
  | 'Unsafe File Handling'
  | 'Other';

export const FINDING_CATEGORIES: FindingCategory[] = [
  'Exposed Secrets',
  'Injection Vulnerabilities',
  'Authentication Weaknesses',
  'Authorization Issues',
  'Insecure Configuration',
  'Dependency Vulnerabilities',
  'Unsafe File Handling',
  'Other',
];

export type ScanStatus =
  | 'Pending'
  | 'Running'
  | 'Completed'
  | 'Partial'
  | 'Failed';

export type FindingStatus = 'Open' | 'Fixed' | 'Accepted' | 'Ignored' | 'False Positive';
export const FINDING_STATUSES: FindingStatus[] = ['Open', 'Fixed', 'Ignored', 'False Positive'];

/** TABLE 1: USERS */
export interface User {
  id: string;
  full_name?: string;
  email: string;
  created_at?: string;
}

/** TABLE 2: PROJECTS_SCANS — project + scan combined, one row per run. */
export interface ProjectScan {
  scan_project_id: string;
  user_id?: string;
  project_name: string;
  repository_url: string;
  branch?: string;
  framework?: string;
  scan_status: ScanStatus;
  total_findings: number;
  total_reports?: number;
  started_at?: string;
  completed_at?: string;
  /** Honest failure detail when scan_status is Failed. */
  failure_reason?: string;
}

/** TABLE 3: FINDINGS */
export interface Finding {
  finding_id: string;
  scan_project_id: string;
  rule_id: string;
  title: string;
  severity: Severity;
  confidence?: Confidence;
  category?: FindingCategory;
  file_path: string;
  line_number?: number;
  description?: string;
  /** Present only in the explicitly labelled local sample fixtures. */
  evidence?: string;
  cwe_id?: string;
  reference_url?: string;
  /** AI explanation of the scanner finding (advisory, not evidence). */
  explanation?: string;
  impact?: string;
  /** Recommendation returned with the original scanner finding. */
  recommendation?: string;
  /** AI remediation guidance (advisory). */
  remediation?: string;
  remediation_code?: string;
  verification?: string;
  status: FindingStatus;
  scanner?: string;
  detected_at?: string;
}

/** TABLE 4: REPORTS */
export interface Report {
  report_id: string;
  scan_project_id: string;
  report_format: string;
  generated_at: string;
  summary: string;
  checks_performed: string[];
  checks_not_performed: string[];
  limitations: string[];
  scanners?: { scanner: string; status: string; error?: string }[];
  ai_status?: 'generated' | 'unavailable' | 'skipped';
}

export interface AuthSession {
  user: User;
  access_token: string;
}

export interface CreateScanInput {
  repository_url: string;
}

/** Identity used for scan comparison: same rule at same location. */
export function findingIdentity(f: Finding): string {
  return `${f.rule_id}|${f.file_path}|${f.line_number}`;
}
