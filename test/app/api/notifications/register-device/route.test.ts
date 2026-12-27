import { describe, it, expect, beforeEach } from "vitest";
import { NextRequest } from "next/server";
import { mockSupabaseAdmin } from "@test/supabaseMock";
import { requireUserAuth } from "@test/authMock";
import { ADMIN_USER, forbiddenError } from "@test/fixtures";

async function importRoute() {
  return await import("@/app/api/notifications/register-device/route");
}

function jsonRequest(body: unknown) {
  return new NextRequest("http://localhost/api/notifications/register-device", {
    method: "POST",
    body: JSON.stringify(body),
  });
}

beforeEach(() => {
  requireUserAuth.mockReset();
});

describe("POST /api/notifications/register-device", () => {
  it("rejects when requireUserAuth fails", async () => {
    requireUserAuth.mockRejectedValue(forbiddenError());
    mockSupabaseAdmin({});
    const { POST } = await importRoute();

    const res = await POST(jsonRequest({ token: "tok", platform: "android" }));

    expect(res.status).toBe(403);
  });

  it("400s when token is missing", async () => {
    requireUserAuth.mockResolvedValue(ADMIN_USER);
    mockSupabaseAdmin({});
    const { POST } = await importRoute();

    const res = await POST(jsonRequest({ platform: "android" }));

    expect(res.status).toBe(400);
  });

  it("400s on an invalid platform", async () => {
    requireUserAuth.mockResolvedValue(ADMIN_USER);
    mockSupabaseAdmin({});
    const { POST } = await importRoute();

    const res = await POST(jsonRequest({ token: "tok", platform: "windows" }));

    expect(res.status).toBe(400);
  });

  it("reassigns the token away from any other user before upserting for the caller", async () => {
    requireUserAuth.mockResolvedValue(ADMIN_USER);
    const supa = mockSupabaseAdmin({
      device_push_tokens: [{ error: null }, { error: null }],
    });
    const { POST } = await importRoute();

    const res = await POST(jsonRequest({ token: "tok", platform: "android" }));

    expect(res.status).toBe(200);
    expect(supa.callCount("device_push_tokens")).toBe(2);
  });

  it("surfaces a 500 when the reassign step fails", async () => {
    requireUserAuth.mockResolvedValue(ADMIN_USER);
    mockSupabaseAdmin({
      device_push_tokens: [{ error: { message: "timeout" } }],
    });
    const { POST } = await importRoute();

    const res = await POST(jsonRequest({ token: "tok", platform: "android" }));

    expect(res.status).toBe(500);
  });

  it("surfaces a 500 when the upsert step fails", async () => {
    requireUserAuth.mockResolvedValue(ADMIN_USER);
    mockSupabaseAdmin({
      device_push_tokens: [{ error: null }, { error: { message: "disk full" } }],
    });
    const { POST } = await importRoute();

    const res = await POST(jsonRequest({ token: "tok", platform: "android" }));

    expect(res.status).toBe(500);
  });
});

describe("POST from the website", () => {
  const token = JSON.stringify({ endpoint: "https://web.push.apple.com/x", keys: { p256dh: "B".repeat(87), auth: "a".repeat(22) } });

  it("saves a browser's push subscription", async () => {
    requireUserAuth.mockResolvedValue(ADMIN_USER);
    mockSupabaseAdmin({ device_push_tokens: [{ error: null }, { error: null }] });
    const { POST } = await importRoute();
    expect((await POST(jsonRequest({ token, platform: "web" }))).status).toBe(200);
  });

  it("400s on an address that is not a browser's push service", async () => {
    requireUserAuth.mockResolvedValue(ADMIN_USER);
    const supa = mockSupabaseAdmin({});
    const { POST } = await importRoute();
    const res = await POST(jsonRequest({ token: token.replace("web.push.apple.com", "example.com"), platform: "web" }));
    expect(res.status).toBe(400);
    expect(supa.from).not.toHaveBeenCalled();
  });

  it("503s with plain words until sql/58 is applied", async () => {
    requireUserAuth.mockResolvedValue(ADMIN_USER);
    mockSupabaseAdmin({ device_push_tokens: [{ error: null }, { error: { code: "23514", message: "check" } }] });
    const { POST } = await importRoute();
    const res = await POST(jsonRequest({ token, platform: "web" }));
    expect(res.status).toBe(503);
    expect((await res.json()).error).toBe("Notifications are not set up on the server yet");
  });
});

describe("DELETE /api/notifications/register-device", () => {
  it("rejects when requireUserAuth fails", async () => {
    requireUserAuth.mockRejectedValue(forbiddenError());
    mockSupabaseAdmin({});
    const { DELETE } = await importRoute();

    const res = await DELETE(
      new NextRequest("http://localhost/api/notifications/register-device?token=tok"),
    );

    expect(res.status).toBe(403);
  });

  it("400s when token is missing", async () => {
    requireUserAuth.mockResolvedValue(ADMIN_USER);
    mockSupabaseAdmin({});
    const { DELETE } = await importRoute();

    const res = await DELETE(
      new NextRequest("http://localhost/api/notifications/register-device"),
    );

    expect(res.status).toBe(400);
  });

  it("unregisters the caller's own token", async () => {
    requireUserAuth.mockResolvedValue(ADMIN_USER);
    mockSupabaseAdmin({
      device_push_tokens: [{ error: null }],
    });
    const { DELETE } = await importRoute();

    const res = await DELETE(
      new NextRequest("http://localhost/api/notifications/register-device?token=tok"),
    );

    expect(res.status).toBe(200);
  });
});
