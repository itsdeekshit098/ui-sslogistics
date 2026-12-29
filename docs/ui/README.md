# The UI library (`src/ui`)

The shared components of the portal, as one in-house library. Why it exists and what was rejected: [decision 0009](../decisions/0009-in-house-ui-library.md). This page is how to use it and how to add to it.

## Where things are

```
src/ui/
  components/<name>/      one folder per component: name.tsx, name.styles.ts, name.types.ts,
                          optional name.utils.ts, index.ts (the only importable file)
  mobile/<name>/          phone-only parts (decision 0033): BottomBar, ListRow, SectionCard, TileGrid,
                          StatTiles, HeroHeader, SearchLauncher, SummaryCard, IconTile, ActionBar
  patterns/<name>/        compositions of components: DataTable, PageHeader, StatCard, EmptyState,
                          ErrorState, FilterDrawer, ConfirmModal, PageSkeleton, EnterpriseTable,
                          CardListSkeleton, FeedSkeleton (each its own folder)
  icons/                  93 icons from one factory (createIcon)
  hooks/                  useControllableState, useOutsideClick, useEscapeKey, usePopoverPosition,
                          useIsMobile, useScrollFade
  styles/                 mixins.ts (text, onPhone, onSm, onDesktop, locked…), tone.ts, segment.ts,
                          registry.tsx (styled-components SSR)
  tokens/                 tokens.css (the CSS variables), tokens.ts, media.ts, keyframes.ts
  utils/                  composeRefs, formatCurrency
test/ui/                  mirrors src/ui
```

Import a component from its folder, never a file inside it (lint enforces this outside `src/ui`):

```ts
import { Button } from "@ui/components/button";
import { DataTable, type ColumnDef } from "@ui/patterns/dataTable";
import { PlusIcon } from "@ui/icons";
import { ListRow } from "@ui/mobile/listRow";
```

`src/ui` may not import app code (`@/…`); a value the library needs from the app is passed in as a prop (the date pickers take `today`, so the library never reads the clock for a business day).

## What is in it

| Need | Use |
|---|---|
| Buttons, badges, cards, text fields, labels | `Button` (icons, icon-only, full width, loading), `Badge`, `Card…`, `Input` (prefix, suffix, icons, clear button, loading), `Textarea`, `Label` |
| A password field with show/hide | `PasswordInput` |
| The button that opens a list's filters | `FilterButton` (pattern) |
| Previous / next around a month or day | `PeriodStepper` (pattern) |
| A labelled field with hint and error (replaces `fieldGroup`/`fieldLabel`) | `FormField` (+ `FormGrid` for columns) |
| A number / an amount in rupees | `NumberInput`, `MoneyInput` (no `1e20`, ≤ 2 decimals, never silently altered; `MoneyInput` shows Indian commas, its value stays a plain number) |
| A date / a month | `DatePicker`, `MonthPicker` (`YYYY-MM-DD` / `YYYY-MM` strings, no time zones; pass `today`) |
| One of a list | `Select` (Radix), `Combobox` (searchable; server search, groups, disabled options, highlighted matches), `SegmentedControl` (filters a list; on a phone the selected card slides), `Tabs` (switches panels; spread `tabPanelProps` on the panel; counts, tones, link tabs, scroll buttons) |
| Yes/no, or one of a few | `Checkbox`, `Switch`, `RadioGroup` |
| A menu of actions ("⋯") | `Menu` (a bottom sheet on phones) · anchored panels: `Popover` (`alignTo` lines it up with another element) |
| Overlays | `Modal` (give it `title`, `primaryAction`, `secondaryAction`, `size`, `tone`, `busy` and it builds its own layout; or compose `ModalContent`/`ModalHeader`/… and give `ModalFooter` its `primaryAction` and `secondaryAction`), `ConfirmModal` (give it `phone` for the record card and plain words a phone shows), `BottomSheet`, `FilterDrawer`, `Tooltip`. On a phone the first four are sheets that share one motion (`styles/sheetMotion.ts`): they rise, slide away on close and can be pulled down by the top edge |
| Pick several from a list | `MultiSelect`; for a few visible choices, `CheckboxGroup` (`variant="boxes"`: equal boxes in a grid, each with a tick box) |
| Sections that open and close | `Accordion` / `AccordionItem` |
| Messages | `Alert` (inline; `scrollIntoView` for an error under a tall form), `ToastProvider` (mounted in the admin layout; a `Modal` with something typed or picked in it asks before a stray click or Escape discards it, and brings the first wrong field into view after a refused save) + `useOptionalToast()` / `useToast()` (transient) |
| Status | `Chip` (filter/tag, removable), `Badge`, `Avatar`, `StatusDot` (a dot and a word), `Highlight` (marks the part of a text a search matched), `TruncatedText` (one line ending in "…", the whole text in a tooltip when cut off) |
| Lists and tables | `DataTable` (cards on phones; the everyday list), `EnterpriseTable` (the list and data grid: selection, expansion, pinned columns, resizing, editing, reordering, server paging, row actions, phone cards), `ListTable` (`DataTable`'s props on the grid; what most list screens use), `Table…`, `Pagination` |
| Loading / empty / error | `Spinner`, `Skeleton` (the one loading block; every placeholder is built from it), `PageSkeleton`, `LoadingOverlay`, `EmptyState`, `ErrorState` |
| A form that could not be saved | `FormNotice` ("2 things need fixing…", or a failed save with Try again) |
| A desktop list in one card: chips or tabs, search, table, foot, pages | `ListCard` with `ListBar`, `ListSearch`, `ListFoot`, `ListPager` |
| Two lines in a cell; the underlined name that opens a record | `TwoLine`, `NameLink` |
| The ⋯ at the end of a desktop row | `RowMenu` (in a `RowEnd` when a button sits beside it) |
| Facts, sums or one record in a panel or a form | `FactList`, `FigureBox`, `FigureBar`, `RecordBox` (from `recordParts`) |
| Copy a phone or account number | `CopyButton` |
| A coloured icon at the start of a line | `IconBox` on desktop, `IconTile` on a phone |
| Page chrome | `PageHeader`, `PageContainer`, `Panel`, `StatCard` + `StatStrip` (`loading` keeps the card and puts a placeholder where the value goes; use it for any summary being fetched), `FloatingActionButton` |
| Phone screens (below 768px only; decision 0033) | `BottomBar` (tabs, red counts, a raised centre action), `ListRow` (one record in a card of rows: icon, up to three lines, amount, badge, call button, side actions; `variant` `default` / `menu` / `bare`; `selected` makes it one choice of a list), `SectionCard` (a titled block: `list`, `inset` or `raised`), `TileGrid` (module tiles with counts), `StatTiles` (Home's Today figures), `HeroHeader` + `HeroBrand` + `HeroOverlap` (Home's navy header), `SearchLauncher` (a search-looking button that opens Search), `SummaryCard` (one big figure and a few small ones), `IconTile` (the tinted square), `ActionBar` (unsaved work, above the bottom bar), `DateRangeField` (a first and last day in one field, chosen in one `RangeCalendar`) |
| A plain element, no look of its own (structure around the things above) | `Box` (`div`; `as` for `section`, `header`, `footer`, `nav`, `main`, `aside`, `article`, `fieldset`, `figure`, `label`) · `Text` (`span`; `as` for `strong`, `em`, `mark`, `small`, `code`) · `Paragraph` · `Heading level={1–6}` · `LineBreak` · `Preformatted` · `List` / `ListItem` · `DescriptionList` / `DescriptionTerm` / `DescriptionDetails` · `Anchor` · `Image` · `Form` · `ButtonBase` · `FileInput` · `NativeDateInput` · `PlainTable…` · `Frame` · `Disclosure` / `DisclosureSummary` · `Svg…` · `MotionBox`, `MotionText`, `MotionButton`, `MotionAnchor`, `MotionSvgPath` |

### No bare HTML in app code

Nothing outside `src/ui` writes `<div>`, `<span>`, `<button>`, `<p>`, `<h2>`, `<ul>`, `<a>`, `<input>`, `<table>`, `<svg>`… ESLint (`react/forbid-elements`) rejects them and names the replacement. The element primitives above have no CSS, so `<Box className="flex gap-2">` is exactly the `div` it replaced; they exist so there is one place that writes each element. Pick by meaning: a look-alike control is `Button` / `Input` / `Checkbox`; a clickable thing drawn by its caller is `ButtonBase`; a link out of the app is `Anchor` (in-app links stay `next/link`). If nothing fits, add a component here rather than an exception. `html` and `body` stay in the root layout and `global-error` (Next.js needs them). Why: [decision 0013](../decisions/0013-no-bare-html-in-app-code.md).

## Looking at them: `/admin/ui-library`

A page in the app (admin and superadmin) that shows each component live: the list on the left, the component with dummy data in the middle and its options on the right. Change an option and the component and its code change. It is built from `src/components/uiGallery/`, and a story there is one component: its options, a live preview, and the code. Phone parts (the Phone group) and the components with a phone look (Button, Badge, Segmented control, Bottom sheet) are also drawn in a frame of `/admin/ui-library/frame` at 320, 360, 393 or 430px, light or dark, so the real phone media queries apply. **A new component needs a story** (a test fails otherwise, unless it is listed as exempt, with a reason, in `test/components/uiGallery/uiGallery.test.tsx`).

## Shared lists beside the library

These belong to the app, so they live in `src/lib`, and both the phone and the desktop read them:

- `statusLabels.ts`: every status word and its colour. `statusLabel(kind, state, { phone })` gives the phone's own word where it differs.
- `moduleIcons.ts`: one icon for each module, used by the menu, the bottom bar, Search and Add.

For a number plate use `plateText` (`@ui/utils/spacedPlate`) on desktop: it adds the spaces and never breaks across lines.

## How a component is styled

- Styles live **only** in `name.styles.ts`, as styled-components wrapped in `@layer ui { … }`. Colours, radii and spacing come from `tokens.ts` (`color.primary` is `var(--primary)`), so light/dark and the phone overrides work with no JavaScript theme. Raw hex values and magic pixel numbers are a review comment.
- **Phone rules** use `onPhone(css\`…\`)` (below 768px), `onSm`, `onDesktop`. A phone-only edit must not change the desktop, and a desktop-only edit must not change the phone; check both with `npm run visual:compare`. Phone sizes come from the `--m-*` tokens (`phone` and `phoneType` in `tokens.ts`; `phoneText(step)` sets a type step's size, line height and weight together). Phones draw at the browser's own size, so a design px is px ÷ 16 rem (decision 0030, which replaced the 80% root of 0027). `media.smallPhone` (<360px) and `media.tinyPhone` (<340px) are for the narrowest phones.
- **Desktop rules** use `onDesktop(css\`…\`)` (768px and up) with the `--d-*` tokens, `desktop` and `desktopType` in `tokens.ts`; `desktopText(step)` sets a type step. Corners: 4px tick boxes, 6px buttons, fields, chips and labels, 8px small boxes, 10px cards and pop-ups. See [decision 0043](../decisions/0043-one-desktop-look.md).
- **No inline styles.** A value that changes continuously (a tooltip's position, a progress width) is set as CSS custom properties with `.attrs` in the styles file; nothing else.
- **`locked(css…)`** is for a rule a caller's class must not change (the old inline styles). Use it sparingly; it is for keeping an existing behaviour, not for new components.
- **`data-ui="name"`** on a component's root is its stable hook for global rules and tests. Existing `data-testid`s never change.
- ESLint (`eslint.config.mjs`) rejects `style=`, class-name strings and app imports anywhere in `src/ui`.

### Feature styles beat the library

A screen's own styled-components are unlayered CSS, and the library's rules are in `@layer ui`, so an unlayered rule always wins: `styled(Button)` with `width: 100%` overrides the button's own width, with no specificity tricks. A caller can still pass a plain `className` to a library component, but for a look use a styled wrapper. `DataTable` takes `css` fragments for rows (`rowCss`) and columns (`css`) instead of class strings.

Two details from the Tailwind years that still matter: `font-size` and `line-height` travel together, so a styled `font-size` on a component that fixes its own line height should set both (`text()` and `setLeading()` in `styles/mixins.ts`); and the old `--tw-*` custom properties (rings, shadows) are registered in `src/app/registeredProperties.css`, which is why `box-shadow: var(--tw-ring-shadow)` in compiled rules still works.

## API conventions

- **Options before new components.** A variation of an existing control is an option on it, not a new component: `Button` takes `icon`, `trailingIcon`, `hiddenLabel`, `fullWidth`, `loading`; `Tooltip` takes `placement` (12 spots), `appearance`, `trigger`, `open`, `interactive`; `Combobox` takes `onSearch`, `filter`, `minChars`, `maxOptions`, `highlightMatches`, `getOptionGroup`, `getOptionDisabled`, `renderOption`, `loading`; `Input` takes `prefix`, `suffix`, `icon`, `clearable`, `loading`, `fieldSize` (a search box is `icon` + `clearable`, not a hand-placed magnifier); `Button` also takes `href`; `Chip`, `Alert` and toasts take icons, sizes and positions. The options were referenced from elsewhere and use our names ([decision 0019](../decisions/0019-component-options-from-a-reference.md)). Every one defaults to the old behaviour.
- **New components** use `tone` (what it means: `neutral | primary | info | success | warning | danger`, from `styles/tone.ts`), `variant` (how it is drawn) and `size` (`sm | md | lg`). Button and Badge keep their original variant names for now.
- **Controlled and uncontrolled:** `value` / `defaultValue` / `onValueChange` (and `checked` / `onCheckedChange`) through `useControllableState`.
- Refs are forwarded; rest props go to the root; `className` is for outer layout only.
- Accessibility follows the WAI-ARIA pattern for the component (focus return on overlays, roving focus in menus and the calendar, `aria-describedby` from `FormField`). Danger and warning messages use `role="alert"`.

## Testing a component

- Behaviour and ARIA with Testing Library; **CSS with `styleOf(el, { state, media })`** from `@test/uiStyles`, which reads the generated rules inside `@layer ui` (jest-styled-components cannot). `isInUiLayer` and `hasLockedRule` check the layering.
- **Screenshots:** `npm run visual:baseline` before a change, `npm run visual:compare` after. It compares four projects (phone and desktop, light and dark) pixel for pixel, including open overlays. It runs against the dev server with mock auth; production disables mock auth, so a production comparison covers only the public pages (`/`, `/login`, `/privacy`, `/unauthorized`). See `e2e-visual/README.md` for baselining against another commit.
- When a screenshot differs by a pixel or two, dump the computed styles of the element in both builds and diff them; the cause was a line height, a dropped negative margin or a missing `text()` every time.

## Adding a component

1. A folder in `components/` (primitive) or `patterns/` (composition), with the five files above.
2. Style it in `@layer ui` from tokens; phone rules through `onPhone`; give the root a `data-ui`.
3. Export it, named, from `index.ts` (and from nowhere else).
4. A test in `test/ui/` for behaviour, keyboard, ARIA and CSS. Add a screenshot shot to `e2e-visual/capture.spec.ts` if it has an open state no shot shows.
5. Add it to the table above and a line to `src/ui/CHANGELOG.md`.

## Status

| Done | Left |
|---|---|
| All 31 existing components moved and restyled; 14 new components; tokens, hooks, tone vocabulary; lint boundary; 120-shot visual suite; 2,262 unit tests | **Feature screens still use native `type="date"`/`"month"`/`"number"` inputs (the money modules are done; the rest of the 46, 7 and 53), hand-built menus and message blocks, `fieldGroup`/`fieldLabel` (17 files) and 68 icon `style=` props.** Moving each module onto the new components is its own change, with a live pass on the money modules. |
| Loans (New/Edit Loan, Record Payment, EMI calendar month) moved onto `FormField`, `MoneyInput`, `NumberInput`, `DatePicker`, `MonthPicker`, `Alert`; driven in a real browser | Fundings, clients and salaries (every money form) moved the same way. The phone salaries header opens `MonthCalendar` from its own title, keeping the Flutter-style header. | The other modules (attendance, trips, diesel, repairs, warranty, vehicles, diesel pages) are next. |
| Select restyled | `Select` still wraps Radix (`@radix-ui/react-select`) for its listbox behaviour; replacing it needs the Combobox listbox engine. |
| Button/Badge restyled, `tone` on new components | Re-express Button/Badge variants as `variant` + `tone` (about 100 call sites, codemod-able). |
| `.ss-modal-*`, `.ss-fab`, `.ss-filter-panel` moved into their components | `.ss-panel` (16 files) and `.ss-stat-strip` are still page-level classes in `globals.css`; `Panel`, `StatStrip` and `RadioGroup` now exist and the pages move onto them in the page-migration step; `FileInput` is not built. |
