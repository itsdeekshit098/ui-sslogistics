# 0029 — The home-screen app colours the iPhone clock area with a thin fixed strip

- **Status:** Accepted
- **Date:** 2026-12-07
- **Area:** iPhone home-screen app. `src/app/layout.tsx` (`appleWebApp.statusBarStyle`), `src/app/layout.styled.ts` (`StatusTint`), `src/app/globals.css` (`--m-status-tint`).

## Situation

Opened from the iPhone home screen (0028), iOS 26/27 drew a frosted blur over the top of every page, behind the clock. WebKit only fills the status bar with a solid colour when it finds a full-width fixed element at the very top of the page.

## Options considered

1. **`statusBarStyle: "black-translucent"`** — rejected: with it iOS always blurs the top (WebKit bug 317153).
2. **Leave the blur** — rejected: it made the top of every page look broken.
3. **A thin fixed strip at the top that paints nothing** — chosen. It is 11px tall (over 10px, so WebKit reads its colour straight from CSS), sits above everything, takes no taps and draws nothing visible (`background-clip: text` with no text).

## Decision

`StatusTint` is always mounted at the top of the page. Its colour is `--m-status-tint`: the top bar's colour, or navy on Home (whose hero is navy). The admin pages' phone top bar sits on the page colour, so there it is `var(--background)` (amended 9 Dec 2026: it was the card colour, which drew a lighter band over the clock on every page but Home).

## Consequences

- The clock area matches the page's top. A new page whose top is not the top bar's colour sets `--m-status-tint` in `globals.css`.
- iOS reads `statusBarStyle` once, when the app is added to the home screen, so a change there needs the app removed and added again.

## Where it shows up

`src/app/layout.tsx`, `src/app/layout.styled.ts`, the `body:has([data-testid="admin-mobile-topbar"])` and `body:has([data-testid="mobile-dashboard"])` rules in `src/app/globals.css`.
