import { existsSync, readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { describe, expect, it, vi } from "vitest";

/** Runs public/sw.js as a phone would, and returns what it shows and opens. */
function phone() {
  const on: Record<string, (event: unknown) => void> = {};
  const showNotification = vi.fn(async () => undefined);
  const openWindow = vi.fn(async () => undefined);
  const self = {
    addEventListener: (name: string, run: (event: unknown) => void) => (on[name] = run),
    registration: { showNotification },
    clients: { matchAll: async () => [], openWindow, claim: () => undefined },
    skipWaiting: () => undefined,
  };
  runInNewContext(readFileSync("public/sw.js", "utf8"), { self, fetch: vi.fn(async () => undefined), importScripts: () => undefined });
  const push = (message: unknown) => {
    on.push({ data: { json: () => message }, waitUntil: () => undefined });
    return (showNotification.mock.calls.at(-1) as unknown as [string, Record<string, never>])!;
  };
  const tap = async (data: unknown, action = "") => {
    let work: Promise<unknown> = Promise.resolve();
    on.notificationclick({ action, notification: { close: () => undefined, data }, waitUntil: (p: Promise<unknown>) => (work = p) });
    await work;
    return (openWindow.mock.calls.at(-1) as unknown as [string])[0];
  };
  return { push, tap };
}

describe("the alert a phone shows", () => {
  it.each([
    ["late", "/icons/push/late.png"],
    ["due", "/icons/push/due.png"],
    ["trip", "/icons/push/trip.png"],
    ["paid", "/icons/push/paid.png"],
    ["news", "/icons/push/logo.png"],
    ["https://example.com/x.png", "/icons/push/logo.png"],
    ["constructor", "/icons/push/logo.png"],
    [undefined, "/icons/push/logo.png"],
  ])("kind %s shows %s", (kind, icon) => {
    const [, options] = phone().push({ title: "T", kind });
    expect(options).toMatchObject({ icon, badge: "/icons/push/badge.png" });
    expect(existsSync(`public${icon}`)).toBe(true);
  });

  it("takes the old alert's place by its tag, silently when it is paid", () => {
    const { push } = phone();
    expect(push({ title: "Late", tag: "emi-1" })[1]).toMatchObject({ tag: "emi-1", renotify: true });
    expect(push({ title: "Paid", tag: "emi-1", silent: true })[1]).toMatchObject({ tag: "emi-1", renotify: false, silent: true });
    // `renotify` without a tag is an error on a phone.
    expect(push({ title: "Diesel" })[1]).not.toHaveProperty("renotify");
  });

  it("has only its own buttons, by name", () => {
    const { push } = phone();
    const words = (buttons: unknown) => (push({ title: "T", buttons })[1].actions as { title: string }[]).map((a) => a.title);
    expect(words("emi")).toEqual(["Mark paid", "See loan"]);
    expect(words("paper")).toEqual(["Add new paper"]);
    expect(words("list")).toEqual(["See all"]);
    expect(words("toString")).toEqual([]);
    expect(words([{ title: "Evil" }])).toEqual([]);
  });

  it("opens the job from its button and the thing itself from the rest, never another site", async () => {
    const { push, tap } = phone();
    const { data } = push({ title: "T", linkPath: "/admin/loans/9", actionPath: "/admin/loans/9?pay=1" })[1];
    expect(await tap(data, "act")).toBe("/admin/loans/9?pay=1");
    expect(await tap(data, "open")).toBe("/admin/loans/9");
    expect(await tap(data)).toBe("/admin/loans/9");
    const bad = push({ title: "T", linkPath: "https://example.com", actionPath: "//example.com" })[1].data;
    expect(await tap(bad, "act")).toBe("/admin");
    expect(await tap(bad)).toBe("/admin");
  });

  it("still shows a message from before kinds and tags", () => {
    expect(phone().push({ title: "Old", body: "Words", linkPath: "/admin/loans/1", notificationId: "7" })).toEqual([
      "Old",
      expect.objectContaining({ body: "Words", data: { path: "/admin/loans/1", actionPath: "/admin/loans/1", id: "7" } }),
    ]);
  });
});
