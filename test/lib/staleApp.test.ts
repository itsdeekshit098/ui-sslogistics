// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { isMissingCode, reloadForNewVersion } from "@/lib/staleApp";

const reload = vi.fn();
beforeEach(() => {
  sessionStorage.clear();
  reload.mockReset();
  vi.stubGlobal("location", { reload });
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("a page left open while a new version went live", () => {
  it.each([
    [Object.assign(new Error("x"), { name: "ChunkLoadError" }), true],
    [new Error("Failed to load chunk /_next/static/chunks/a.js"), true],
    [new Error("Loading CSS chunk 5 failed"), true],
    [new TypeError("Importing a module script failed."), true],
    [new TypeError("Cannot read properties of undefined"), false],
    ["ChunkLoadError", false],
  ])("knows %s", (error, missing) => expect(isMissingCode(error)).toBe(missing));

  it("reloads once, not in a loop", () => {
    expect(reloadForNewVersion()).toBe(true);
    expect(reloadForNewVersion()).toBe(false);
    expect(reload).toHaveBeenCalledTimes(1);
  });

  it("does not throw the page away when there is no internet", () => {
    vi.spyOn(navigator, "onLine", "get").mockReturnValue(false);
    expect(reloadForNewVersion()).toBe(false);
    expect(reload).not.toHaveBeenCalled();
  });
});
