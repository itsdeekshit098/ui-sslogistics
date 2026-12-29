import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const files = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((f) => (f.isDirectory() ? files(join(dir, f.name)) : [join(dir, f.name)]));

// "superadmin" is a role of its own, so an alert sent to "admin" does not reach them.
describe("who alerts go to", () => {
  it("every alert that goes to admins goes to super admins too", () => {
    const lists = [...files("src/app/api"), ...files("scripts")]
      .filter((f) => /\.(ts|js)$/.test(f))
      .flatMap((f) =>
        [...readFileSync(f, "utf8").matchAll(/(?:\broles: |resolveUserIdsForRoles\(|RECIPIENT_ROLES = )(\[[^\]]*\])/g)].map((m) => ({ f, roles: m[1] })),
      );
    expect(lists.length).toBeGreaterThanOrEqual(6);
    expect(lists.filter((l) => l.roles.includes('"admin"') && !l.roles.includes('"superadmin"'))).toEqual([]);
  });
});
