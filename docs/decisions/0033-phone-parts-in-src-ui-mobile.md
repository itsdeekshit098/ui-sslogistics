# 0033 — Phone-only parts live in `src/ui/mobile` (amends 0009)

- **Status:** Accepted
- **Date:** 2026-12-08
- **Area:** `src/ui/mobile/`, `eslint.config.mjs`, the UI library page (`/admin/ui-library`, its Phone group and `/admin/ui-library/frame`).

## Situation

The phone design has parts with no desktop look: the bottom bar, list row, section card, tile grid, stat tiles, hero header, search launcher, summary card, icon tile and action bar. They were scattered in feature folders (`phoneList`, `phoneActionBar`), so screens rebuilt them slightly differently.

## Options considered

1. **Put them in `src/ui/components`** — rejected: they would sit beside desktop components with no hint that they only work at phone width.
2. **Keep them in feature folders** — rejected: no single look, no tests in the library.
3. **A third library folder, `src/ui/mobile`** — chosen. Same rules as the rest of `src/ui` (styled-components in `@layer ui`, tokens only, no app imports, folder-entry imports only).

## Decision

Phone-only parts live in `src/ui/mobile/<name>/` and are imported as `@ui/mobile/<name>`. Each has a test in `test/ui/mobile/` and a story in the UI library's Phone group, which draws it in a frame at 320, 360, 393 or 430px, light or dark. `PhoneListRow` and `PhoneActionBar` were removed in favour of `ListRow` and `ActionBar`.

## Consequences

- One look for every phone list and bar; a change in one place reaches every screen.
- The UI library tests now also require a story for every `src/ui/mobile` folder.

## Where it shows up

`src/ui/mobile/`, `test/ui/mobile/`, `src/components/uiGallery/uiGallery.phone*.ts(x)`, `docs/ui/README.md`.
