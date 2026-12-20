import { spawn } from "node:child_process";
import type {
  ScannerInput,
  ScannerResult,
  SecurityFinding,
  FindingSeverity,
} from "../types/scanner.types.js";

interface SemgrepResult {
  check_id?: string;
  path?: string;
  start?: {
    line?: number;
  };
  extra?: {
    message?: string;
    severity?: string;
    metadata?: {
      cwe?: string | string[];
      references?: string[];
      remediation?: string;
    };
  };
}

interface SemgrepOutput {
  results?: SemgrepResult[];
  errors?: Array<{ message?: string }>;
}

const TIMEOUT_MS = 180000;
const MAX_OUTPUT_SIZE = 20 * 1024 * 1024;

function mapSeverity(value?: string): FindingSeverity {
  switch (value?.toUpperCase()) {
    case "ERROR":
      return "high";
    case "WARNING":
      return "medium";
    case "INFO":
      return "low";
    default:
      return "medium";
  }
}

/**
 * Executes Semgrep against the downloaded repository.
 */
function executeSemgrep(
  repositoryPath: string
): Promise<SemgrepOutput> {
  return new Promise((resolve, reject) => {
    const child = spawn(
      "C:\\Users\\chaud\\AppData\\Roaming\\Python\\Python314\\Scripts\\pysemgrep.exe",
      [
        "scan",
        "--config",
        "auto",
        "--json",
        "--quiet",
        repositoryPath,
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
      finish(new Error("Semgrep scanning timed out."));
    }, TIMEOUT_MS);

    function finish(
      error: Error | null,
      result?: SemgrepOutput
    ) {
      if (settled) return;

      settled = true;
      clearTimeout(timeout);

      if (error) {
        reject(error);
      } else {
        resolve(result ?? {});
      }
    }

    child.stdout.on("data", (data: Buffer) => {
      stdout += data.toString();

      if (stdout.length > MAX_OUTPUT_SIZE) {
        child.kill();
        finish(
          new Error("Semgrep output exceeded the size limit.")
        );
      }
    });

    child.stderr.on("data", (data: Buffer) => {
      stderr += data.toString().slice(0, 5000);
    });

    child.on("error", () => {
      finish(
        new Error(
          "Semgrep CLI is unavailable. Install Semgrep first."
        )
      );
    });

    child.on("close", (code) => {
      if (settled) return;

      try {
        const output = JSON.parse(stdout) as SemgrepOutput;

        if (code !== 0 && code !== 1) {
          throw new Error(
            stderr || `Semgrep exited with code ${code}.`
          );
        }

        finish(null, output);
      } catch (error) {
        finish(
          error instanceof Error
            ? error
            : new Error("Unable to parse Semgrep results.")
        );
      }
    });
  });
}

/**
 * Converts Semgrep results into ShieldX findings.
 */
export async function runSemgrepScanner(
  input: ScannerInput
): Promise<ScannerResult> {
  const startTime = Date.now();

  try {
    const output = await executeSemgrep(
      input.repositoryPath
    );

    const findings: SecurityFinding[] = (
      output.results ?? []
    ).map((item) => ({
      scanner: "semgrep",
      title: item.check_id || "Security issue detected",
      description:
        item.extra?.message ||
        "Potential security vulnerability detected.",
      severity: mapSeverity(item.extra?.severity),
      ruleId: item.check_id || "unknown-rule",
      filePath: item.path || null,
      lineNumber: item.start?.line || null,
      codeSnippet: null,
      recommendation:
        item.extra?.metadata?.remediation ||
        "Review the affected code and apply secure coding practices.",
      referenceUrl:
        item.extra?.metadata?.references?.[0] ||
        null,
    }));

    return {
      scanner: "semgrep",
      status: "completed",
      findings,
      durationMs: Date.now() - startTime,
    };
  } catch (error) {
    return {
      scanner: "semgrep",
      status: "failed",
      findings: [],
      error:
        error instanceof Error
          ? error.message
          : "Semgrep scanning failed.",
      durationMs: Date.now() - startTime,
    };
  }
}
