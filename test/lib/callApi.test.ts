import { afterEach, describe, expect, it, vi } from "vitest";
import { callApi } from "@/lib/callApi";

const reply = (status: number, body: string) => vi.fn().mockResolvedValue(new Response(body, { status }));

afterEach(() => vi.unstubAllGlobals());

describe("callApi", () => {
  it.each([200, 201])("treats %i with success as ok and returns data", async (status) => {
    vi.stubGlobal("fetch", reply(status, JSON.stringify({ success: true, data: { id: 1 } })));
    expect(await callApi("/api/x")).toEqual({ ok: true, data: { id: 1 }, status });
  });

  it("returns the server's message and code on a failure", async () => {
    vi.stubGlobal("fetch", reply(409, JSON.stringify({ success: false, error: "Already exists", code: "DUP" })));
    expect(await callApi("/api/x")).toMatchObject({ ok: false, error: "Already exists", status: 409, code: "DUP" });
  });

  it("uses the fallback message when the reply is not JSON", async () => {
    vi.stubGlobal("fetch", reply(502, "<html>Bad gateway</html>"));
    expect(await callApi("/api/x", { fallbackError: "Failed to delete" })).toMatchObject({
      ok: false,
      error: "Failed to delete",
      status: 502,
    });
  });

  it("reports a network failure without throwing", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("offline")));
    expect(await callApi("/api/x")).toEqual({ ok: false, error: "Can't reach SS Logistics. Check the internet and try again.", status: null });
  });

  it("sends a body as JSON, and none for a plain GET", async () => {
    const fetchMock = vi.fn().mockImplementation(async () => new Response('{"success":true}'));
    vi.stubGlobal("fetch", fetchMock);

    await callApi("/api/x", { method: "PUT", body: { id: 1 } });
    await callApi("/api/x");

    expect(fetchMock.mock.calls[0][1]).toMatchObject({
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: '{"id":1}',
    });
    expect(fetchMock.mock.calls[1][1]).not.toHaveProperty("body");
  });

  it("keeps the whole failure reply in details, for routes that send more", async () => {
    vi.stubGlobal("fetch", reply(409, JSON.stringify({ success: false, error: "Similar", code: "SIMILAR", similar: [{ id: 1 }] })));
    const result = await callApi("/api/x");
    expect(result).toMatchObject({ ok: false, code: "SIMILAR", details: { similar: [{ id: 1 }] } });
  });

  it("returns the server's success message", async () => {
    vi.stubGlobal("fetch", reply(201, JSON.stringify({ success: true, data: null, message: "Driver created" })));
    expect(await callApi("/api/x")).toMatchObject({ ok: true, message: "Driver created" });
  });

  it("treats a 2xx with no body as success", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(null, { status: 204 })));
    expect(await callApi("/api/x")).toMatchObject({ ok: true, status: 204 });
  });

  it("sends a file upload as it is, without the JSON header", async () => {
    const fetchMock = vi.fn().mockImplementation(async () => new Response('{"success":true}'));
    vi.stubGlobal("fetch", fetchMock);
    const form = new FormData();
    form.append("file", "x");

    await callApi("/api/x", { method: "POST", body: form });

    expect(fetchMock.mock.calls[0][1].body).toBe(form);
    expect(fetchMock.mock.calls[0][1]).not.toHaveProperty("headers");
  });

  it("sends the same save once when it is pressed twice in one instant", async () => {
    const fetchMock = vi.fn().mockImplementation(async () => new Response('{"success":true,"data":7}'));
    vi.stubGlobal("fetch", fetchMock);
    const save = (amount: number) => callApi("/api/x", { method: "POST", body: { amount } });

    const both = await Promise.all([save(1), save(1)]);
    expect(both.map((r) => r.ok && r.data)).toEqual([7, 7]);
    expect(fetchMock).toHaveBeenCalledTimes(1);

    // A different save, and the same one once the first is answered, still go.
    await Promise.all([save(1), save(2)]);
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });

  it("never holds back a read", async () => {
    const fetchMock = vi.fn().mockImplementation(async () => new Response('{"success":true}'));
    vi.stubGlobal("fetch", fetchMock);
    await Promise.all([callApi("/api/x"), callApi("/api/x")]);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  describe("a save that gets no answer", () => {
    const MAYBE = "No answer came back, so this may already be saved. Check before you save it again.";
    const lost = () => vi.stubGlobal("fetch", vi.fn(async () => Promise.reject(new TypeError("lost"))));
    afterEach(() => vi.unstubAllGlobals());

    it("says it may be saved already, so a payment is not entered twice", async () => {
      lost();
      expect(await callApi("/api/x", { method: "POST", body: { amount: 500 } })).toMatchObject({ ok: false, error: MAYBE, status: null });
    });

    it("just asks to try again when it is safe: an edit, a delete, or a phone that was already offline", async () => {
      lost();
      expect(await callApi("/api/x", { method: "PUT", body: {} })).toMatchObject({ error: expect.stringContaining("try again") });
      expect(await callApi("/api/x", { method: "DELETE" })).toMatchObject({ error: expect.stringContaining("try again") });
      vi.stubGlobal("navigator", { onLine: false });
      expect(await callApi("/api/x", { method: "POST", body: {} })).toMatchObject({ error: expect.stringContaining("try again") });
    });

    it("says the same when the host gave up waiting, but not when our server refused", async () => {
      vi.stubGlobal("fetch", vi.fn(async () => new Response("<html>", { status: 504 })));
      expect(await callApi("/api/x", { method: "POST", body: {} })).toMatchObject({ error: MAYBE, status: 504 });
      vi.stubGlobal("fetch", vi.fn(async () => Response.json({ success: false, error: "Not ready" }, { status: 503 })));
      expect(await callApi("/api/x", { method: "POST", body: {} })).toMatchObject({ error: "Not ready" });
    });
  });

  describe("the one-time number of a new record", () => {
    const ok = (data: unknown = {}) => Response.json({ success: true, data });
    const idsOf = (mock: ReturnType<typeof vi.fn>) => mock.mock.calls.map(([, init]) => (init.headers as Record<string, string> | undefined)?.["X-Save-Id"]);
    const post = (amount: number) => callApi("/api/ids", { method: "POST", body: { amount } });

    it("is repeated after a lost answer or a server error, and new once it was answered", async () => {
      const fetchMock = vi.fn().mockRejectedValueOnce(new TypeError("lost")).mockResolvedValueOnce(new Response("", { status: 504 })).mockImplementation(async () => ok());
      vi.stubGlobal("fetch", fetchMock);
      for (let i = 0; i < 4; i++) await post(1);
      const [lost, gateway, saved, next] = idsOf(fetchMock);
      expect(lost).toMatch(/^[0-9a-f-]{36}$/);
      expect([gateway, saved]).toEqual([lost, lost]);
      expect(next).not.toBe(lost);
    });

    it("is new when the form was changed, when the server refused, and after ten minutes", async () => {
      const fetchMock = vi.fn().mockRejectedValue(new TypeError("lost"));
      vi.stubGlobal("fetch", fetchMock);
      vi.useFakeTimers();
      await post(2);
      await post(3);
      vi.advanceTimersByTime(11 * 60 * 1000);
      await post(2);
      vi.useRealTimers();
      fetchMock.mockImplementation(async () => Response.json({ success: false, error: "No" }, { status: 400 }));
      await post(4);
      await post(4);
      expect(new Set(idsOf(fetchMock)).size).toBe(5);
    });

    it("is not sent with an edit or a read", async () => {
      const fetchMock = vi.fn(async () => ok());
      vi.stubGlobal("fetch", fetchMock);
      await callApi("/api/ids");
      await callApi("/api/ids", { method: "PUT", body: {} });
      expect(idsOf(fetchMock)).toEqual([undefined, undefined]);
    });

    it("tells the screen when it was saved already", async () => {
      const dispatchEvent = vi.fn();
      vi.stubGlobal("window", { dispatchEvent, location: { href: "http://localhost/" } });
      vi.stubGlobal("fetch", vi.fn(async () => ok({ already_saved: true })));
      await post(5);
      expect(dispatchEvent.mock.calls.map(([e]) => e.type)).toContain("ss:already-saved");
    });
  });
});
