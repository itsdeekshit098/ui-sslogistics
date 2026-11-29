# 0012 — The library's palette, corners and restraint

- **Status:** Accepted (look to be reviewed in the gallery before pages move onto it)
- **Date:** 2026-11-22
- **Area:** UI (`src/ui/tokens/`, every `*.styles.ts`)

## Situation

The library was consistent in structure but not in values: 15 font sizes, 5 weights up to 800, four hand-written shadows beside the token scale, a purple-indigo gradient with a glow on the page-load bar, a fixed red in the confirm dialog that ignored dark mode, uppercase tracked column headers, and card shadows on top of card borders. Light mode used a near-white canvas and dark mode had borders that barely cleared 1.6:1. Nothing was broken; it read as assembled rather than designed.

## Options considered

1. **Leave the values, restyle with a skin.** Rejected: the inconsistency is in the numbers, not the look.
2. **A new brand (new accent, new type).** Rejected: the navy shell, the blue primary and the Flutter phone design are the product's identity and the phone app mirrors them.
3. **Tighten the existing identity.** Chosen.

## Decision

- **Colour.** One neutral ramp tinted toward the navy (hue 218), in both themes, so surfaces, borders and text come from one family. Light: canvas `hsl(218 22% 96%)`, white cards, 1px borders. Dark: canvas `hsl(218 32% 8.5%)` (not black), cards and popovers a lightness step up. One accent, the blue primary (`hsl(221 83% 47%)` light, `hsl(217 91% 66%)` dark, with dark text on it), used for the main action and focus. The semantic pairs (success, warning, danger, info; solid and subtle) are re-derived for both themes; info is a cyan-teal (`hsl(197 90% 30%)` light, `hsl(192 78% 52%)` dark) so it is never mistaken for the blue action colour. Every text pair clears 4.5:1 and the field border clears 3:1 in both themes (checked with a script; the table is in the pull request).
- **Corners.** 8px for surfaces (cards, panels, dialogs), 6px for controls (buttons, fields, menu items), 4px for badges. Pills only for avatars, switches and radio buttons. Phone shapes (12/16/20) are unchanged, to match Flutter.
- **Elevation.** Cards have a border and no shadow. One shadow for things that float (menus, popovers, tooltips) and one for dialogs and drawers. No coloured shadows or glows.
- **Type.** Inter stays. Sizes 12/13/14/16/20/24/32 plus two named phone sizes (15 and 17) that the Flutter app uses. Weights 400/500/600; nothing is heavier. Column headers and stat labels are sentence case, no tracking. Digits are tabular in tables and money.
- **Motion.** 120ms for hover, focus and press; 180ms for open and close; one ease-out curve; a button press steps down 2%. The page-load bar is a solid line.

## Consequences

- **Costs.** Every screen changes slightly in colour and edge treatment, so all 120 visual baselines must be re-captured. Phone weights drop from 700/800 to 600, a small step away from the Flutter app. Header labels lose their uppercase.
- **Easy now.** Changing a colour or radius is a one-line change in `tokens.css`; a new component cannot introduce a raw value (the audit found 28 in the library, 0 remain apart from `tokens.*`).
- **Done in pages so far:** the public navbar and footer, the admin dashboard (desktop cards), the activity log, the notification bell, the diesel warnings, the Sessions page, the desktop sidebar's text, the attendance month fields, and the date, amount and number fields of the repair, part, warranty-part, trip-booking and external-trip forms. Raw hex colours in those pages became tokens, weights above 600 became 600, and `transition: all` became named properties. The money modules were already on the library.
- **Checked live:** the new-booking form (picker, amount field, the past-date warning, both themes) and the trips e2e specs. The repair and part forms are converted the same way but were only type-checked and unit-tested, not driven by hand; they are in the "not yet covered live" list in `live-testing.md`.
- **Not done.** About 600 inline `style={}` props in those forms and pages still carry layout (they use tokens, not raw values); the attendance day field keeps its native date input on purpose (the phone's own picker is the better control there); the shift toggles are custom buttons; the public home page keeps its original design (a flatter rewrite was tried and not wanted); the phone dashboard keeps Flutter's per-module colours; the phone drawer keeps its uppercase section labels, to match Flutter.
