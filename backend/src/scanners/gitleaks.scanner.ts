
import { spawn } from "node:child_process";
import {
  ScannerInput,
  ScannerResult,
  SecurityFinding,
} from "../types/scanner.types.js";

interface GitleaksFinding {
  RuleID?: string;
  Description?: string;
  File?: string;
  StartLine?: number;
  Fingerprint?: string;
}

const TIMEOUT_MS = 120000;

/**
 * Executes Gitleaks without using a shell.
 */
function executeGitleaks(
  repositoryPath: string
): Promise<GitleaksFinding[]> {
  return new Promise((resolve, reject) => {
    const child = spawn(
      "gitleaks",
      [
        "detect",
        "--source",
        repositoryPath,
        "--no-git",
        "--no-banner",
        "--report-format",
        "json",
        "--report-path",
        "-",
      ],
      {
        shell: false,
        windowsHide: true,
      }
    );

    let stdout = "";
    let stderr = "";
    let settled = false;

    const timeout = setTimeout(() => {
      child.kill();
      finish(
        new Error("Gitleaks scanning timed out.")
      );
    }, TIMEOUT_MS);

    function finish(
      error: Error | null,
      result?: GitleaksFinding[]
    ) {
      if (settled) return;

      settled = true;
      clearTimeout(timeout);

      if (error) {
        reject(error);
      } else {
        resolve(result ?? []);
      }
    }

    child.stdout.on("data", (data: Buffer) => {
      stdout += data.toString();

      if (stdout.length > 10 * 1024 * 1024) {
        child.kill();
        finish(
          new Error("Gitleaks output exceeded the limit.")
        );
      }
    });

    child.stderr.on("data", (data: Buffer) => {
      stderr += data.toString().slice(0, 5000);
    });

    child.on("error", (error) => {
      finish(
        new Error(
          "Gitleaks CLI is unavailable. Install Gitleaks first."
        )
      );
    });

    child.on("close", (code) => {
      if (settled) return;

      // Gitleaks: 0 = no leaks, 1 = leaks found.
      if (code === 0 && !stdout.trim()) {
        finish(null, []);
        return;
      }

      if (code !== 0 && code !== 1) {
        finish(
          new Error(
            stderr || `Gitleaks exited with code ${code}.`
          )
        );
        return;
      }

      try {
        const parsed = stdout.trim()
          ? JSON.parse(stdout)
          : [];

        if (!Array.isArray(parsed)) {
          throw new Error("Invalid Gitleaks output.");
        }

        finish(null, parsed);
      } catch {
        finish(
          new Error("Unable to parse Gitleaks results.")
        );
      }
    });
  });
}

/**
 * Converts Gitleaks output into ShieldX findings.
 */
export async function runGitleaksScanner(
  input: ScannerInput
): Promise<ScannerResult> {
  const startTime = Date.now();

  const findings: SecurityFinding[] = [];

  try {
    const results = await executeGitleaks(
      input.repositoryPath
    );

    for (const item of results) {
      findings.push({
        scanner: "gitleaks",
        title: item.Description || "Exposed secret detected",
        description:
          "A potentially exposed secret was detected in the repository.",
        severity: "high",
        ruleId: item.RuleID || "unknown-secret",
        filePath: item.File || null,
        lineNumber: item.StartLine || null,
        codeSnippet: null,
        recommendation:
          "Revoke the exposed credential, rotate the secret, and store credentials in environment variables or a secure secrets manager.",
        referenceUrl: "https://github.com/gitleaks/gitleaks",
      });
    }

    return {
      scanner: "gitleaks",
      status: "completed",
      findings,
      durationMs: Date.now() - startTime,
    };
  } catch (error) {
    return {
      scanner: "gitleaks",
      status: "failed",
      findings,
      error:
        error instanceof Error
          ? error.message
          : "Gitleaks scanning failed.",
      durationMs: Date.now() - startTime,
    };
  }
}
