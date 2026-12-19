
export interface GitHubRepository {
  owner: string;
  repo: string;
  url: string;
}

export class GitHubUrlError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "GitHubUrlError";
  }
}

/**
 * Validates and normalizes a GitHub repository URL.
 *
 * Only HTTPS GitHub repository URLs are accepted.
 * Subpaths, credentials, query strings and fragments are rejected.
 */
export function parseGitHubRepositoryUrl(
  input: string
): GitHubRepository {
  if (!input || typeof input !== "string") {
    throw new GitHubUrlError("Repository URL is required.");
  }

  const trimmed = input.trim();

  if (trimmed.length > 500) {
    throw new GitHubUrlError("Repository URL is too long.");
  }

  let parsedUrl: URL;

  try {
    parsedUrl = new URL(trimmed);
  } catch {
    throw new GitHubUrlError("Please provide a valid GitHub URL.");
  }

  // Only allow HTTPS.
  if (parsedUrl.protocol !== "https:") {
    throw new GitHubUrlError("Only HTTPS GitHub URLs are allowed.");
  }

  // Prevent arbitrary external hosts and SSRF attempts.
  if (parsedUrl.hostname.toLowerCase() !== "github.com") {
    throw new GitHubUrlError(
      "Only repositories hosted on github.com are supported."
    );
  }

  // Reject credentials, custom ports, query strings and fragments.
  if (
    parsedUrl.username ||
    parsedUrl.password ||
    parsedUrl.port ||
    parsedUrl.search ||
    parsedUrl.hash
  ) {
    throw new GitHubUrlError("Invalid GitHub repository URL.");
  }

  const segments = parsedUrl.pathname
    .split("/")
    .filter(Boolean);

  if (segments.length !== 2) {
    throw new GitHubUrlError(
      "URL must point directly to a repository: github.com/owner/repository"
    );
  }

  let owner: string;
  let repo: string;

  try {
    owner = decodeURIComponent(segments[0]);
    repo = decodeURIComponent(segments[1]);
  } catch {
    throw new GitHubUrlError("Invalid URL encoding.");
  }

  // Reject encoded path separators and traversal characters.
  if (
    /[/\\]/.test(owner) ||
    /[/\\]/.test(repo) ||
    owner === "." ||
    owner === ".." ||
    repo === "." ||
    repo === ".."
  ) {
    throw new GitHubUrlError("Invalid repository path.");
  }

  // GitHub username validation.
  if (
    owner.length > 39 ||
    !/^[a-zA-Z0-9](?:[a-zA-Z0-9-]*[a-zA-Z0-9])?$/.test(owner)
  ) {
    throw new GitHubUrlError("Invalid GitHub username.");
  }

  // Repository name validation.
  if (
    repo.length > 100 ||
    !/^[a-zA-Z0-9._-]+$/.test(repo)
  ) {
    throw new GitHubUrlError("Invalid repository name.");
  }

  // Remove optional .git suffix.
  repo = repo.replace(/\.git$/i, "");

  if (!repo) {
    throw new GitHubUrlError("Invalid repository name.");
  }

  return {
    owner,
    repo,
    url: `https://github.com/${owner}/${repo}`,
  };
}
