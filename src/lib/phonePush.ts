import { registerBackgroundFile } from "@/lib/backgroundFile";
import { callApi } from "@/lib/callApi";

/**
 * Push notifications on this phone, for the website on its home screen: asking
 * the browser, and telling the server where to send. The background file that
 * shows them is public/sw.js. See decision 0046.
 */

/** Set in the browser build; without it nothing about push is offered. */
const PUBLIC_KEY = process.env.NEXT_PUBLIC_WEB_PUSH_PUBLIC_KEY ?? "";

/** Whose alerts this phone gets: the person who turned them on here. */
const OWNER_KEY = "ss-push-user";

export type PushState = "unavailable" | "off" | "on" | "blocked";
export type PushResult = { ok: true } | { ok: false; error: string };

const listeners = new Set<() => void>();
const changed = () => listeners.forEach((l) => l());

export function subscribePushState(onChange: () => void) {
  listeners.add(onChange);
  // Permission can be changed in the phone's settings while the page is away.
  document.addEventListener("visibilitychange", onChange);
  return () => {
    listeners.delete(onChange);
    document.removeEventListener("visibilitychange", onChange);
  };
}

/** Whether push has been set up for this website at all. */
export const pushIsSetUp = () => PUBLIC_KEY !== "";

/** An iPhone has push only in the home-screen app: in a Safari tab PushManager is missing. */
function canPush() {
  return pushIsSetUp() && "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
}

function owner(): string | null {
  try {
    return localStorage.getItem(OWNER_KEY);
  } catch {
    return null;
  }
}

function setOwner(userId: string | null) {
  try {
    if (userId) localStorage.setItem(OWNER_KEY, userId);
    else localStorage.removeItem(OWNER_KEY);
  } catch {
    // Storage is off: push works until the page is opened again.
  }
}

export function pushState(userId: string): PushState {
  if (!canPush()) return "unavailable";
  if (Notification.permission === "denied") return "blocked";
  return Notification.permission === "granted" && owner() === userId ? "on" : "off";
}

function keyBytes(base64url: string): Uint8Array<ArrayBuffer> {
  const text = atob(base64url.replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(text, (c) => c.charCodeAt(0));
}

const sameBytes = (a: ArrayBuffer | null, b: Uint8Array) =>
  a !== null && a.byteLength === b.length && new Uint8Array(a).every((byte, i) => byte === b[i]);

/** Gets this browser's subscription (a new one if the server's key has changed) and sends it to the server. */
async function register(): Promise<PushResult> {
  await registerBackgroundFile();
  const registration = await navigator.serviceWorker.ready;
  const key = keyBytes(PUBLIC_KEY);
  let subscription = await registration.pushManager.getSubscription();
  if (subscription && !sameBytes(subscription.options.applicationServerKey, key)) {
    await subscription.unsubscribe();
    subscription = null;
  }
  subscription ??= await registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key });
  const result = await callApi("/api/notifications/register-device", {
    method: "POST",
    body: { platform: "web", token: JSON.stringify(subscription) },
    fallbackError: "Notifications could not be turned on",
  });
  return result.ok ? { ok: true } : { ok: false, error: result.error };
}

/** Stops the phone listening. The server drops its row the next time it sends and is told the phone is gone. */
async function unsubscribe() {
  if (!canPush()) return;
  const registration = await navigator.serviceWorker.getRegistration("/");
  await (await registration?.pushManager.getSubscription())?.unsubscribe();
}

/** Call straight from a tap: an iPhone only asks for permission then. */
export async function turnOnPush(userId: string): Promise<PushResult> {
  try {
    const permission = await Notification.requestPermission();
    if (permission !== "granted") {
      return { ok: false, error: permission === "denied" ? "" : "Allow notifications when the phone asks." };
    }
    const result = await register();
    if (!result.ok) return result;
    setOwner(userId);
    const registration = await navigator.serviceWorker.ready;
    await registration
      .showNotification("Notifications are on", { body: "Alerts will show here, even when SS Logistics is closed.", icon: "/icons/push/logo.png", badge: "/icons/push/badge.png" })
      .catch(() => undefined);
    return result;
  } catch {
    return { ok: false, error: "Notifications could not be turned on. Check the internet and try again." };
  } finally {
    changed();
  }
}

export async function turnOffPush(): Promise<PushResult> {
  try {
    await unsubscribe();
    setOwner(null);
    return { ok: true };
  } catch {
    return { ok: false, error: "Notifications could not be turned off. Try again." };
  } finally {
    changed();
  }
}

/**
 * Pressing Sign out stops alerts on this phone; they start again when the same
 * person signs back in. Being signed out after 15 idle minutes does not stop
 * them: alerts are most useful when nobody has the website open.
 */
export async function pausePush() {
  await unsubscribe().catch(() => undefined);
}

/** On opening the website: keeps the owner's phone registered, and stops the last person's alerts for anyone else. */
export async function keepPush(userId: string) {
  if (!canPush()) return;
  try {
    if (owner() !== userId) {
      await unsubscribe();
      setOwner(null);
    } else if (Notification.permission === "granted") {
      await register();
    }
  } catch {
    // The next opening tries again.
  } finally {
    changed();
  }
}
