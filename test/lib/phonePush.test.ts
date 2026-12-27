// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const callApi = vi.hoisted(() => vi.fn());
vi.mock("@/lib/callApi", () => ({ callApi }));

const KEY = "AQID"; // bytes 1, 2, 3
let subscription: { options: { applicationServerKey: ArrayBuffer }; unsubscribe: ReturnType<typeof vi.fn>; toJSON: () => object } | null;
let permission: NotificationPermission;
const subscribe = vi.fn();
const showNotification = vi.fn();

const makeSub = (bytes = [1, 2, 3]) => ({
  options: { applicationServerKey: new Uint8Array(bytes).buffer },
  unsubscribe: vi.fn(async () => {
    subscription = null;
    return true;
  }),
  toJSON: () => ({ endpoint: "https://web.push.apple.com/x" }),
});

async function load() {
  vi.resetModules();
  return import("@/lib/phonePush");
}

beforeEach(() => {
  const stored = new Map<string, string>();
  vi.stubGlobal("localStorage", {
    getItem: (k: string) => stored.get(k) ?? null,
    setItem: (k: string, v: string) => stored.set(k, v),
    removeItem: (k: string) => stored.delete(k),
  });
  vi.stubEnv("NEXT_PUBLIC_WEB_PUSH_PUBLIC_KEY", KEY);
  subscription = null;
  permission = "default";
  callApi.mockReset().mockResolvedValue({ ok: true });
  showNotification.mockReset().mockResolvedValue(undefined);
  subscribe.mockReset().mockImplementation(async () => (subscription = makeSub()));
  const registration = { pushManager: { getSubscription: async () => subscription, subscribe }, showNotification };
  vi.stubGlobal("PushManager", class {});
  vi.stubGlobal("Notification", {
    get permission() {
      return permission;
    },
    requestPermission: vi.fn(async () => (permission = permission === "default" ? "granted" : permission)),
  });
  Object.defineProperty(navigator, "serviceWorker", {
    configurable: true,
    value: { register: vi.fn(async () => registration), ready: Promise.resolve(registration), getRegistration: async () => registration },
  });
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("push on this phone", () => {
  it("is not offered until the key is set, or where the browser has no push", async () => {
    vi.stubEnv("NEXT_PUBLIC_WEB_PUSH_PUBLIC_KEY", "");
    expect((await load()).pushState("a")).toBe("unavailable");
    vi.stubEnv("NEXT_PUBLIC_WEB_PUSH_PUBLIC_KEY", KEY);
    vi.stubGlobal("PushManager", undefined);
    delete (window as { PushManager?: unknown }).PushManager;
    expect((await load()).pushState("a")).toBe("unavailable");
  });

  it("turns on: registers with the server and shows one notification", async () => {
    const push = await load();
    expect(push.pushState("a")).toBe("off");
    expect(await push.turnOnPush("a")).toEqual({ ok: true });
    expect(callApi).toHaveBeenCalledWith("/api/notifications/register-device", expect.objectContaining({ body: expect.objectContaining({ platform: "web" }) }));
    expect(push.pushState("a")).toBe("on");
    expect(showNotification).toHaveBeenCalledTimes(1);
  });

  it("stays off, with the server's words, when the server refuses", async () => {
    callApi.mockResolvedValue({ ok: false, error: "Notifications are not set up on the server yet" });
    const push = await load();
    expect(await push.turnOnPush("a")).toEqual({ ok: false, error: "Notifications are not set up on the server yet" });
    expect(push.pushState("a")).toBe("off");
  });

  it("says blocked when the person has said no", async () => {
    permission = "denied";
    const push = await load();
    expect(push.pushState("a")).toBe("blocked");
    expect((await push.turnOnPush("a")).ok).toBe(false);
    expect(subscribe).not.toHaveBeenCalled();
  });

  it("turns off", async () => {
    const push = await load();
    await push.turnOnPush("a");
    await push.turnOffPush();
    expect(subscription).toBeNull();
    expect(push.pushState("a")).toBe("off");
  });

  it("Sign out stops alerts, and the same person gets them back on signing in", async () => {
    const push = await load();
    await push.turnOnPush("a");
    await push.pausePush();
    expect(subscription).toBeNull();
    await push.keepPush("a");
    expect(subscription).not.toBeNull();
    expect(push.pushState("a")).toBe("on");
  });

  it("someone else signing in stops the last person's alerts", async () => {
    const push = await load();
    await push.turnOnPush("a");
    await push.keepPush("b");
    expect(subscription).toBeNull();
    expect(push.pushState("b")).toBe("off");
    await push.keepPush("a");
    expect(push.pushState("a")).toBe("off");
  });

  it("subscribes again when the server's key has changed", async () => {
    const push = await load();
    await push.turnOnPush("a");
    const old = (subscription = makeSub([9, 9, 9]));
    await push.keepPush("a");
    expect(old.unsubscribe).toHaveBeenCalled();
    expect(subscribe).toHaveBeenCalledTimes(2);
  });
});
