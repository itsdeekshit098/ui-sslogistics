import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { DATED_PAPERS } from "@/lib/datedPapers";

// The daily reminder job is plain Node and can't import the app's list, so this
// is what notices when a paper is added to one and not the other.
describe("the daily document reminder", () => {
  it("checks the same papers as the app", () => {
    const script = readFileSync("scripts/check-document-expiry.js", "utf8");
    const checked = [...script.matchAll(/key: "(\w+)", endField: "(\w+)"/g)].map(([, key, end]) => `${key}:${end}`);
    expect(checked.sort()).toEqual(DATED_PAPERS.map((p) => `${p.key}:${p.end}`).sort());
  });
});
