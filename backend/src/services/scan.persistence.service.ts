
import pool from "../config/database.js";
import type { CompleteScanResult } from "../types/scanner.types.js";
import type { AiReportResult } from "./ai-report.service.js";

interface CreateScanInput {
  userId: string;
  owner: string;
  repo: string;
  commitSha: string;
  repositoryUrl?: string;
}

export async function createScanRecord(input: CreateScanInput): Promise<string> {
  const repositoryUrl =
    input.repositoryUrl || `https://github.com/${input.owner}/${input.repo}`;

  const result = await pool.query(
    `INSERT INTO public.projects_scans
      (user_id, project_name, repository_url, branch,
       commit_sha, scan_status, started_at)
     VALUES ($1, $2, $3, $4, $5, 'running', NOW())
     RETURNING id`,
    [
      input.userId,
      input.repo,
      repositoryUrl,
      "main",
      input.commitSha,
    ],
  );

  return result.rows[0].id as string;
}

export async function saveScanResults(
  scanId: string,
  userId: string,
  scanResult: CompleteScanResult,
  aiReport: AiReportResult,
): Promise<void> {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // Save every vulnerability returned by the scanners.
    for (const scannerResult of scanResult.scanners) {
      for (const finding of scannerResult.findings) {
        await client.query(
          `INSERT INTO public.findings
            (project_scan_id, title, description, severity,
             file_path, line_number, recommendation,
             scanner, rule_id, reference_url)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
          [
            scanId,
            finding.title,
            finding.description,
            finding.severity,
            finding.filePath,
            finding.lineNumber,
            finding.recommendation,
            finding.scanner,
            finding.ruleId,
            finding.referenceUrl,
          ],
        );
      }
    }

    // Save the JSON report summary.
    const reportSummary = {
      repository: scanResult.repository,
      summary: scanResult.summary,
      scanners: scanResult.scanners,
      aiReport,
      startedAt: scanResult.startedAt,
      completedAt: scanResult.completedAt,
    };

    await client.query(
      `INSERT INTO public.reports
        (project_scan_id, user_id, report_name, report_format, summary)
       VALUES ($1, $2, $3, 'json', $4)`,
      [
        scanId,
        userId,
        `${scanResult.repository.repo} Security Scan Report`,
        JSON.stringify(reportSummary),
      ],
    );

    // Update the scan record.
    await client.query(
      `UPDATE public.projects_scans
       SET scan_status = $1, completed_at = NOW()
       WHERE id = $2`,
      [scanResult.status, scanId],
    );

    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

export async function markScanFailed(scanId: string): Promise<void> {
  await pool.query(
    `UPDATE public.projects_scans
     SET scan_status = 'failed', completed_at = NOW()
     WHERE id = $1`,
    [scanId],
  );
}

export async function getUserScanHistory(userId: string) {
  const result = await pool.query(
    `SELECT
        ps.id,
        ps.project_name,
        ps.repository_url,
        ps.branch,
        ps.commit_sha,
        ps.scan_status,
        ps.started_at,
        ps.completed_at,
        ps.created_at,

        COUNT(DISTINCT f.id)::int AS total_findings,
        COUNT(DISTINCT r.id)::int AS total_reports,

        COUNT(DISTINCT f.id) FILTER (
          WHERE f.severity = 'critical'
        )::int AS critical,

        COUNT(DISTINCT f.id) FILTER (
          WHERE f.severity = 'high'
        )::int AS high,

        COUNT(DISTINCT f.id) FILTER (
          WHERE f.severity = 'medium'
        )::int AS medium,

        COUNT(DISTINCT f.id) FILTER (
          WHERE f.severity = 'low'
        )::int AS low

     FROM public.projects_scans ps

     LEFT JOIN public.findings f
       ON f.project_scan_id = ps.id

     LEFT JOIN public.reports r
       ON r.project_scan_id = ps.id

     WHERE ps.user_id = $1

     GROUP BY ps.id
     ORDER BY ps.created_at DESC`,
    [userId],
  );

  return result.rows;
}

export async function getScanDetails(scanId: string, userId: string) {
  const scanResult = await pool.query(
    `SELECT *
     FROM public.projects_scans
     WHERE id = $1 AND user_id = $2`,
    [scanId, userId],
  );

  if (scanResult.rows.length === 0) {
    return null;
  }

  const findingsResult = await pool.query(
    `SELECT
        id,
        title,
        description,
        severity,
        status,
        file_path,
        line_number,
        cwe_id,
        recommendation,
        scanner,
        rule_id,
        reference_url,
        created_at
     FROM public.findings
     WHERE project_scan_id = $1
     ORDER BY
       CASE severity
         WHEN 'critical' THEN 1
         WHEN 'high' THEN 2
         WHEN 'medium' THEN 3
         WHEN 'low' THEN 4
         ELSE 5
       END`,
    [scanId],
  );

  const reportsResult = await pool.query(
    `SELECT
        id,
        report_name,
        report_format,
        file_url,
        summary,
        generated_at
     FROM public.reports
     WHERE project_scan_id = $1 AND user_id = $2
     ORDER BY generated_at DESC`,
    [scanId, userId],
  );

  return {
    scan: scanResult.rows[0],
    findings: findingsResult.rows,
    reports: reportsResult.rows,
  };
}