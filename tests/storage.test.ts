import { afterEach, describe, expect, it, vi } from "vitest";
import { patchStorage, SCHEMA_VERSION } from "../src/storage/storage";

describe("patchStorage", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("removes keys set to undefined instead of passing undefined to storage.set", async () => {
    const set = vi.fn().mockResolvedValue(undefined);
    const remove = vi.fn().mockResolvedValue(undefined);

    vi.stubGlobal("chrome", {
      storage: {
        local: { set, remove }
      }
    });

    await patchStorage({
      currentPage: 1,
      rateLimitResetAt: undefined
    });

    expect(set).toHaveBeenCalledWith({
      schemaVersion: SCHEMA_VERSION,
      currentPage: 1
    });
    expect(remove).toHaveBeenCalledWith(["rateLimitResetAt"]);
  });
});
