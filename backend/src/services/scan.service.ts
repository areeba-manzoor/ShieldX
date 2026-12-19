
import type{
  ScannerInput,
  ScannerResult,
  ScannerName,
  CompleteScanResult,
  ScanSummary,
} from "../types/scanner.types.js";

export type ScannerRunner = (
  input: ScannerInput
) => Promise<ScannerResult>;

export interface ScannerRunners {
  semgrep: ScannerRunner;
  gitleaks: ScannerRunner;
  npmAudit: ScannerRunner;
}

/**
 * Runs one scanner safely.
 * A failure in one scanner does not stop the others.
 */
async function executeScanner(
  name: ScannerName,
  runner: ScannerRunner,
  input: ScannerInput
): Promise<ScannerResult> {
  const startTime = Date.now();

  try {
    const result = await runner(input);

    return {
      ...result,
      scanner: name,
      durationMs: Date.now() - startTime,
    };
  } catch (error) {
    return {
      scanner: name,
      status: "failed",
      findings: [],
      error:
        error instanceof Error
          ? error.message
          : "Unknown scanner error.",
      durationMs: Date.now() - startTime,
    };
  }
}

/**
 * Calculates findings by severity.
 */
function calculateSummary(
  scannerResults: ScannerResult[]
): ScanSummary {
  const findings = scannerResults.flatMap(
    (result) => result.findings
  );

  return {
    totalFindings: findings.length,
    critical: findings.filter(
      (f) => f.severity === "critical"
    ).length,
    high: findings.filter(
      (f) => f.severity === "high"
    ).length,
    medium: findings.filter(
      (f) => f.severity === "medium"
    ).length,
    low: findings.filter(
      (f) => f.severity === "low"
    ).length,
    info: findings.filter(
      (f) => f.severity === "info"
    ).length,
  };
}

/**
 * Main ShieldX scanning orchestrator.
 */
export async function runSecurityScanners(
  input: ScannerInput,
  runners: ScannerRunners
): Promise<CompleteScanResult> {
  const startedAt = new Date();

  const scannerDefinitions: {
    name: ScannerName;
    runner: ScannerRunner;
  }[] = [
    {
      name: "semgrep",
      runner: runners.semgrep,
    },
    {
      name: "gitleaks",
      runner: runners.gitleaks,
    },
    {
      name: "npm-audit",
      runner: runners.npmAudit,
    },
  ];

  const scannerResults = await Promise.all(
    scannerDefinitions.map(({ name, runner }) =>
      executeScanner(name, runner, input)
    )
  );

  const successfulScanners = scannerResults.filter(
    (result) => result.status === "completed"
  ).length;

  const failedScanners = scannerResults.filter(
    (result) => result.status === "failed"
  ).length;

  let status: CompleteScanResult["status"];

  if (successfulScanners === 0) {
    status = "failed";
  } else if (failedScanners > 0) {
    status = "partial";
  } else {
    status = "completed";
  }

  return {
    repository: {
      owner: input.owner,
      repo: input.repo,
      commitSha: input.commitSha,
    },
    scanners: scannerResults,
    summary: calculateSummary(scannerResults),
    status,
    startedAt,
    completedAt: new Date(),
  };
}
