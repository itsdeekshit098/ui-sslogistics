# 0030 — Phone screens draw at the browser's own size again (replaces 0027)

- **Status:** Accepted
- **Date:** 2026-12-08
- **Area:** every web screen below 768px. `src/app/globals.css`, `src/ui/tokens/tokens.css` (the `--m-*` phone tokens), `src/ui/icons/`, `src/ui/mobile/`.

## Situation

The approved phone design (the canvas the user signed off) is drawn 1:1 at real phone widths, 320 to 430px: 16px field text, 64px rows, 44px tap targets, 15px body text. Under 0027's 80% root, every rem in it would have drawn at 80%, so a 64px row became 51px and a 44px target 35px, and the screens would not match the design.

## Options considered

1. **Keep 80% and divide the design's px by 12.8** — rejected: every size would carry an odd factor, and the result is the same pixels with more arithmetic.
2. **Drop the 80% root and write the design's px ÷ 16 as rem** — chosen.

## Decision

Below 768px the root font size is the browser's own (100%). Phone sizes are written in rem (px ÷ 16), from the `--m-*` tokens in `tokens.css` (`phone` and `phoneType` in `tokens.ts`); no component or screen writes a phone px size or a colour. Icons no longer restate their size on phones.

## Consequences

- Phone screens match the design pixel for pixel; desktop is unchanged (all 52 desktop screenshots identical).
- Everything on a phone is about 25% larger than under 0027. Every phone screenshot was re-taken.
- iPhone fields keep 16px text (the `globals.css` rule), now the same as the design's.
- The Flutter app uses the same sizes (15px body, 26px list titles, 64px rows).

## Where it shows up

`src/app/globals.css`, `src/ui/tokens/tokens.css`, `src/ui/tokens/tokens.ts`, `.claude/rules/phone-layout.md`.
