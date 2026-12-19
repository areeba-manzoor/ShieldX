
import type { Response } from "express";
import type { AuthenticatedRequest } from "../middleware/auth.middleware.js";

import { runSecurityScanners } from "../services/scan.service.js";
import { generateAiReport } from "../services/ai-report.service.js";

import {
  createScanRecord,
  saveScanResults,
  markScanFailed,
  getUserScanHistory,
  getScanDetails,
} from "../services/scan.persistence.service.js";

import {
  getRepositoryInfo,
  prepareRepository,
  cleanupRepository,
} from "../services/repository.service.js";

import { runSemgrepScanner } from "../scanners/semgrep.scanner.js";
import { runGitleaksScanner } from "../scanners/gitleaks.scanner.js";
import { runNpmAuditScanner } from "../scanners/npm.audit.scanner.js";

// Start a new GitHub repository scan
export async function startScan(
  req: AuthenticatedRequest,
  res: Response,
): Promise<void> {
  let scanId: string | undefined;
  let userId: string | undefined;
  let tempDirectory: string | undefined;

  try {
    const repositoryUrl =
      req.body.repository_url ?? req.body.repositoryUrl;

    userId = req.user?.id;

    if (!userId) {
      res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
      return;
    }

    // Validate request
    if (
        typeof repositoryUrl !== "string" ||
        !repositoryUrl.trim()
      ) {
        res.status(400).json({
          success: false,
          message: "A valid GitHub repository URL is required.",
        });
        return;
      }

    // Step 1: Retrieve GitHub repository information
    const repositoryInfo = await getRepositoryInfo(
      repositoryUrl.trim(),
    );

    // Step 2: Create scan record in Supabase
    scanId = await createScanRecord({
      userId,
      owner: repositoryInfo.owner,
      repo: repositoryInfo.repo,
      commitSha: repositoryInfo.latestCommitSha,
      repositoryUrl: repositoryInfo.htmlUrl,
    });

    // Step 3: Download and extract repository
    const preparedRepository = await prepareRepository(
      repositoryInfo.owner,
      repositoryInfo.repo,
      repositoryInfo.defaultBranch,
    );

    tempDirectory = preparedRepository.tempDirectory;

    // Step 4: Run all three security scanners
    const scanResult = await runSecurityScanners(
      {
        repositoryPath: preparedRepository.repositoryPath,
        owner: repositoryInfo.owner,
        repo: repositoryInfo.repo,
        commitSha: repositoryInfo.latestCommitSha,
      },
      {
        semgrep: runSemgrepScanner,
        gitleaks: runGitleaksScanner,
        npmAudit: runNpmAuditScanner,
      },
    );

    // Step 5: Collect original scanner findings
    const allFindings = scanResult.scanners.flatMap(
      (scanner) => scanner.findings,
    );

    // Step 6: Generate AI explanations using Groq
    const aiReport = await generateAiReport(allFindings);

    // Step 7: Save scan results and AI report
    await saveScanResults(
      scanId,
      userId,
      scanResult,
      aiReport,
    );

    // Step 8: Return results
    res.status(scanResult.status === "failed" ? 500 : 200).json({
      success: scanResult.status !== "failed",
      message: "GitHub repository scanning and database saving finished.",
      data: {
        scanId,
        ...scanResult,
        aiReport,
      },
    });
  } catch (error) {
    console.error("Scan controller error:", error);

    if (scanId) {
      try {
        await markScanFailed(scanId);
      } catch (dbError) {
        console.error("Could not update failed scan:", dbError);
      }
    }

    res.status(500).json({
      success: false,
      message: "GitHub repository scanning failed.",
      error: error instanceof Error ? error.message : "Unknown error.",
    });
  } finally {
    // Step 9: Always remove downloaded repository files
    if (tempDirectory) {
      try {
        await cleanupRepository(tempDirectory);
        console.log("Temporary repository files cleaned up.");
      } catch (cleanupError) {
        console.error(
          "Temporary repository cleanup failed:",
          cleanupError,
        );
      }
    }
  }
}

// Get all scans belonging to the authenticated user
export async function getScanHistoryController(
  req: AuthenticatedRequest,
  res: Response,
): Promise<void> {
  try {
    const userId = req.user?.id;

    if (!userId) {
      res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
      return;
    }

    const scans = await getUserScanHistory(userId);

    res.status(200).json({
      success: true,
      message: "Scan history retrieved successfully.",
      data: scans,
    });
  } catch (error) {
    console.error("Scan history error:", error);

    res.status(500).json({
      success: false,
      message: "Could not retrieve scan history.",
    });
  }
}


// Get one scan with its findings and reports
export async function getScanDetailsController(
  req: AuthenticatedRequest,
  res: Response,
): Promise<void> {
  try {
    const scanId = req.params.scanId;
    const userId = req.user?.id;

    if (!userId) {
      res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
      return;
    }

    if (typeof scanId !== "string" || !scanId.trim()) {
      res.status(400).json({
        success: false,
        message: "A valid scanId is required.",
      });
      return;
    }

    const result = await getScanDetails(scanId, userId);

    if (!result) {
      res.status(404).json({
        success: false,
        message: "Scan not found.",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Scan details retrieved successfully.",
      data: result,
    });
  } catch (error) {
    console.error("Scan details error:", error);

    res.status(500).json({
      success: false,
      message: "Could not retrieve scan details.",
    });
  }
}
