import { describe, expect, it } from "vitest";
import { builtAtLabel, shortCommit, versionLabel, type BuildInfo } from "@/lib/buildInfo";

const info: BuildInfo = {
  version: "0.1.0",
  commit: "869ecc80ae3d85d5391e161d825ae161a051ab75",
  branch: "feat/phone-redesign",
  builtAt: "2026-12-07T11:28:28.000Z",
  environment: "production",
  localChanges: false,
};

describe("buildInfo", () => {
  it("labels a build like the Flutter app does, with a short commit", () => {
    expect(versionLabel(info)).toBe("v0.1.0 (869ecc8)");
    expect(versionLabel({ ...info, localChanges: true })).toBe("v0.1.0 (869ecc8+)");
  });

  it("keeps a commit that is not a hash as it is", () => {
    expect(shortCommit("unknown")).toBe("unknown");
  });

  it("gives the build time in India", () => {
    expect(builtAtLabel(info.builtAt)).toMatch(/7 Dec 2026.*4:58\s*pm/i);
    expect(builtAtLabel("")).toBe("—");
    expect(builtAtLabel("not a date")).toBe("—");
  });
});
