import { spawn } from "node:child_process";
import path from "node:path";
import fs from "node:fs";
import type {
  ScannerInput,
  ScannerResult,
  SecurityFinding,
  FindingSeverity,
} from "../types/scanner.types.js";

interface NpmAuditVulnerability {
  name?: string;
  severity?: string;
  isDirect?: boolean;
  via?: Array<string | { title?: string; url?: string; range?: string }>;
  range?: string;
  fixAvailable?: boolean | { name?: string; version?: string };
}

interface NpmAuditOutput {
  vulnerabilities?: Record<string, NpmAuditVulnerability>;
  metadata?: {
    vulnerabilities?: Record<string, number>;
  };
}

const MAX_OUTPUT_BYTES = 10 * 1024 * 1024;
const TIMEOUT_MS = 120_000;

function mapSeverity(severity?: string): FindingSeverity {
  switch (severity?.toLowerCase()) {
    case "critical":
      return "critical";
    case "high":
      return "high";
    case "moderate":
      return "medium";
    case "low":
      return "low";
    default:
      return "info";
  }
}

function createFinding(
  name: string,
  vulnerability: NpmAuditVulnerability,
): SecurityFinding {
  const firstAdvisory = vulnerability.via?.find(
    (item): item is Exclude<typeof item, string> =>
      typeof item !== "string",
  );

  const title =
    firstAdvisory?.title ?? `Vulnerable dependency: ${name}`;

  const description =
    `Dependency: ${name}. ` +
    `Affected versions: ${vulnerability.range ?? "Not specified"}.`;

  return {
    scanner: "npm-audit",
    title,
    description,
    severity: mapSeverity(vulnerability.severity),
    ruleId: `npm-audit-${name}`,
    filePath: "package-lock.json",
    lineNumber: null,
    codeSnippet: null,
    recommendation: vulnerability.fixAvailable
      ? "Update the vulnerable dependency to a patched version."
      : "Review the dependency and consider replacing it with a safer alternative.",
    referenceUrl: firstAdvisory?.url ?? null,
  };
}

export async function runNpmAuditScanner(
  input: ScannerInput,
): Promise<ScannerResult> {
  const startedAt = Date.now();

  return new Promise((resolve) => {
    const lockFile = path.join(input.repositoryPath, "package-lock.json");

    // npm audit requires a lockfile. Never install dependencies here.

    if (!fs.existsSync(lockFile)) {
      resolve({
        scanner: "npm-audit",
        status: "skipped",
        findings: [],
        error: "No package-lock.json found in repository.",
        durationMs: Date.now() - startedAt,
      });
      return;
    }

    const child = spawn(
      "cmd.exe",
      ["/d", "/s", "/c", "npm audit --json --package-lock-only --ignore-scripts"],
      {
        cwd: input.repositoryPath,
        windowsHide: true,
        env: {
          ...process.env,
          npm_config_audit: "true",
          npm_config_fund: "false",
        },
      },
    );

    let stdout = "";
    let stderr = "";
    let outputBytes = 0;
    let settled = false;

    const finish = (result: ScannerResult) => {
      if (settled) return;
      settled = true;
      clearTimeout(timeout);
      resolve({
        ...result,
        durationMs: Date.now() - startedAt,
      });
    };

    const timeout = setTimeout(() => {
      child.kill();
      finish({
        scanner: "npm-audit",
        status: "failed",
        findings: [],
        error: "npm audit timed out.",
        durationMs: 0,
      });
    }, TIMEOUT_MS);

    child.stdout.on("data", (chunk: Buffer) => {
      outputBytes += chunk.length;

      if (outputBytes > MAX_OUTPUT_BYTES) {
        child.kill();
        finish({
          scanner: "npm-audit",
          status: "failed",
          findings: [],
          error: "npm audit output exceeded the allowed size.",
          durationMs: 0,
        });
        return;
      }

      stdout += chunk.toString();
    });

    child.stderr.on("data", (chunk: Buffer) => {
      stderr += chunk.toString();

      if (stderr.length > 5000) {
        stderr = stderr.slice(0, 5000);
      }
    });

    child.on("error", (error) => {
      finish({
        scanner: "npm-audit",
        status: "failed",
        findings: [],
        error: `Could not execute npm audit: ${error.message}`,
        durationMs: 0,
      });
    });

    child.on("close", (code) => {
      if (settled) return;

      let output: NpmAuditOutput;

      try {
        output = JSON.parse(stdout) as NpmAuditOutput;
      } catch {
        finish({
          scanner: "npm-audit",
          status: "failed",
          findings: [],
          error:
            stderr.trim() ||
            `Invalid npm audit JSON output (exit code ${code}).`,
          durationMs: 0,
        });
        return;
      }

      const vulnerabilities = output.vulnerabilities ?? {};

      const findings = Object.entries(vulnerabilities).map(
        ([name, vulnerability]) => createFinding(name, vulnerability),
      );

      finish({
        scanner: "npm-audit",
        status: code === 0 || code === 1 ? "completed" : "failed",
        findings: code === 0 || code === 1 ? findings : [],
        ...(code !== 0 && code !== 1
          ? { error: stderr.trim() || `npm audit exited with code ${code}.` }
          : {}),
        durationMs: 0,
      });
    });
  });
}
