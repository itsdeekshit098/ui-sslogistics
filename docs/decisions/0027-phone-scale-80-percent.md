# 0027 — Phone screens draw at 80% of the browser's size

- **Status:** Superseded by [0030](0030-phone-scale-drawn-at-full-size.md)
- **Date:** 2026-12-06
- **Area:** every web screen below 768px. `src/app/globals.css` (root font size and the iPhone field rule), `src/ui/icons/icon.styles.ts`, `src/ui/icons/createIcon.tsx`. The Flutter app follows when it gets the phone design.

## Situation

At 390px the phone screens used desktop-sized text (16px body, 18–20px titles), icons and spacing. Cards held three or four lines each, and a Trips card took most of the screen. The user compared the screens at 100% and 80% browser zoom and chose the 80% look as the phone size: smaller letters and icons, with more on screen.

## Options considered

1. **`zoom: 0.8` on the page** — rejected: it also shrinks `100dvh`, so the page and sheets stop short of the screen bottom, and the popover and combobox code that measures in screen pixels would place menus wrongly.
2. **Change each phone size by hand** — rejected: hundreds of sizes, and new screens would come back at full size.
3. **A root font size of 80% below 768px** — chosen. Almost everything is sized in rem, so it all scales together; icons restate their px size in rem on phones; the few px font sizes and phone dimensions were rewritten in rem (identical on desktop).

## Decision

Below 768px `html { font-size: 80% }`. Phone sizes are written in rem, never px. Icons from `createIcon` draw at size ÷ 16 rem on a phone. Borders, shadows and corner radii stay in px.

## Consequences

- 16px text is 12.8px on a phone; buttons, bars and tap targets are 80% of what they were (a 44px target is about 35px). This is the user's choice of density over the usual 44px touch size.
- iPhone Safari zooms into any field whose text is under 16px, so on iOS (detected with `@supports (-webkit-touch-callout: none)`) fields keep 16px text. On an iPhone, typed text in a field is a little larger than the labels around it; other browsers show 12.8px.
- A new phone style written in px will not shrink; write it in rem.
- Desktop pixels are unchanged (all 52 desktop screenshots identical); every phone screenshot was re-taken.
- The Flutter app sets its sizes by hand in each widget, so it is not scaled yet; its phone redesign should use the 80% sizes (body about 12px instead of 15).

## Where it shows up

[phone-layout rule](../../.claude/rules/phone-layout.md), [CHANGELOG](../CHANGELOG.md).
