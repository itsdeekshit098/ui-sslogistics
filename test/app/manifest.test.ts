import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import manifest from "@/app/manifest";

describe("home-screen manifest", () => {
  it("opens the dashboard full screen with icons that exist", () => {
    const m = manifest();
    expect(m.display).toBe("standalone");
    expect(m.start_url).toBe("/admin");
    const sizes = m.icons?.map((i) => i.sizes);
    expect(sizes).toContain("192x192");
    expect(sizes).toContain("512x512");
    for (const icon of m.icons ?? []) expect(existsSync(join("public", icon.src.split("?")[0]))).toBe(true);
    expect(existsSync("public/icons/apple-touch-icon.png")).toBe(true);
  });
});
