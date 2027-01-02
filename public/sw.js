/*
 * The website's background file (service worker). It shows a push notification
 * and opens the right page when it is tapped; opening.js adds the logo while
 * the iPhone app opens and a "No internet" screen. It keeps no page, so it can
 * never serve an old version of the site. Registered by src/lib/backgroundFile.ts;
 * alerts are sent by src/lib/webPush.ts and scripts/lib/webPush.js. See
 * decisions 0046, 0049 and 0050.
 */
importScripts("/openingLogo.js", "/opening.js");

/** The only pictures an alert can show: a message names one and never sends an address. */
const ICONS = {
  late: "/icons/push/late.png",
  due: "/icons/push/due.png",
  trip: "/icons/push/trip.png",
  paid: "/icons/push/paid.png",
};
const LOGO = "/icons/push/logo.png";
/** The small white S at the top of an Android phone. */
const BADGE = "/icons/push/badge.png";

/** Android's buttons. "act" opens the job's own page; it never does the job. iPhones show none. */
const BUTTONS = {
  emi: [
    { action: "act", title: "Mark paid" },
    { action: "open", title: "See loan" },
  ],
  paper: [{ action: "act", title: "Add new paper" }],
  list: [{ action: "open", title: "See all" }],
};

const pick = (list, name) => (Object.hasOwn(list, name) ? list[name] : undefined);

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
  const tag = typeof message.tag === "string" && message.tag ? message.tag : undefined;
  const silent = message.silent === true;
  const path = safePath(message.linkPath);
  event.waitUntil(
    self.registration.showNotification(message.title || "SS Logistics", {
      body: message.body || "",
      icon: pick(ICONS, message.kind) ?? LOGO,
      badge: BADGE,
      actions: pick(BUTTONS, message.buttons) ?? [],
      // One alert for one thing. A new one still makes a sound, unless it is silent.
      ...(tag ? { tag, renotify: !silent } : {}),
      ...(silent ? { silent: true } : {}),
      data: { path, actionPath: message.actionPath ? safePath(message.actionPath) : path, id: message.notificationId ?? null },
    }),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const { path, actionPath, id } = event.notification.data ?? {};
  event.waitUntil(Promise.all([openPage(safePath(event.action === "act" ? actionPath : path)), markRead(id)]));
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
