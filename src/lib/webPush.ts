import { sendNotification } from "web-push";
import { supabaseAdmin } from "@/lib/supabase";
import { logger } from "@/lib/logger";

/**
 * Push to phones that have the website on the home screen, over the browsers'
 * own Web Push standard (the Flutter app's push goes through Firebase, in
 * notifications.ts). scripts/lib/webPush.js does the same for the daily jobs.
 */

export interface WebPushSubscription {
  endpoint: string;
  keys: { p256dh: string; auth: string };
}

export interface WebPushMessage {
  title: string;
  body: string;
  linkPath?: string;
  /** Which icon the phone shows. The names are public/sw.js's own list; anything else is the logo. */
  kind?: "late" | "due" | "trip" | "paid" | "news";
  /** One per EMI, paper or trip: on Android a new alert with the same tag takes the old one's place. */
  tag?: string;
  /** Android's buttons, by name; their words are in public/sw.js. */
  buttons?: "emi" | "paper" | "list";
  /** What the first button opens, when that is not `linkPath`. */
  actionPath?: string;
  /** Takes the old alert's place without a sound. */
  silent?: boolean;
}

const MAX_SUBSCRIPTION_LENGTH = 2000;
const TIMEOUT_MS = 10_000;
/** A day: an alert older than that says nothing useful when the phone comes back on. */
const TTL_SECONDS = 24 * 60 * 60;

/**
 * The push services of the browsers people use. The server posts to whatever
 * address a phone registers, so only these are accepted.
 */
const PUSH_HOSTS = [/^fcm\.googleapis\.com$/, /^jmt17\.google\.com$/, /\.push\.apple\.com$/, /\.push\.services\.mozilla\.com$/, /\.notify\.windows\.com$/];

const KEY = /^[A-Za-z0-9_-]{10,200}={0,2}$/;

/** A browser's subscription from its JSON text, or null when it is not one we can send to. */
export function parseSubscription(text: unknown): WebPushSubscription | null {
  if (typeof text !== "string" || text.length > MAX_SUBSCRIPTION_LENGTH) return null;
  try {
    const { endpoint, keys } = JSON.parse(text) as Partial<WebPushSubscription>;
    if (typeof endpoint !== "string" || typeof keys?.p256dh !== "string" || typeof keys.auth !== "string") return null;
    const url = new URL(endpoint);
    if (url.protocol !== "https:" || url.port !== "" || url.username !== "") return null;
    if (!PUSH_HOSTS.some((host) => host.test(url.hostname))) return null;
    if (!KEY.test(keys.p256dh) || !KEY.test(keys.auth)) return null;
    return { endpoint, keys: { p256dh: keys.p256dh, auth: keys.auth } };
  } catch {
    return null;
  }
}

function vapidDetails() {
  const publicKey = process.env.NEXT_PUBLIC_WEB_PUSH_PUBLIC_KEY;
  const privateKey = process.env.WEB_PUSH_PRIVATE_KEY;
  // Who is sending, for the push service to reach: the portal's https address.
  const subject = process.env.WEB_PUSH_SUBJECT;
  return publicKey && privateKey && subject ? { publicKey, privateKey, subject } : null;
}

/** An iPhone, iPad or Mac: they show only the words, and can't replace an alert already on screen. */
export function isApplePhone(token: string): boolean {
  const endpoint = parseSubscription(token)?.endpoint;
  return !!endpoint && new URL(endpoint).hostname.endsWith(".push.apple.com");
}

const statusOf = (err: unknown) => (err as { statusCode?: number } | null)?.statusCode;
const isGone = (status?: number) => status === 404 || status === 410;
const isWorthRetrying = (status?: number) => status === undefined || status === 429 || status >= 500;

/** Sends each website phone its owner's message, and forgets the phones that no longer listen. Never throws. */
export async function sendWebPush(
  phones: { id: number; token: string; user_id: string }[],
  message: WebPushMessage | ((userId: string) => WebPushMessage),
  notificationIdsByUser: Record<string, string> = {},
): Promise<void> {
  if (phones.length === 0) return;
  const vapid = vapidDetails();
  if (!vapid) {
    logger.warn("Web push keys not set: website phones get no push");
    return;
  }

  const gone: number[] = [];
  const failed: string[] = [];

  await Promise.all(
    phones.map(async (phone) => {
      const subscription = parseSubscription(phone.token);
      if (!subscription) {
        gone.push(phone.id);
        return;
      }
      const payload = JSON.stringify({ ...(typeof message === "function" ? message(phone.user_id) : message), notificationId: notificationIdsByUser[phone.user_id] });
      for (let attempt = 0; ; attempt++) {
        try {
          await sendNotification(subscription, payload, {
            vapidDetails: vapid,
            TTL: TTL_SECONDS,
            urgency: "high",
            timeout: TIMEOUT_MS,
          });
          return;
        } catch (err: unknown) {
          const status = statusOf(err);
          if (isGone(status)) {
            gone.push(phone.id);
            return;
          }
          if (attempt > 0 || !isWorthRetrying(status)) {
            failed.push(String(status ?? "no answer"));
            return;
          }
          await new Promise((resolve) => setTimeout(resolve, 1000));
        }
      }
    }),
  );

  if (gone.length > 0) {
    const { error } = await supabaseAdmin.from("device_push_tokens").delete().in("id", gone);
    if (error) logger.error("Failed to remove old website push rows", { message: error.message });
  }
  // The address identifies a phone, so only the count and the statuses are logged.
  if (failed.length > 0) logger.error("Web push failed for some phones", { count: failed.length, statuses: failed.join(", ") });
}
