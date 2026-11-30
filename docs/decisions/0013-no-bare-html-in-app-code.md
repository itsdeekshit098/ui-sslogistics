# 0013 — App code never writes a bare HTML element

- **Status:** Accepted
- **Date:** 2026-11-22
- **Area:** UI (`src/ui/components/` element primitives, `eslint.config.mjs`, every file in `src/app` and `src/components`)

## Situation

The library had components for the things that look like something (buttons, fields, cards, tables) but nothing for the plain structure around them, so feature screens still wrote about 1,900 bare elements: 981 `div`, 563 `span`, 140 `p`, 51 `button`, and headings, lists, links, labels, tables, images, inputs and SVG. That kept every screen one habit away from skipping the library, and there was no single place to add something that should apply to all of them (a hook for tests, a rule, a change of element).

## Options considered

1. **Leave layout `div`/`span` bare, replace only the interactive and visual elements.** Rejected: it is the line that has already been crossed 1,900 times, and "bare but only for layout" cannot be enforced by a linter.
2. **Styled primitives (a `Stack` with `gap` and `direction` props, a `Text` with `size` and `weight` props).** Rejected for now: it would mean rewriting 1,900 call sites' Tailwind classes into props, and every one of them is a chance to move a pixel. It can be added later, on top, one screen at a time.
3. **Primitives with no CSS, one per element, that take `className` as before.** Chosen.

## Decision

- Every HTML element used in app code has a library component. A component that is only an element carries no styles, only a `data-ui` hook, so swapping `<div className="…">` for `<Box className="…">` changes no pixel and no class order.
- Related elements share a folder: `Box` (div and the landmarks, plus `label`), `Text` (span and the inline elements), `Paragraph`, `Heading`, `LineBreak` and `Preformatted` in `text`, the lists in `list`, and so on. `Box`, `Text` and `List` take `as` for the element; `Heading` takes `level`, so a heading is chosen for the page outline and sized by its class.
- Where something already looks like something, the app uses that: `Button`, `Checkbox`, `Spinner`, `Table`, an icon from `@ui/icons`. Where the raw element was a deliberate unstyled one, it maps to the no-look version: `ButtonBase` (a clickable card or icon), `PlainTable…` (the attendance register's sticky-column grid), `NativeDateInput` (the transparent picker laid over the attendance and salaries headings, and the document date that saves as you type), `Svg…` (the home page's route art).
- `framer-motion`'s `motion.div` is a bare element too, so the library has `MotionBox` and friends built with `motion.create`.
- ESLint `react/forbid-elements` fails the build on a bare element outside `src/ui`, and each message names the component. `html` and `body` are the exception: Next.js requires them in the root layout and `global-error`.

## Consequences

- **Costs.** Every element now carries a `data-ui` attribute, a few bytes each. Three things were swapped for the library's own version and so look slightly different: the "Access Denied" symbol, the root page-load spinner, and the "Primary contact" checkbox. A DOM query for `div` still works, because a Box renders a `div`.
- **Easy now.** A rule or hook that should reach every screen has one place to go. Adding a new element means adding a component, which the lint message already asks for.
- **Not done.** Moving a screen onto the *styled* components (a `Stack`, a `Text` with a size) is still per-screen work; this change made it possible, not finished. The `Table` and `DataTable` pages that use `PlainTable…` could move to `Table` once their looks are reviewed. `Select` still wraps Radix.
