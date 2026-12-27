/*
 * The website's background file (service worker). It does one job: show a push
 * notification, and open the right page when it is tapped. It caches nothing
 * and handles no page requests, so it can never serve an old version of the
 * site. Sent by src/lib/webPush.ts and scripts/lib/webPush.js. See decision 0046.
 */

/** A path on this site, or Home when it is missing or points anywhere else. */
function safePath(path) {
  return typeof path === "string" && /^\/(?![/\\])/.test(path) ? path : "/admin";
}

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

self.addEventListener("push", (event) => {
  let message = {};
  try {
    message = event.data?.json() ?? {};
  } catch {
    // Something must still be shown: iPhones stop push for a site that shows nothing.
  }
  event.waitUntil(
    self.registration.showNotification(message.title || "SS Logistics", {
      body: message.body || "",
      icon: "/icons/icon-192.png?v=2",
      data: { path: safePath(message.linkPath), id: message.notificationId ?? null },
    }),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const { path, id } = event.notification.data ?? {};
  event.waitUntil(Promise.all([openPage(safePath(path)), markRead(id)]));
});

/** Uses the window that is already open, if there is one. */
async function openPage(path) {
  const windows = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
  for (const client of windows) {
    try {
      await client.focus().catch(() => undefined);
      await client.navigate(path);
      return;
    } catch {
      // Not ours to move, or already closing: try the next one.
    }
  }
  await self.clients.openWindow(path);
}

/** Best effort: a signed-out phone is refused, and the bell keeps it unread. */
async function markRead(id) {
  if (!id) return;
  await fetch("/api/notifications/mark-read", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    credentials: "same-origin",
    body: JSON.stringify({ id }),
  }).catch(() => undefined);
}
