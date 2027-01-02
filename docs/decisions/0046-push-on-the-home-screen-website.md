# 0046 — The website on a phone's home screen can send push notifications

- **Status:** Accepted
- **Date:** 2026-12-27
- **Area:** `public/sw.js`, `src/lib/phonePush.ts`, `src/lib/webPush.ts`, `src/lib/notifications.ts`, `scripts/lib/webPush.js`, `src/components/pushNotifications/`, `sql/58`

## Situation

The portal opens full screen from a phone's home screen ([0028](0028-home-screen-app.md)), but its alerts showed only in the bell, while it was open. Only the Flutter app got push.

## Options considered

1. **Firebase in the browser** — rejected: the server already uses it, but its browser library adds about 70 packages, needs a web app set up in the Firebase console, and its token call is marked deprecated.
2. **The browsers' own Web Push standard** — chosen: nothing extra in the browser, one small server library (`web-push`), our own keys, and messages are encrypted from our server to the phone.

## Decision

- More has a **Notifications** card with Turn on / Turn off, for this phone only. It is hidden until the keys are set, where the browser can't do it (an iPhone's Safari tab: only the home-screen app can, from iOS 16.4), and for drivers, who are sent no alerts.
- The same alerts go out as to the Flutter app, to the same people.
- **Super admins get every alert admins get.** Vehicle, diesel, paper and trip alerts used to go to admin and staff only; `superadmin` is a role of its own, so a list naming `admin` does not reach them. `test/lib/alertRecipients.test.ts` checks this.
- `device_push_tokens` holds both kinds of phone: a website row has platform `web` and the browser's subscription as JSON. A sender must split by platform, or Firebase would be handed website rows it can't use.
- The server posts to the address a phone registers, so only the browsers' own push services are accepted.
- **Pressing Sign out stops alerts on that phone;** they return when the same person signs back in. Being signed out after 15 idle minutes does not stop them: push is for when nobody has the website open.
- Someone else signing in on that phone stops the last person's alerts, and they turn on their own.
- `public/sw.js` stores no pages, so it can never show an old version of the site. Since [0050](0050-the-phone-draws-its-own-opening-screen.md) it also draws the opening and "No internet" screens, and is added with or without push.

## Consequences

- An alert's words can show on the lock screen.
- A person who uses both the app and the website on one phone gets each alert twice. Turn one off.
- Three settings are needed on the server (`NEXT_PUBLIC_WEB_PUSH_PUBLIC_KEY`, `WEB_PUSH_PRIVATE_KEY`, `WEB_PUSH_SUBJECT`) and three GitHub secrets for the daily jobs (`WEB_PUSH_PUBLIC_KEY`, `WEB_PUSH_PRIVATE_KEY`, `WEB_PUSH_SUBJECT`). Make the keys once with `npx web-push generate-vapid-keys` and keep them: phones registered with old keys get nothing once the keys change.
- The daily jobs' push code and the app's are separate copies; change both together.
