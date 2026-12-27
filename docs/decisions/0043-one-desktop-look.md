# 0043 — One desktop look, from one set of tokens

- **Status:** Accepted
- **Date:** 2026-12-25
- **Area:** every screen from 768px wide; `src/ui`, `src/lib/statusLabels.ts`, `src/lib/moduleIcons.ts`

## Situation

The phone has its own approved design (0026). The desktop kept the old one, with other corners, other words for the same status and other icons for the same page. A desktop design is now approved too, and it is built in ten stages, so for a while new and old screens sit side by side.

## Options considered

1. **Build each page to the design in its own files.** Quick to start, but the same button would be drawn in many places.
2. **A second set of desktop components.** Clean, but every fix would be made twice.
3. **Give the shared parts a desktop form from one set of tokens, then rebuild the pages stage by stage.**

## Decision

Option 3.

- Desktop colours, corners and type steps are the `--d-*` variables in `src/ui/tokens`, light and dark. Corners: 4px tick boxes, 6px buttons, fields, chips and labels, 8px small boxes, 10px cards and pop-ups. Only avatars and counts are round.
- They apply from 768px. Below that nothing may change by one pixel.
- Chips have two forms: a grid of equal tick boxes to pick many (`CheckboxGroup variant="boxes"`), and one row of 36px boxes to filter (`FilterChips`, `SegmentedControl`).
- Status words and colours are one list, `STATUS_LABELS`. Where the phone's approved word or colour differs, the entry has a `phone` part. A desktop page takes the new words when its own stage is built, so its filters and labels change together.
- A module has one icon, `MODULE_ICON`, the phone's, on both.
- On desktop a number plate is written as on the plate, with spaces, and never breaks across lines (`plateText`).

## Consequences

- Until the last stage, some desktop pages have the new parts in the old layout.
- The phone and the desktop say some things differently (a trip "Ended" on a phone is "To close" on desktop). The list shows each one.
- "Desktop pixels never change" in the older rules was about phone work. It is reworded when the last stage is done.

## Where it shows up

`src/ui/tokens/` · `src/lib/statusLabels.ts` · `src/lib/moduleIcons.ts` · `src/ui/utils/spacedPlate.ts` · `/admin/ui-library` (Desktop look, Status labels, Module icons)
