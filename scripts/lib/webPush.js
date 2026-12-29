/**
 * Push to phones that have the website on the home screen, for the daily jobs.
 * The app's own copy is src/lib/webPush.ts; keep the two alike.
 * Needs WEB_PUSH_PUBLIC_KEY, WEB_PUSH_PRIVATE_KEY and WEB_PUSH_SUBJECT (the
 * portal's https address); without them these phones are skipped.
 */
const TTL_SECONDS = 24 * 60 * 60;

/**
 * `phones`: rows of device_push_tokens with platform 'web'. `message`: the
 * fields of WebPushMessage in src/lib/webPush.ts, with `notificationId` when it
 * is about one saved notification. Never throws.
 */
async function sendWebPush(supabase, phones, message) {
  if (phones.length === 0) return;
  const publicKey = process.env.WEB_PUSH_PUBLIC_KEY;
  const privateKey = process.env.WEB_PUSH_PRIVATE_KEY;
  const subject = process.env.WEB_PUSH_SUBJECT;
  if (!publicKey || !privateKey || !subject) {
    console.warn("Web push keys not set: website phones get no push.");
    return;
  }

  try {
    const { sendNotification } = await import("web-push");
    const payload = JSON.stringify(message);
    const results = await Promise.allSettled(
      phones.map(async (phone) =>
        sendNotification(JSON.parse(phone.token), payload, {
          vapidDetails: { publicKey, privateKey, subject },
          TTL: TTL_SECONDS,
          urgency: "high",
          timeout: 10_000,
        }),
      ),
    );
    const failed = results.map((r, i) => ({ id: phones[i].id, status: r.reason?.statusCode, ok: r.status === "fulfilled" })).filter((r) => !r.ok);
    // 404 and 410 mean the phone turned notifications off or removed the website.
    const gone = failed.filter((r) => r.status === 404 || r.status === 410);
    if (gone.length > 0) await supabase.from("device_push_tokens").delete().in("id", gone.map((r) => r.id));
    if (failed.length > gone.length) console.error(`Web push failed for ${failed.length - gone.length} phone(s).`);
  } catch (err) {
    console.error("Web push failed:", err.message);
  }
}

module.exports = { sendWebPush };
