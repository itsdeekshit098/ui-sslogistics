// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { callApi, downloadFile, SESSION_ENDED_EVENT } from "@/lib/callApi";

const reply = (status: number, body: unknown) =>
  vi.fn().mockImplementation(async () => new Response(JSON.stringify(body), { status }));

afterEach(() => vi.unstubAllGlobals());

function listen() {
  const heard = vi.fn();
  window.addEventListener(SESSION_ENDED_EVENT, heard);
  return { heard, stop: () => window.removeEventListener(SESSION_ENDED_EVENT, heard) };
}

describe("a session that ends while a page is open", () => {
  it("is announced when a route answers 401 SESSION_INVALID", async () => {
    const { heard, stop } = listen();
    vi.stubGlobal("fetch", reply(401, { success: false, error: "Unauthorized", code: "SESSION_INVALID" }));
    const result = await callApi("/api/vehicles");
    stop();
    expect(result).toMatchObject({ ok: false, status: 401, code: "SESSION_INVALID" });
    expect(heard).toHaveBeenCalledTimes(1);
  });

  it("is announced by a download too", async () => {
    const { heard, stop } = listen();
    vi.stubGlobal("fetch", reply(401, { success: false, error: "Unauthorized", code: "SESSION_INVALID" }));
    await downloadFile("/api/driver-salaries/export?month=2026-11", "x.csv");
    stop();
    expect(heard).toHaveBeenCalledTimes(1);
  });

  it("is not announced for sign-in's own routes, a 403, or a 401 without the code", async () => {
    const { heard, stop } = listen();
    vi.stubGlobal("fetch", reply(401, { success: false, error: "Unauthorized", code: "SESSION_INVALID" }));
    await callApi("/api/auth/session");
    await callApi("/api/auth/login", { method: "POST", body: {} });
    vi.stubGlobal("fetch", reply(403, { success: false, error: "Forbidden", code: "SESSION_INVALID" }));
    await callApi("/api/loans");
    vi.stubGlobal("fetch", reply(401, { success: false, error: "Wrong password" }));
    await callApi("/api/loans");
    stop();
    expect(heard).not.toHaveBeenCalled();
  });
});
