# 0019 — Library components take more options, referenced from elsewhere

- **Status:** Accepted
- **Date:** 2026-11-29
- **Area:** UI library (`src/ui/components`: `button`, `tooltip`, `combobox`, `input`, `chip`, `alert`, `toast`, `accordion`, `select`, `multiSelect`, `checkbox`, `radio`, `tabs`, `segmentedControl`, `pagination`, `modal`)

## Situation

Our components had a few options each, so screens built the other cases by hand: an icon and a spinner inside a button, a magnifier and a × laid over a search field. The list of options a well-covered component should have was referenced from somewhere else.

## Options considered

1. **Add the referenced library as a dependency.** Rejected: our library is styled-components with its own tokens ([0009](0009-in-house-ui-library.md)), and a second design system would sit beside it.
2. **Copy the reference's prop names exactly.** Rejected: they clash with our camelCase React conventions and with names already in use (`size`, `variant`), and would have meant renaming many call sites.
3. **Give our components the same abilities under our own names, defaulting to today's behaviour.** Chosen.

## Decision

Every new option is opt-in and its default is the old behaviour, so no screen changes until it asks for an option (before any screen was moved, the 120-shot visual suite matched the baseline pixel for pixel; after, 114 match and the other 6 are phone search boxes that show a few more placeholder characters).

| Component | Options added |
|---|---|
| `Button` | `icon`, `trailingIcon`, `hiddenLabel`, `fullWidth`, `justify`, `href`; while `loading` the spinner takes the icon's place |
| `Tooltip` | `placement` (12; the old `position` still works), `appearance`, `size`, `trigger`, `open` / `defaultOpen` / `onOpenChange`, `delay` / `closeDelay`, `maxWidth`, `interactive`, `arrow`, `disabled` |
| `Combobox` | `onSearch` + `debounce`, `filter`, `matchLabelOnly`, `minChars`, `maxOptions`, `highlightMatches`, `openOnFocus`, `loading` / `loadingMessage`, `getOptionGroup`, `getOptionDisabled`, `renderOption`, `onInputChange`, `icon`, `fieldSize` |
| `Input` | `prefix`, `suffix`, `icon`, `trailingIcon`, `clearable` / `onClear`, `loading`, `fieldSize` (`size` is taken by HTML) |
| `Chip` | `icon`, `trailingIcon`, `size="lg"` |
| `Alert` | `size`, `actionsPosition`, `verticalAlign` |
| Toasts | `ToastProvider` `position` / `maxVisible`, toast `icon` |
| `Select` | trigger `fieldSize`, `icon`, `loading`; list `maxHeight`; a red border when `aria-invalid` |
| `MultiSelect` (new) | search, select all, clear, `maxLabels`, disabled and described options, `loading`, `fieldSize` |
| `Checkbox`, `Radio` | `size="lg"`, `hint`; checkbox also `error`, `hiddenLabel`, `readOnly`; new `CheckboxGroup`; groups take `showLabel`, `hint`, `error`, `size` |
| `Tabs`, `SegmentedControl` | `size`, `fullWidth`, icons; segments can be `disabled` |
| `Pagination` | `showPageSize`, `showPageStatus`, `showFirstAndLast`, `visiblePages` (desktop) |
| `Modal` | `placement="left"`, beside the existing `right` side panel |
| `Accordion` (new) | `singleExpand`, `iconPosition`, `size`, `bordered`; items take `open` / `defaultOpen`, `icon`, `trailing`, `disabled` |

## Screens moved onto the options

Save buttons that built `loading ? <Spinner/> : <SaveIcon/>` by hand pass `loading` and `icon`; search boxes that placed a magnifier and a × over an `Input` pass `icon` and `clearable`. In a second pass the rest followed: labelled buttons with an icon use `icon`, and the previous / next arrows use `hiddenLabel`. That second pass changes a few pixels: icons that sat closer than 0.5rem to their label now sit at 0.5rem, and the desktop arrows are square (4px narrower). Back-arrow links built with `asChild` and icon-only buttons that already had an `aria-label` were left alone.

## Consequences

- One component covers the variations, and `/admin/ui-library` shows each option live.
- An `Input` with any of the new options is a box around a bare input; its `className` goes on the box and `inputClassName` on the input. A plain `Input` is still the input element itself.
- `Button` and `Badge` still keep their original `variant` names; moving them to `variant` + `tone` is a separate change.
- A phone rule in `globals.css` that sizes search fields by their placeholder now has to name the box as well as the input.
- While a form is saving, its button is now drawn at full strength with a spinner (a busy button) instead of faded.
- An icon-only `Button` no longer shrinks in a crowded row.
- A drawer that leaves the page usable behind it was not built; nothing here needs one.

## Where it shows up

- `src/ui/components/{button,tooltip,combobox,input,chip,alert,toast,accordion,select,multiSelect,checkbox,radio,tabs,segmentedControl,pagination,modal}/`
- Tests: `test/ui/components/{button,tooltip,combobox,input,library}.options.test.tsx`, `test/ui/components/library.more.test.tsx`
- Gallery: `src/components/uiGallery/uiGallery.stories.tsx`
- Guide: [docs/ui/README.md](../ui/README.md), changelog: [src/ui/CHANGELOG.md](../../src/ui/CHANGELOG.md)
