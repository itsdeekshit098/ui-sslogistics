# UI library changelog

Changes to `src/ui`, newest first. What a user sees is in [docs/CHANGELOG.md](../../docs/CHANGELOG.md); how to use the library is in [docs/ui/README.md](../../docs/ui/README.md).

## 2026-12-29 — Notifications

- **Added:** `DaysTile` in `mobile`: how many days late something is, or how many are left, at the start of a row. `CheckCheckIcon`.

## 2026-12-25 — The desktop look

From 768px only; phones do not change by a pixel. See [decision 0043](../../docs/decisions/0043-one-desktop-look.md).

- **Added:** the `--d-*` tokens, `desktop` and `desktopType` in `tokens.ts`, and the `desktopText(step)` mixin.
- **Added:** `variant="boxes"` and `instruction` on `CheckboxGroup`; `facts` on `ConfirmModal`; `neutral-subtle` on `Badge`; `CopyIcon` and `BanIcon`; `spacedPlate` and `plateText` in `utils/spacedPlate`.
- **Changed:** buttons, fields, chips, badges, tabs, menus, tables, cards, pop-ups, `StatCard`, `PageHeader` and `Panel` take the desktop corners, sizes and colours. `SegmentedControl` and `FilterChips` are a row of 36px boxes.
- **Changed:** `FilterDrawer` is a centred pop-up with "Clear all" and "Show results" (a phone still says "Apply Filters"). Focus moves in, Tab stays inside, and focus goes back to the button.
- **Added:** `FormNotice`: "2 things need fixing before you can save.", or a failed save with Try again. `IconBox`: a coloured box with an icon at the start of a line.
- **Fixed:** `DatePicker` and `MonthPicker` pass on `aria-invalid`, and get the red edge on desktop. `TwoLine` keeps a phone number on one line. `EnterpriseTable` columns sit closer together below 1152px.
- **Fixed:** a `Popover` sized by its content and lined up on the right (`bottom-end`) is measured first, so a "⋯" menu no longer opens past the edge of the screen.
- **Added:** `alignTo` on `Popover`: the element the pop-up lines up with, when that is not the button that opened it.
- **Added:** `ListCard` with `ListBar`, `ListSearch`, `ListHead`, `ListFoot` and `ListPager`; `RowMenu` and `RowEnd`; `RecordBox`, `FactList`, `FigureBox`, `FigureLines` and `FigureBar` in `recordParts`; `TwoLine`, `NameLink`; `CopyButton`.
- **Changed:** `ConfirmModal` with `phone` words shows the same words from 768px, the record in a box. `keepText` and `wideText` change them there.
- **Changed:** `DateRangeField` opens its calendar under the field from 768px. `FormField` takes `optional` and `FormCard` takes `wideTitle`, both seen only from 768px.
- **Changed:** `EmptyState` and `ErrorState` have no icon box. `ErrorState` has its own words from 768px ("The list did not load") and a blue "Try again"; a phone keeps its words.

## 2026-12-25 — Phone pickers

- **Added:** `RangeCalendar` and `DateRangeField` (`mobile/`): a first and last day chosen in one calendar.
- **Added:** `selected` on `ListRow`: the row is a radio button with a round tick. Put the rows in a `role="radiogroup"`.
- **Added:** `description` on `Menu` (under the phone sheet's title) and on each item.
- **Changed:** on a phone, a disabled menu item greys its icon and name but not the reason under it.

## 2026-12-25 — A clearer confirm on a phone

- **Added:** `phone` on `ConfirmModal`: on a phone it draws the record as a card (`name`, `lines`, `icon` or `initials`), an optional `warning`, what will happen, then "Keep it" and a red button with `confirmText`. Wider screens keep their own dialog, and without `phone` nothing changes. Its story is in the gallery's Phone group.

## 2026-12-24 — A darker faint grey

- **Changed:** `--m-text-tertiary` is `#5f6980` in light mode (was `#7a849c`), so small text reaches 4.5:1 on a card and on the page's grey. Dark mode keeps its own value.

## 2026-12-23 — Waiting counts and a figure in a form's foot

- **Added:** `countTone: "warning"` on a `SegmentedControl` item draws its count as a small yellow badge.
- **Added:** `tapArea` in `styles/mixins`: a 44px touch area on phones around a control drawn smaller. `Button`, `SegmentedControl`, `FilterChips`, the top-bar action and a card's "⋯" use it.
- **Added:** `summary` and `detail` on `ModalFooter`: a figure beside the button that stays in view while the form scrolls.

## 2026-12-23 — One × in a search field

- **Changed:** `StatTiles` with one tile gives it the full width.
- **Fixed:** a `clearable` `Input` with `type="search"` hides the browser's own × beside ours.

## 2026-12-10 — Review fixes

- **Fixed:** after a refused save, a `Modal` scrolls to the highest invalid field on screen, not the first in the markup (a phone sheet may reorder its sections).
- **Fixed:** on a phone, a `BottomSheet` or `Menu` opened from inside a `Modal` sits above it, not behind.
- **Changed:** on a phone, a long `Select` value wraps and the field grows, instead of being cut off with "…".

## 2026-12-06 — Phone sheets and bars

- **Changed:** on a phone, an outline `Button` has no fill of its own (it takes the colour of the sheet or card it sits on), so a sheet's Cancel is no longer a dark block in dark mode.
- **Changed:** a phone sheet's body and footer share the title's 20px edge, and the footer is the sheet's own colour rather than a grey shelf.
- **Changed:** `FloatingActionButton` and toasts sit above a docked phone action bar (`--m-action-bar`).
- **Note:** a phone rule written inside a component's `@layer ui { … }` block becomes a nested layer and loses to the block's own rules; put `onPhone(...)` after the block.

## 2026-12-05 — Phone redesign

- **Added:** `SmartphoneIcon`.
- **Changed:** a full-width `SegmentedControl` keeps each label on one line (no wrapping under its count) and gives the segments less side padding.
- **Changed:** `DataTable` draws no "⋯" on a phone row that has its own `mobileCard` and opens its actions when tapped.
- **Fixed:** a `ModalContent` with its own `width` (such as `95vw`) is still full width as a phone sheet.
- **Changed:** `FloatingActionButton` takes `icon={null}` for a word-only top-bar button; `PhoneBarButton` is a second top-bar icon button and a `Menu` trigger.

## 2026-11-29 — Row action tooltips

- **Changed:** `DataTable`'s row action buttons show their label in `Tooltip`, in place of the browser's `title`. A disabled action with `disabledTooltip` still shows that reason instead.

## 2026-11-29 — Calendar on short screens

- **Fixed:** `DatePicker` opens above its field when the calendar does not fit below, in place of a squeezed, scrolled calendar. `Popover` takes `minRoom` for this.

## 2026-11-29 — TruncatedText in tables

- **Added:** `TruncatedText` takes a `maxWidth`, applied from `md` up, so it can cut off inside a table column.

## 2026-11-29 — Fixes from the live test

- **Fixed:** `ConfirmModal` ignores Escape and the backdrop while `isLoading`.
- **Fixed:** `FormField` also links its error and required state to a child it finds by `htmlFor` (a `Combobox` or a hand-built field).
- **Fixed:** on phones a toast sits above a `FloatingActionButton`.

## 2026-11-29 — PasswordInput, FilterButton, PeriodStepper, footer actions

- **Added:** `PasswordInput`; `FilterButton` (count badge, `showLabel`); `PeriodStepper` (previous, current period, next); `ModalFooter` `primaryAction`, `secondaryAction`, `busy` (holds the dialog open while saving); `ModalAction.icon`; `useOptionalToast` (does nothing without a provider).
- **Fixed:** `Tooltip` now puts `aria-describedby` on the focusable control, not only on its wrapper.
- **Changed:** the app now mounts `ToastProvider` in the admin layout.

## 2026-11-29 — MultiSelect, CheckboxGroup, and options on the pick-one controls

- **Added:** `MultiSelect`; `CheckboxGroup`; `Checkbox` `hint`, `error`, `hiddenLabel`, `readOnly`, `size="lg"`; `Radio` / `RadioGroup` `size`, `hint`, `error`, `showLabel`.
- **Added:** `Tabs` and `SegmentedControl` `size`, `fullWidth`, icons, disabled segments; `SelectTrigger` `fieldSize`, `icon`, `loading`; `SelectContent` `maxHeight`; `Pagination` `showPageSize`, `showPageStatus`, `showFirstAndLast`, `visiblePages`; `Modal` `placement="left"`.
- **Changed:** a `SelectTrigger` marked `aria-invalid` (as `FormField` does for an error) now has a red border.
- **Fixed:** an icon-only `Button` no longer shrinks in a crowded row.

## 2026-11-29 — Accordion, field sizes, link buttons, and more options

- **Added:** `Accordion` / `AccordionItem` (built on `details`).
- **Added:** `Button` `href` (with `target`, `rel`, `download`); `Input` and `Combobox` `fieldSize`; `Input` `clearLabel`, `clearTestId`; `Chip` `icon`, `trailingIcon`, `size="lg"`; `Alert` `size`, `actionsPosition`, `verticalAlign`; `ToastProvider` `position`, `maxVisible`; toast `icon`.
- **Changed:** an `Input` leading `icon` sits level with the `Combobox` icon (12px from the field's edge).

## 2026-11-29 — Button, Tooltip, Combobox and Input: more options ([0019](../../docs/decisions/0019-component-options-from-a-reference.md))

Referenced from elsewhere. Every option is opt-in; without it a component draws exactly as before.

- **Added:** `Button` `icon`, `trailingIcon`, `hiddenLabel` (icon only, square, the label still read out), `fullWidth`, `justify` (`center` / `start` / `between`). While `loading`, the spinner takes the icon's place instead of being added.
- **Added:** `Tooltip` `placement` in 12 spots (`top-start`, `right-end`, …; flips when there is no room; the old `position` still works), `appearance` (`inverse`, `neutral`), `size`, `trigger` (`hover`, `focus`, `click`, or several), `open` / `defaultOpen` / `onOpenChange`, `closeDelay`, `maxWidth`, `arrow`, `interactive` (holds a link or button), `disabled`. Escape closes it; the bubble has `role="tooltip"` and is linked to the trigger with `aria-describedby`.
- **Added:** `Combobox` `onSearch` + `debounce` (server search), `filter` (`false` or your own function), `matchLabelOnly`, `minChars`, `maxOptions`, `highlightMatches`, `openOnFocus`, `loading` / `loadingMessage`, `getOptionGroup` (headings), `getOptionDisabled` (skipped by the arrow keys), `renderOption`, `onInputChange`, `icon` (`null` for none). `emptyMessage` takes any content.
- **Added:** `Input` `prefix`, `suffix`, `icon`, `trailingIcon`, `clearable` / `onClear`, `loading`. With any of them a box draws the field, and `className` goes on the box (`inputClassName` on the input).

## 2026-11-24 — Highlight

- **Added:** `Highlight` (`text`, `query`) marks the first match of a search in a text, ignoring capitals and spaces ("ka01" finds "KA 01 AB 1234"). Moved out of the vehicles screen, which had its own copy; the mark now takes its colour from the `warning` token (35%) instead of a fixed value, so it follows the theme.

## 2026-11-22 — Modal, ready-made layout

A declarative layout, referenced from elsewhere. The compound parts (`ModalContent`, `ModalHeader`, …) work as before.

- **Added:** give `Modal` a `title` and it draws its own header, body and footer: `description`, `icon`, `tone` (icon colour, destructive primary button for `danger`), `error` (an alert above the body), `primaryAction` / `secondaryAction` (`label`, `onClick`, `variant`, `loading`, `disabled`, `closes`, `type="submit"` with `form`), `footerStart`, `footer`, `hideCloseButton`.
- **Added:** `size` (`sm`, `md`, `lg`, `xl`, `full`), `width`, `height`, `placement="right"` (a side panel; phones still get the bottom sheet) and `onClose`.
- **Added:** `busy`: while a save runs the backdrop, Escape and the close button do not close the modal and the actions are disabled.
- **Changed:** the footer is a tinted shelf (the `muted` surface with a top border), so the actions stand apart from the body. The header stays on the card surface.
- **Changed:** every modal now stops the page behind it scrolling (stacked modals share one lock) and gives focus back to what opened it.

## 2026-11-22 — List screens on EnterpriseTable ([0016](../../docs/decisions/0016-list-screens-move-to-enterprise-table.md))

- **Added:** `EnterpriseTable` props `rowActions`, `actionsLabel`, `mobileLayout`, `mobileCard` and a column `mobile` role. On a phone a plain list shows `DataTable`'s cards (with the "⋯" sheet); a table with selection, expansion, row reordering or editable cells keeps its grid.
- **Changed:** `Skeleton` shows a band of light sweeping across it instead of fading in and out (still, when the system asks for reduced motion). New token `--skeleton-shine`; `--skeleton` is lighter in light mode.
- **Changed:** table loading rows are full-width blocks in every column, actions included, and pinned columns stay pinned.
- **Added:** `TruncatedText`, one line ending in "…" with the whole text in a tooltip when it is cut off (it wraps on phones).
- **Added:** `ListTable` columns take `pin` ("left" / "right"); give a pinned column a `width` and pass `enterprise={{ fit: false }}`.
- **Added:** `ListTable`, `DataTable`'s props on the grid, so a list screen moves over without rewriting its columns.

## 2026-11-22 — EnterpriseTable ([0015](../../docs/decisions/0015-enterprise-table-on-tanstack.md))

- **Added:** `EnterpriseTable`, a data grid for working tables, next to `DataTable` (which is unchanged). Sorting (browser or server, several columns with Shift), header filters (text or choice), row selection with a bulk-action bar (Shift for a range, single or multi), expandable rows and nested rows (a detail panel can hold another table), pinned columns, resizing, a column-visibility menu, column and row reordering (drag, or Alt + arrow keys), row and column spans, inline editing (text, number, select, with validation and async save), a footer row, pagination in the browser or on the server, loading, empty and error states. It follows the WAI-ARIA grid pattern (arrow keys, Home/End, Space, Enter, F2). On a phone only the select and expand columns stay pinned.
- **Added:** `GripVerticalIcon` and `FilterIcon`; the dependency `@tanstack/react-table` (v8). The state logic is TanStack's, all markup and styles are ours.

## 2026-11-22 — Tailwind removed ([0014](../../docs/decisions/0014-remove-tailwind-and-inline-style.md))

- **Added:** `DataTable` takes `rowCss` (per row) and `css` on a column: `css` fragments in place of class strings.
- **Changed:** a caller's styled-component is unlayered, so it beats `@layer ui` without any ordering rule; the library no longer assumes Tailwind's layers.

## 2026-11-22 — Element primitives: no bare HTML in app code ([0013](../../docs/decisions/0013-no-bare-html-in-app-code.md))

- **Added:** `Box` (a `div`, or `section`, `header`, `footer`, `nav`, `main`, `aside`, `article`, `fieldset`, `figure`, `label` with `as`), `Text` (`span`, or `strong`, `em`, `mark`, `small`, `code`… with `as`), `Paragraph`, `Heading` (`level` 1–6), `LineBreak`, `Preformatted`, `List` / `ListItem`, `DescriptionList` / `DescriptionTerm` / `DescriptionDetails`, `Anchor`, `Image`, `Form`, `ButtonBase` (a button with no look), `FileInput`, `NativeDateInput`, `PlainTable…` (table parts with no look), `Frame`, `Disclosure` / `DisclosureSummary`, `Svg` / `SvgPath` / `SvgDefs` / `SvgLinearGradient` / `SvgStop`, and `MotionBox`, `MotionText`, `MotionButton`, `MotionAnchor`, `MotionSvgPath` (the same, animatable with framer-motion).
- **Changed:** these carry no CSS, only a `data-ui` hook, so replacing a bare tag with one changes no pixel. All 1,924 bare elements in `src/app` and `src/components` were replaced; ESLint (`react/forbid-elements`) now rejects a new one outside `src/ui` and names the component to use. `html` and `body` stay in the root layout and `global-error`, where Next.js requires them.

## 2026-11-22 — Palette, corners and restraint ([0012](../../docs/decisions/0012-ui-palette-radius-and-restraint.md))

- **Changed:** colour tokens re-derived for both themes from one navy-tinted neutral ramp (all text pairs 4.5:1, field borders 3:1); controls 6px, badges 4px, surfaces 8px; cards lose their shadow, `shadow-md`/`-lg` are one popover shadow and `shadow-xl` the dialog one; weights are 400/500/600 only (`fontWeight.bold`/`extrabold` removed); font sizes map to the 12/13/14/16/20/24/32 scale (new `fontSize.caption`, `phoneBody`, `phoneTitle`); motion is `motion.duration` (120ms), `motion.durationBase` (180ms) and one ease-out curve; `DataTable` headers and `StatCard` titles are sentence case; `ConfirmModal` uses the theme's destructive colour; `NavigationProgress` is a solid primary line; Combobox, Popover, Select, Tooltip, BottomSheet and FilterDrawer use the token shadows.
- **Added:** `Radio` / `RadioGroup`, `StatusDot`, `Panel`, `StatStrip`, `PageContainer`; `Button` takes `loading` (spinner, disabled, `aria-busy`) and steps down when pressed; fields have a hover edge, an error focus ring and a muted disabled surface; `radius.full`.
- **Fixed:** `ToastProvider` rendered its portal differently on the server and the client (a hydration error on any page that mounted it).

## 2026-11-22 — Alert reveal, phone wrapping

- **Added:** `Alert` takes `scrollIntoView`: it brings the message into view when it appears or its text changes, for an error under a tall form that scrolls inside a dialog. Used by the funding, client and deployment forms and Record Payment.
- **Fixed:** long unbroken text (a reference number) in `DataTable`'s phone cards and timeline now wraps instead of widening the card past the screen: the card-cell rule uses `overflow-wrap: anywhere` (only that lowers a flex item's minimum width), the timeline label keeps its width and the value may shrink. No existing screenshot changed (120/120).

## 2026-11-21 — review fixes and the first screens

- **Fixed:** Escape now closes only the topmost layer (`useEscapeKey` keeps one stack; `Modal`, `Popover`, `BottomSheet`, `FilterDrawer` use it); each `Modal` has its own title id; a drag from inside a dialog onto the backdrop no longer closes it; `NavigationProgress` stops orphaned timers and ignores query-only links; `Calendar` stops at the last allowed day and follows a changed value; `Combobox`'s first ArrowDown opens on the first option and its scroll listener is throttled; `useControllableState` warns in development when a field switches mode.
- **Added:** `Input` and `Textarea` show a red border when `aria-invalid` is set (which `FormField` does for you).
- **Screens moved on:** all money modules (loans, fundings, clients, salaries). See `docs/features/loans.md` and `docs/features/salaries.md`.

## 2026-11-21 — the library

- **Moved** the shared components out of `src/components/ui/` into `src/ui/` (`components/`, `patterns/`, `icons/`), one folder each, named exports only.
- **Renamed:** `Typeahead` → `Combobox`, `LoadingSpinner` → `Spinner`, `BusyOverlay` → `LoadingOverlay`, `PageFab` → `FloatingActionButton`, `PageLoadingSkeleton` → `PageSkeleton`, `skeletonLoader` → `skeleton`; `typeaheadFooterActionClassName` is now the `ComboboxFooterAction` component.
- **Skeletons:** `Skeleton` is the only loading block (gained `tone`, `block`, `center`); `PageSkeleton`, `CardListSkeleton` and `FeedSkeleton` are one folder each, and DataTable's own placeholders use `Skeleton` too. The shared `stack` mixin and `toCssLength` replace two copies each.
- **Restyled** every component with styled-components in the `ui` cascade layer: no Tailwind classes, no inline styles, tokens from `tokens.css`.
- **Replaced:** Radix Slot and Label (own `Slot`, plain `<label>`); the app's `cn` no longer used inside the library; `class-variance-authority` removed.
- **Icons:** one `createIcon` factory instead of 87 copies; icons accept any SVG prop.
- **Added:** `Alert`, `FormField`, `FormGrid`, `Checkbox`, `Switch`, `Chip`, `Avatar`, `NumberInput`, `MoneyInput`, `Popover`, `Menu`, `ToastProvider`/`useToast`, `DatePicker`, `MonthPicker`; hooks `useControllableState`, `useOutsideClick`, `useEscapeKey`, `usePopoverPosition`; `tone`; `FloatingActionButton`'s `AccentProvider` (the app supplies the module colour through `RouteAccent`).
- **API changes** that callers saw: `Select` gained `compact` and `matchTriggerWidth` on its content and `compact` on its items, in place of `viewportClassName`; `useScrollFade` returns `edges` instead of a style object; DataTable's header/row/card pieces are split into files.
