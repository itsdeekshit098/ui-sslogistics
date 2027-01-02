# 0050 — The phone draws its own opening and "No internet" screens

- **Status:** Accepted
- **Date:** 2027-01-01
- **Area:** `public/sw.js`, `public/opening.js`, `src/lib/backgroundFile.ts`, `src/context/AuthContext.tsx`, `src/hooks/usePageError.ts`

## Situation

The home-screen app still opened on an empty screen for some people. The iPhone's opening picture ([0028](0028-home-screen-app.md)) shows only on icons added after it existed and on screen sizes we listed; everyone else waited on our server with nothing to look at. With no internet there was nothing at all, and a weak signal sent signed-in people to sign-in saying their session had ended.

## Options considered

1. **Keep asking people to remove and add the icon again** — rejected: few will, and it does nothing for a weak signal.
2. **Keep pages on the phone** — rejected again, as in 0028: an old version, or another person's page, could show.
3. **The background file draws a plain logo screen itself** — chosen.

## Decision

- Any phone that opens the portal from its home screen gets `public/sw.js`, push or not. In the iPhone app (`/sw.js?home=1`) the first page is asked for at once and the logo shows until it has come; then the same answer is handed over, so the server is asked once. Android draws its own opening screen.
- The logo screen leaves **only once the page has come**. Leaving sooner, an iPhone never draws it (seen in the simulator, iOS 27.2).
- A page that can't be reached shows "No internet" with Try again, and reloads when the internet is back. After 10 seconds of waiting, the logo screen offers Try again too.
- No page or data is kept: the two screens are words and a logo inside the file.
- No answer to "who is signed in?" is not being signed out. The portal shows "Can't reach SS Logistics" and keeps the address. Only a 401 leads to sign-in.
- A page left open over a deploy, whose code files are gone, reloads by itself once.

## Consequences

- The file is added on the first visit, so the logo screen shows from the **second** opening after a deploy.
- iOS shows a moment of black while it starts the app, before it asks us for anything. No website can change that.
- The logo's place is set in three files that must agree: `opening.js`, `LaunchBoot` and `scripts/make-launch-images.mjs`, which also makes `openingLogo.js`.
- The address the phone registers must come from `registerBackgroundFile()`: a second address would replace the first.
