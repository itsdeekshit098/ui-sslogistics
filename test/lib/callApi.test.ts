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
    expect(await callApi("/api/x")).toEqual({ ok: false, error: "Network error", status: null });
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
});
