import { readFileSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";

/**
 * Rules every API route follows, read from the source so that a new route
 * can't quietly skip one: it checks who is asking, a write is recorded in the
 * activity log, and it has a test. An exception is listed here with its reason.
 */
const NO_SIGN_IN: Record<string, string> = {
  "POST auth/login": "it is the sign-in",
  "POST auth/signout": "signing out twice is fine",
  "GET auth/session": "answers whether someone is signed in",
  "POST auth/change-password": "reads the signed-in user itself: someone on a first password is refused by the usual checks",
  "GET system/app-version": "the app asks before sign-in",
  "GET system/build": "the version page is public",
  "GET system/maintenance-stream": "the sign-in page listens for it",
};
const NOT_LOGGED: Record<string, string> = {
  "POST auth/login": "changes no record",
  "POST auth/signout": "changes no record",
  "POST auth/change-password": "one's own password",
  "PUT notifications/mark-read": "one's own alerts",
  "PUT notifications/mark-all-read": "one's own alerts",
  "PUT notifications/settings": "one's own alerts",
  "POST notifications/register-device": "one's own phone",
  "DELETE notifications/register-device": "one's own phone",
};

const tests = readdirSync("test", { recursive: true, encoding: "utf8" })
  .filter((file) => /\.test\.tsx?$/.test(file))
  .map((file) => readFileSync(`test/${file}`, "utf8"))
  .join("\n");

const routes = readdirSync("src/app/api", { recursive: true, encoding: "utf8" })
  .filter((file) => file.endsWith("route.ts"))
  .map((file) => file.replace(/\/route\.ts$/, ""))
  .sort();

/** Each exported method with its own source. */
function methods(route: string): { name: string; body: string }[] {
  const source = readFileSync(`src/app/api/${route}/route.ts`, "utf8");
  const starts = [...source.matchAll(/^export (?:async function|const) (GET|POST|PUT|PATCH|DELETE)\b/gm)];
  return starts.map((m, i) => ({ name: m[1], body: source.slice(m.index, starts[i + 1]?.index) }));
}

describe.each(routes)("/api/%s", (route) => {
  it("checks who is asking, in every method", () => {
    const open = methods(route).filter((m) => !/require\w*Auth\w*\(/.test(m.body)).map((m) => `${m.name} ${route}`);
    expect(open.filter((m) => !(m in NO_SIGN_IN))).toEqual([]);
  });

  it("records every change in the activity log", () => {
    const silent = methods(route).filter((m) => m.name !== "GET" && !/log\w*\(/i.test(m.body)).map((m) => `${m.name} ${route}`);
    expect(silent.filter((m) => !(m in NOT_LOGGED))).toEqual([]);
  });

  it("has a test", () => {
    expect(tests.includes(`@/app/api/${route}/route"`), `no test imports @/app/api/${route}/route`).toBe(true);
  });
});
