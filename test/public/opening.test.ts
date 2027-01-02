import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { describe, expect, it, vi } from "vitest";

/** Runs public/opening.js as a phone would. `open(...)` answers one page request, or undefined when it is left alone. */
function phone({ home = true, windows = 0, fetch = vi.fn(async (): Promise<unknown> => "the page") } = {}) {
  let onFetch!: (event: unknown) => void;
  const clients = { count: windows };
  const self = {
    location: { href: `https://ss.test/sw.js${home ? "?home=1" : ""}` },
    OPENING_LOGO: "data:logo",
    addEventListener: (_: string, run: (event: unknown) => void) => (onFetch = run),
    clients: { matchAll: async () => Array(clients.count).fill({}) },
  };
  runInNewContext(readFileSync("public/opening.js", "utf8"), { self, fetch, URL, Response, Date });
  const open = async (path: string, more: object = {}) => {
    let answer: Promise<unknown> | undefined;
    const request = { mode: "navigate", method: "GET", referrer: "", url: `https://ss.test${path}`, ...more };
    onFetch({ request, respondWith: (p: Promise<unknown>) => (answer = p), waitUntil: () => undefined });
    return answer;
  };
  return { open, fetch, clients };
}
const text = async (answer: unknown) => (answer as Response).text();

describe("opening the iPhone home-screen app", () => {
  it("shows the logo at once, while the page is still on its way, and asks for it only once", async () => {
    let arrive!: (page: unknown) => void;
    const { open, fetch, clients } = phone({ fetch: vi.fn(() => new Promise((r) => (arrive = r))) });
    const screen = (await open("/admin")) as Response;
    expect(screen.status).toBe(200);
    expect(await screen.text()).toContain("data:logo");

    // The logo screen stays until the page has come: leaving sooner, an iPhone never draws it.
    let come = false;
    const ready = open("/opening-ready", { mode: "cors" }).then(() => (come = true));
    await new Promise((r) => setTimeout(r, 20));
    expect(come).toBe(false);
    arrive("the page");
    await ready;

    clients.count = 1; // The logo screen itself, which now opens the same address.
    expect(await open("/admin", { referrer: "https://ss.test/admin" })).toBe("the page");
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it("never shows it twice in a row, even if the phone leaves out where it came from", async () => {
    const { open, clients } = phone();
    await open("/admin");
    clients.count = 1;
    expect(await open("/admin")).toBe("the page");
    expect(await open("/admin")).toBe("the page");
  });

  it.each([
    ["a page opened from inside the app", {}, "/admin", { referrer: "https://ss.test/admin" }],
    ["a second window", { windows: 1 }, "/admin", {}],
    ["Android and computers", { home: false }, "/admin", {}],
    ["the public website", {}, "/login", {}],
  ])("is not shown for %s", async (_name, setup, path, more) => {
    expect(await phone(setup).open(path, more)).toBe("the page");
  });

  it("says there is no internet when the page can't be reached, and offers to try again", async () => {
    const { open, clients } = phone({ fetch: vi.fn(async () => Promise.reject(new Error("offline"))) });
    await open("/admin");
    clients.count = 1;
    const page = await open("/admin", { referrer: "https://ss.test/admin" });
    expect((page as Response).status).toBe(503);
    expect(await text(page)).toMatch(/No internet[\s\S]*Try again/);
  });

  it("lets the logo screen go on when the phone has closed the background file in between", async () => {
    expect(((await phone().open("/opening-ready", { mode: "cors" })) as Response).status).toBe(204);
  });

  it("leaves data, pictures, downloads and saves alone", async () => {
    const { open, fetch } = phone();
    expect(await open("/api/vehicles", { mode: "cors" })).toBeUndefined();
    expect(await open("/api/export")).toBeUndefined();
    expect(await open("/admin", { method: "POST" })).toBeUndefined();
    expect(fetch).not.toHaveBeenCalled();
  });
});
