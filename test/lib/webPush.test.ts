import { beforeEach, describe, expect, it, vi } from "vitest";
import { mockSupabaseAdmin } from "@test/supabaseMock";

const sendNotification = vi.hoisted(() => vi.fn());
vi.mock("web-push", () => ({ sendNotification }));

const load = () => import("@/lib/webPush");
const keys = { p256dh: "B".repeat(87), auth: "a".repeat(22) };
const sub = (endpoint: string, more = {}) => JSON.stringify({ endpoint, keys, ...more });
const APPLE = "https://web.push.apple.com/QABC";

beforeEach(() => {
  vi.resetModules();
  sendNotification.mockReset();
  vi.stubEnv("NEXT_PUBLIC_WEB_PUSH_PUBLIC_KEY", "pub");
  vi.stubEnv("WEB_PUSH_PRIVATE_KEY", "priv");
  vi.stubEnv("WEB_PUSH_SUBJECT", "https://example.com");
});

describe("parseSubscription", () => {
  it("accepts the browsers' push services and keeps only what is needed", async () => {
    mockSupabaseAdmin({});
    const { parseSubscription } = await load();
    expect(parseSubscription(sub(APPLE, { expirationTime: null }))).toEqual({ endpoint: APPLE, keys });
    expect(parseSubscription(sub("https://fcm.googleapis.com/fcm/send/abc"))).not.toBeNull();
  });

  it.each([
    ["another site", sub("https://example.com/x")],
    ["a look-alike", sub("https://web.push.apple.com.example.com/x")],
    ["an address inside the network", sub("https://169.254.169.254/latest")],
    ["plain http", sub("http://web.push.apple.com/x")],
    ["another port", sub("https://web.push.apple.com:8443/x")],
    ["no keys", JSON.stringify({ endpoint: APPLE })],
    ["not JSON", "tok"],
    ["null", "null"],
    ["too long", sub(APPLE + "x".repeat(2000))],
    ["not text", 5],
  ])("refuses %s", async (_name, text) => {
    mockSupabaseAdmin({});
    const { parseSubscription } = await load();
    expect(parseSubscription(text)).toBeNull();
  });
});

describe("sendWebPush", () => {
  const phone = (id: number, user_id = "u1") => ({ id, user_id, token: sub(APPLE) });
  const message = { title: "EMI due", body: "Tomorrow", linkPath: "/admin/loans/1" };

  it("sends the words, the page and that person's own notification id", async () => {
    mockSupabaseAdmin({});
    sendNotification.mockResolvedValue({});
    const { sendWebPush } = await load();
    await sendWebPush([phone(1)], message, { u1: "77" });
    expect(JSON.parse(sendNotification.mock.calls[0][1])).toEqual({ ...message, notificationId: "77" });
  });

  it("forgets a phone that no longer listens, and still sends to the others", async () => {
    const supa = mockSupabaseAdmin({ device_push_tokens: [{ error: null }] });
    sendNotification.mockRejectedValueOnce({ statusCode: 410 }).mockResolvedValue({});
    const { sendWebPush } = await load();
    await sendWebPush([phone(1), phone(2)], message);
    expect(sendNotification).toHaveBeenCalledTimes(2);
    expect(supa.from).toHaveBeenCalledWith("device_push_tokens");
  });

  it("tries once more when the push service is busy, then gives up without throwing", async () => {
    vi.useFakeTimers();
    const supa = mockSupabaseAdmin({});
    sendNotification.mockRejectedValue({ statusCode: 503 });
    const { sendWebPush } = await load();
    const done = sendWebPush([phone(1)], message);
    await vi.runAllTimersAsync();
    await done;
    vi.useRealTimers();
    expect(sendNotification).toHaveBeenCalledTimes(2);
    expect(supa.from).not.toHaveBeenCalled();
  });

  it("does nothing until the keys are set", async () => {
    mockSupabaseAdmin({});
    vi.stubEnv("WEB_PUSH_PRIVATE_KEY", "");
    const { sendWebPush } = await load();
    await sendWebPush([phone(1)], message);
    expect(sendNotification).not.toHaveBeenCalled();
  });
});
