/* eslint-disable @typescript-eslint/no-require-imports */
/** Push to the Flutter app's phones, through Firebase, for the daily job. */
let messaging;

/** Firebase, or null without its key: the app then shows the notification only when opened. */
function firebase() {
  if (messaging !== undefined) return messaging;
  messaging = null;
  const account = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
  if (!account) {
    console.warn("FIREBASE_SERVICE_ACCOUNT_JSON not set: the Flutter app gets no push.");
    return messaging;
  }
  try {
    const { cert, initializeApp } = require("firebase-admin/app");
    initializeApp({ credential: cert(JSON.parse(account)) });
    messaging = require("firebase-admin/messaging").getMessaging();
  } catch (err) {
    console.error("Failed to initialize Firebase Admin SDK:", err.message);
  }
  return messaging;
}

const DEAD = ["messaging/registration-token-not-registered", "messaging/invalid-registration-token"];

/** Never throws. Firebase takes only text in `data`. */
async function sendFlutterPush(supabase, tokens, { title, body, data }) {
  if (tokens.length === 0 || !firebase()) return;
  const text = Object.fromEntries(Object.entries(data).filter(([, v]) => v !== null && v !== undefined).map(([k, v]) => [k, String(v)]));
  try {
    const { responses } = await firebase().sendEachForMulticast({ tokens, notification: { title, body }, data: text });
    const dead = tokens.filter((_, i) => !responses[i].success && DEAD.includes(responses[i].error?.code));
    if (dead.length > 0) await supabase.from("device_push_tokens").delete().in("token", dead);
  } catch (err) {
    console.error("Push send failed:", err.message);
  }
}

module.exports = { sendFlutterPush };
