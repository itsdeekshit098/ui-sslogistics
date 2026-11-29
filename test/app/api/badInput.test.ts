import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

/** Every route.ts under src/app/api. */
function routes(dir = "src/app/api"): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return routes(path);
    return name === "route.ts" ? [path] : [];
  });
}

/*
 * A malformed or empty body used to reach `req.json()` and answer 500, and an id
 * such as "1.5" reached Postgres. These guard the shared helpers' use.
 */
describe("API routes and bad input", () => {
  it("read a JSON body through readJsonObject", () => {
    // The reverse routes take an optional reason and catch a bad body themselves.
    const raw = routes()
      .filter((path) => !path.includes("/reverse/"))
      .filter((path) => /await (req|request)\.json\(\)/.test(readFileSync(path, "utf8")));
    expect(raw).toEqual([]);
  });

  it("do not turn an id from the query into a number without parseId", () => {
    const loose = routes().filter((path) => /Number\(idParam\)/.test(readFileSync(path, "utf8")));
    expect(loose).toEqual([]);
  });

  it("do not turn an on/off value into a boolean by coercing it", () => {
    // `Boolean("false")` is true, which switched records on.
    const loose = routes().filter((path) => /Boolean\((body|fields)\.is_active\)/.test(readFileSync(path, "utf8")));
    expect(loose).toEqual([]);
  });
});
