import { mkdtemp, mkdir, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import * as tar from "tar";
import {
  parseGitHubRepositoryUrl,
  GitHubUrlError,
} from "../utils/github-url.js";

export interface RepositoryInfo {
  owner: string;
  repo: string;
  fullName: string;
  description: string | null;
  defaultBranch: string;
  htmlUrl: string;
  cloneUrl: string;
  language: string | null;
  stars: number;
  latestCommitSha: string;
}

export interface RepositoryArchive {
  buffer: Buffer;
  filename: string;
  size: number;
}

export class RepositoryServiceError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "RepositoryServiceError";
  }
}

const GITHUB_API = "https://api.github.com";

// Maximum repository archive size: 25 MB.
const MAX_ARCHIVE_SIZE = 25 * 1024 * 1024;

const GITHUB_HEADERS = {
  Accept: "application/vnd.github+json",
  "X-GitHub-Api-Version": "2022-11-28",
  "User-Agent": "ShieldX-Security-Scanner",
};

interface GitHubRepoResponse {
  name: string;
  full_name: string;
  description: string | null;
  default_branch: string;
  html_url: string;
  clone_url: string;
  private: boolean;
  language: string | null;
  stargazers_count: number;
}

interface GitHubCommitResponse {
  sha: string;
}

/**
 * Makes a request to the GitHub API.
 */
async function githubRequest<T>(
  endpoint: string
): Promise<T> {
  const response = await fetch(`${GITHUB_API}${endpoint}`, {
    headers: GITHUB_HEADERS,
    signal: AbortSignal.timeout(15000),
  });

  if (response.status === 404) {
    throw new RepositoryServiceError(
      "Repository not found or is private."
    );
  }

  if (
    response.status === 403 ||
    response.status === 429
  ) {
    throw new RepositoryServiceError(
      "GitHub API rate limit reached."
    );
  }

  if (!response.ok) {
    throw new RepositoryServiceError(
      `GitHub API error: ${response.status}`
    );
  }

  return (await response.json()) as T;
}

/**
 * Retrieves repository information and latest commit.
 */
export async function getRepositoryInfo(
  repositoryUrl: string
): Promise<RepositoryInfo> {
  try {
    const { owner, repo } =
      parseGitHubRepositoryUrl(repositoryUrl);

    const ownerPath = encodeURIComponent(owner);
    const repoPath = encodeURIComponent(repo);

    const repository =
      await githubRequest<GitHubRepoResponse>(
        `/repos/${ownerPath}/${repoPath}`
      );

    if (repository.private) {
      throw new RepositoryServiceError(
        "Private repositories are not supported."
      );
    }

    if (!repository.default_branch) {
      throw new RepositoryServiceError(
        "Repository has no default branch."
      );
    }

    const branch = encodeURIComponent(
      repository.default_branch
    );

    const commit =
      await githubRequest<GitHubCommitResponse>(
        `/repos/${ownerPath}/${repoPath}/commits/${branch}`
      );

    return {
      owner,
      repo: repository.name,
      fullName: repository.full_name,
      description: repository.description,
      defaultBranch: repository.default_branch,
      htmlUrl: repository.html_url,
      cloneUrl: repository.clone_url,
      language: repository.language,
      stars: repository.stargazers_count,
      latestCommitSha: commit.sha,
    };
  } catch (error) {
    if (
      error instanceof GitHubUrlError ||
      error instanceof RepositoryServiceError
    ) {
      throw error;
    }

    throw new RepositoryServiceError(
      "Unable to retrieve repository information."
    );
  }
}

/**
 * Downloads a repository source archive.
 *
 * Does not execute repository code.
 * Enforces a maximum archive size of 25 MB.
 */
export async function downloadRepository(
  owner: string,
  repo: string,
  branch: string
): Promise<RepositoryArchive> {
  if (
    !/^[a-zA-Z0-9](?:[a-zA-Z0-9-]*[a-zA-Z0-9])?$/.test(owner) ||
    !/^[a-zA-Z0-9._-]+$/.test(repo) ||
    !branch ||
    branch.length > 250
  ) {
    throw new RepositoryServiceError(
      "Invalid repository download parameters."
    );
  }

  const ownerPath = encodeURIComponent(owner);
  const repoPath = encodeURIComponent(repo);
  const branchPath = encodeURIComponent(branch);

  const endpoint =
    `${GITHUB_API}/repos/${ownerPath}/${repoPath}` +
    `/tarball/${branchPath}`;

  try {
    const response = await fetch(endpoint, {
      headers: {
        ...GITHUB_HEADERS,
        Accept: "application/vnd.github+json",
      },
      signal: AbortSignal.timeout(60000),
      redirect: "follow",
    });

    if (!response.ok) {
      throw new RepositoryServiceError(
        `Repository download failed: ${response.status}`
      );
    }

    const contentLength = Number(
      response.headers.get("content-length") || 0
    );

    if (
      contentLength > 0 &&
      contentLength > MAX_ARCHIVE_SIZE
    ) {
      throw new RepositoryServiceError(
        "Repository exceeds the 25 MB scanning limit."
      );
    }

    const buffer = Buffer.from(
      await response.arrayBuffer()
    );

    if (buffer.length > MAX_ARCHIVE_SIZE) {
      throw new RepositoryServiceError(
        "Repository exceeds the 25 MB scanning limit."
      );
    }

    if (buffer.length === 0) {
      throw new RepositoryServiceError(
        "Downloaded repository archive is empty."
      );
    }

    return {
      buffer,
      filename: `${repo}.tar.gz`,
      size: buffer.length,
    };
  } catch (error) {
    if (error instanceof RepositoryServiceError) {
      throw error;
    }

    throw new RepositoryServiceError(
      "Unable to download repository source code."
    );
  }
}

/**
 * Downloads and extracts a public GitHub repository.
 * Returns the extracted folder and temporary directory.
 */
export async function prepareRepository(
  owner: string,
  repo: string,
  branch: string,
): Promise<{
  repositoryPath: string;
  tempDirectory: string;
}> {
  let tempDirectory: string | undefined;

  try {
    // Create a unique temporary directory.
    tempDirectory = await mkdtemp(
      join(tmpdir(), "shieldx-"),
    );

    // Create separate folders for the archive and source code.
    const repositoryPath = join(tempDirectory, "source");

    await mkdir(repositoryPath, { recursive: true });

    // Download the repository archive.
    const archive = await downloadRepository(
      owner,
      repo,
      branch,
    );

    const archivePath = join(
      tempDirectory,
      archive.filename,
    );

    await writeFile(archivePath, archive.buffer);

    // Extract the archive.
    // strip: 1 removes GitHub's automatically generated
    // top-level directory.
    await tar.x({
      file: archivePath,
      cwd: repositoryPath,
      strip: 1,
      strict: true,
    });

    return {
      repositoryPath,
      tempDirectory,
    };
  } catch (error) {
    // Remove temporary files if extraction or downloading fails.
    if (tempDirectory) {
      await rm(tempDirectory, {
        recursive: true,
        force: true,
      }).catch(() => undefined);
    }

    if (error instanceof RepositoryServiceError) {
      throw error;
    }

    throw new RepositoryServiceError(
      "Unable to prepare repository for scanning.",
    );
  }
}

/**
 * Deletes the temporary repository directory.
 */
export async function cleanupRepository(
  tempDirectory: string,
): Promise<void> {
  await rm(tempDirectory, {
    recursive: true,
    force: true,
  });
}
