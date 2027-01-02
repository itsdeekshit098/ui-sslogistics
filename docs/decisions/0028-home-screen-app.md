# 0028 — The portal can be put on a phone's home screen and opens full screen from there

- **Status:** Accepted
- **Date:** 2026-12-07
- **Area:** phone layout (`src/app/manifest.ts`, `src/app/layout.tsx`, `src/components/installApp/`, the Menu screen, `MAINTENANCE_EXEMPT_PATHS`)

## Situation

Opened in a phone browser, the portal sits under the browser's address bar and buttons. Other sites open full screen, with no browser bar, once they are on the home screen. A page cannot make itself full screen in an ordinary browser tab (iPhone Safari has no full-screen API for pages at all), so the only route is the home screen.

## Options considered

1. **Fullscreen API on a tap** — rejected: not available on iPhone, and the browser drops out of full screen on every page change or scroll gesture.
2. **A manifest only** — Chrome then offers its own install banner, but an iPhone user is never told how to add it.
3. **A manifest, iPhone tags, and an entry in the Menu screen** — chosen.
4. **A banner on Home** — rejected: Home holds only the module tiles ([0026](0026-phone-redesign.md)).

## Decision

`app/manifest.ts` declares the portal as a standalone app that starts on `/admin`, with icons made from the SS logo (`public/icons/`). They are the Flutter app's icon (`mobile_sslogistics/ios/Runner/Assets.xcassets/AppIcon.appiconset/Icon-App-1024x1024@1x.png`) resized: a solid navy square, because an iPhone puts white behind a see-through icon and the logo then looks small. The icon links carry `?v=N`; raise it when the picture changes, since an iPhone keeps an icon it has already fetched. `appleWebApp` in the root layout does the same for iPhone. The Menu screen shows "Install app" with an Install button when Chrome reports it can install, and on an iPhone shows "Open full screen" with the Share → Add to Home Screen steps. Neither shows once the portal runs from the home screen.

**Opening (added 27 Dec 2026).** An iPhone shows a blank screen from the tap until the server's first reply, unless the page names a picture of exactly that screen's size. `src/app/launchScreens.json` lists the sizes and `scripts/make-launch-images.mjs` draws them into `public/icons/launch/`: the logo on the icon's navy, one set for light and dark, since Home opens navy in both. `LaunchBoot`, the page's own loading screen, repeats the same picture on a phone, so opening looks like one step. The pictures hide the wait; the middleware also shortens it by asking for the session and for maintenance mode at the same time. Keeping pages on the phone (a service worker cache) was not done: it could show an old version, or another person's page. Icons added before the picture existed, and a weak or missing signal, are covered since 1 Jan 2027 by a logo screen the phone draws itself ([0050](0050-the-phone-draws-its-own-opening-screen.md)).

## Consequences

- A new iPhone size opens blank until it is added to `launchScreens.json` and the script is run. The icon must be removed and added again on an iPhone for new pictures to show.

- From the home-screen icon there is no address bar and no browser Back. Every phone page already has its own way back (a record page's back link, which falls back to its list when there is no history, and the bottom bar), so no screen depends on the browser's Back.
- On an iPhone the home-screen app keeps its own sign-in, apart from Safari. Signing in there ends the Safari session, the same as signing in on another device.
- No service worker (one was added later for push only, [0046](0046-push-on-the-home-screen-website.md); it stores no pages): the portal does not work offline, and Chrome no longer requires one to install.
- `/manifest.webmanifest` is exempt from maintenance mode, so the icon keeps working while maintenance is on.
- A download is a trap in the iPhone home-screen app: a link with `download`, or a saved blob, opens the file over the whole app with no Back, Share or Done, and the person has to close the app. So there, every download goes to the share sheet instead (Save to Files, WhatsApp, Open in…), and closing the sheet comes back to the page: `saveBlob` in `src/lib/saveFile.ts` for files the app builds (CSV exports, the photos zip), and a click listener from the root layout for every `<a download>` (vehicle documents, attachments). That listener catches the click on its way down (capture phase, on the window), because a dialog stops clicks inside it from bubbling and a bubbling listener never heard the Download in a document preview. A browser tab, Android and the desktop still download as before; on Android the file's temporary link is kept for a minute after the click, since Chrome reads it after the click returns. `test/components/phoneDownloads/` presses every Download in the app (vehicle document preview, attachment row and preview, photos zip, CSV exports) as the iPhone and the Android home-screen app; a new download place belongs in that test. There is never a plain download there, not even as a fallback. iOS only opens the share sheet straight after a tap, and fetching the file first can use that tap up (it did on a real iPhone, and the old fallback to the download left the person stuck). So when the sheet is refused, a "File ready" dialog (`SaveFilePrompt`, mounted from the root layout) asks again: its Save or share button is a fresh tap that iOS accepts. On a phone that cannot share files at all, the dialog says to open the portal in Safari instead.
- This is web only. The Flutter app is already a native app.

## Where it shows up

- [src/app/manifest.ts](../../src/app/manifest.ts), [src/app/layout.tsx](../../src/app/layout.tsx)
- [src/lib/saveFile.ts](../../src/lib/saveFile.ts) (downloads in the iPhone home-screen app), used by `downloadFile` in [callApi.ts](../../src/lib/callApi.ts), the attachments zip, and installed by `installApp.tsx`
- [src/components/installApp/](../../src/components/installApp/), used in [mobileDrawer.tsx](../../src/components/layout/mobileDrawer/mobileDrawer.tsx)
- Tests: `test/components/installApp/`, `test/lib/saveFile.test.ts`, `test/app/manifest.test.ts`, `e2e/features/smoke/mobile-layout.spec.ts`
