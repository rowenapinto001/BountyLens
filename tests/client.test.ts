import { afterEach, describe, expect, it, vi } from "vitest";
import { fetchBountyIssues } from "../src/github/client";
import { AppError, toRateLimitInfo } from "../src/utils/errors";

describe("toRateLimitInfo", () => {
  it("reads x-ratelimit-reset in milliseconds", () => {
    const headers = new Headers({
      "x-ratelimit-limit": "10",
      "x-ratelimit-remaining": "0",
      "x-ratelimit-reset": "1700000000"
    });

    expect(toRateLimitInfo(headers, 0)).toEqual({
      limit: 10,
      remaining: 0,
      resetAt: 1700000000 * 1000
    });
  });

  it("falls back to retry-after seconds when x-ratelimit-reset is absent", () => {
    const headers = new Headers({ "retry-after": "60" });
    expect(toRateLimitInfo(headers, 1000)).toEqual({
      limit: undefined,
      remaining: undefined,
      resetAt: 61000
    });
  });
});

describe("fetchBountyIssues error handling", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("treats HTTP 429 as a rate-limit error with retry-after", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response("rate limited", {
        status: 429,
        headers: { "retry-after": "30" }
      })
    );

    const before = Date.now();
    await expect(fetchBountyIssues()).rejects.toSatisfy((error: unknown) => {
      return (
        error instanceof AppError &&
        error.kind === "rate-limit" &&
        typeof error.rateLimit?.resetAt === "number" &&
        error.rateLimit.resetAt >= before + 30_000
      );
    });
  });

  it("treats HTTP 403 with retry-after as a rate-limit error", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response("secondary rate limit", {
        status: 403,
        headers: { "retry-after": "45" }
      })
    );

    await expect(fetchBountyIssues()).rejects.toMatchObject({
      name: "AppError",
      kind: "rate-limit"
    });
  });

  it("maps invalid JSON responses to malformed errors", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response("<html>not json</html>", { status: 200 })
    );

    await expect(fetchBountyIssues()).rejects.toMatchObject({
      name: "AppError",
      kind: "malformed"
    });
  });

  it("sends the 2026-03-10 GitHub REST API version header", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify({ total_count: 0, incomplete_results: false, items: [] }), {
        status: 200
      })
    );

    await fetchBountyIssues();

    expect(fetchSpy).toHaveBeenCalledTimes(1);
    const [, init] = fetchSpy.mock.calls[0];
    expect(init?.headers).toEqual({
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2026-03-10"
    });
  });
});
