import { AppError, toRateLimitInfo } from "../utils/errors";
import { buildBountySearchUrl } from "./queries";
import type { FetchBountyIssuesResult } from "./types";
import { parseSearchResponse, validateIssueList } from "./validation";

export async function fetchBountyIssues(signal?: AbortSignal): Promise<FetchBountyIssuesResult> {
  if (typeof navigator !== "undefined" && navigator.onLine === false) {
    throw new AppError("offline", "The browser is offline.");
  }

  const response = await fetch(buildBountySearchUrl(1), {
    signal,
    headers: {
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2026-03-10"
    }
  });

  const isRateLimited =
    response.status === 429 ||
    (response.status === 403 &&
      (response.headers.get("x-ratelimit-remaining") === "0" || response.headers.has("retry-after")));

  if (isRateLimited) {
    throw new AppError("rate-limit", "GitHub API rate limit reached.", toRateLimitInfo(response.headers));
  }

  if (!response.ok) {
    throw new AppError("github", `GitHub returned ${response.status}.`, toRateLimitInfo(response.headers));
  }

  let data: unknown;
  try {
    data = await response.json();
  } catch {
    throw new AppError("malformed", "GitHub returned invalid JSON.");
  }

  const parsed = parseSearchResponse(data);

  if (!parsed) {
    throw new AppError("malformed", "GitHub returned an unexpected response shape.");
  }

  return {
    totalCount: parsed.total_count,
    issues: validateIssueList(parsed.items)
  };
}
