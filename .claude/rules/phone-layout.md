---
paths:
  - "src/components/**"
  - "src/app/**/*.tsx"
  - "src/app/globals.css"
  - "e2e-visual/**"
---

# Phone layout

<!--
WHAT THIS FILE IS: a rule — project knowledge that Claude reads, not a program.
WHEN IT LOADS: automatically, the first time Claude reads a file matching the `paths:` list above
  (any component, page, globals.css or visual test). Example: opening src/components/loansPage/loansPage.tsx.
WHY: the phone layout has its own design and must never change desktop pixels. Without this,
  a "small tweak" to a shared component can silently alter the desktop screens.
KEEP IN SYNC: update it in the same commit as a layout change (new --m-* token, new primitive behaviour).
-->

Below `md` (768px) the admin area has its own phone design; desktop is untouched by any of it. The approved screens are in `docs/features/` and the decision in [0026](../../docs/decisions/0026-phone-redesign.md).

**Chrome.** A navy bottom bar (`src/components/layout/mobileBottomNav/`): Home, Trips, Attendance, Diesel and Menu, with a red count on a tab that has something waiting. Menu opens the Menu screen (`mobileDrawer`, still named for the old drawer): everything not on the bar, grouped as in `navConfig.ts` (the same source as the desktop Sidebar), then the person, an install card (`installApp`: Install on Android Chrome, the Add to Home Screen steps on an iPhone, nothing once it runs from the home screen; [0028](../../docs/decisions/0028-home-screen-app.md)), the theme, sign out, and the version line (`appVersion`: `v0.1.0 (869ecc8)` like the Flutter drawer's, linked to `/version`; when `/api/system/build` names a newer commit than the screen loaded, it offers Reload, since the home-screen app keeps old code until it is reloaded). Opened from the home screen there is no browser bar or Back, so every phone page needs its own way back, and nothing may navigate to a raw file: in the iPhone home-screen app a download opens the file with no way out, so downloads go through `saveBlob` (`src/lib/saveFile.ts`, the share sheet there) or are an `<a download>`, which a root listener sends to the share sheet. Each page has a top bar (`mobileTopBar`) with its title, or a back link on a record page, and up to two actions on the right: `FloatingActionButton` portals into it as the main action (`icon={null}` draws a word-only button such as "Edit" or "Record payment"), and `PhoneBarButton` is a second icon button (download, or "⋯" as the trigger of a `Menu` whose items take `tone: "danger"`). Home (`mobileDashboard`) is the gradient header and the module tiles, with red counts on the tiles that have work waiting.

**Lists.** A list is one card of rows, not a card per record. `DataTable`/`ListTable` take `mobileCard` to draw a row; with `rowActions` and `showActions`, tapping the row opens its actions in a sheet (the title column's node is the sheet's title) and no "⋯" is drawn. Rows are built from `PhoneListRow` (`src/components/phoneList/`): a tinted icon square (`PartIcon` picks a part's icon from its words), the title, up to three short lines (blank ones dropped, free text clamped to two lines), the amount and a badge on the right, and a call button when there is a phone number. Filters above a list are a full-width `SegmentedControl` with counts; stat tiles are `StatCard`s two to a row.

**Tabs and opening records.** A tapped tab or filter is selected at once and shows loading rows inside it while its list loads, never the previous tab's rows under a progress bar: `useLoadData(url, { group })` drops the old rows when the group changes (and keeps them for a new search or page), and `lastData` keeps figures such as the counts on the tabs. A list whose rows open a record page prefetches the rows on screen with `usePrefetchRoutes`, and each record route has a `loading.tsx` that draws the page's own skeleton, so a tap moves at once. Moving between pages (the bottom bar, Menu, Home tiles, any internal link) never leaves the old page showing: `usePendingNavigation` in the admin layout notes the tapped link, and until the router arrives the top bar names the new page, its tab is lit, the old page's actions are hidden and the main area shows `PageSkeleton variant="phone"` (the old page stays mounted underneath, hidden, and comes back after 10s or on Back if the tap comes to nothing). `admin/loading.tsx` draws the same phone shape on phones.

**Pending work.** Unsaved changes on a phone page (Attendance's marks) use `PhoneActionBar` (`src/components/phoneActionBar/`): docked full width just above the bottom bar, what is pending on the left, word buttons ("Discard", "Save", "Try again") on the right, the failure inside the bar and a short "Saved" line after. It sets `--m-action-bar` to its height, which `globals.css` adds to the page's bottom padding and scroll padding (and the floating "+" and toasts sit above it), so nothing ever floats over a row. Don't float buttons over a list.

**Record pages.** A record (loan, funding, client, vehicle) has a separate `*Phone` view rendered when `useIsMobile()` is true, built from `src/components/phoneDetail/` (`Page`, `Head`, `Name`, `Sub`, `Panel`, `Tiles`, `Lead`, `TabBody`, …): a head with the name and status, two-column tiles, then `Tabs` over the related lists. Forms stay the shared modals, which become sheets on a phone (title, fields and buttons on one 20px edge). On a phone, Save is never disabled for missing fields: pressing it marks them and the sheet scrolls to the first (`aria-invalid`). Choice chips are one 36px size, neutral until picked and primary once picked; optional fields carry no "(optional)" (required ones have the asterisk); placeholders fit the field at 390px; where a phone form needs a different shape (New booking, Close trip, the salary sheet) the component branches on `useIsMobile()` and changes labels, order and grouping only.

**Scale.** Below 768px the root font size is 80% ([0027](../../docs/decisions/0027-phone-scale-80-percent.md)), so a phone draws everything sized in rem at 80% (16px text is 12.8px). Write phone sizes in rem, never px, or they will not shrink; icons from `createIcon` restate their size in rem on a phone (`src/ui/icons/icon.styles.ts`). On iOS, fields keep 16px text (a `globals.css` rule) so Safari does not zoom into them. Sizes this file gives in px (the 46px search field, 36px chips, the 20px sheet edge) are rem at desktop size, so a phone draws them at 80%.

Phone-only shape and colour tokens live in `globals.css` as `--m-*` (radii, hero gradient, card shadow) and phone dark surfaces. Shared primitives in `src/ui` carry their phone look as `onPhone(css…)` rules in their `*.styles.ts`. No text is cut off with "…" on a phone: rows wrap, and only free text (notes, descriptions) is clamped to two lines. Keep every change phone-scoped, and check the desktop screenshots are unchanged.

The Flutter app (`../mobile_sslogistics`) gets the same design next; until it does, the web phone screens lead.

`npm run visual:baseline` / `npm run visual:compare` (`e2e-visual/`) screenshot every admin page and the shared overlays (phone 390px and desktop, light and dark) and fail on any pixel change against a per-project baseline. Run baseline before layout work and compare after; an intended phone change means re-baselining.

Search fields get their 46px phone look from a `globals.css` rule keyed on a placeholder starting "Search". An `Input` with `icon` or `clearable` is drawn by the box around the input, and the rule names both; keep new search placeholders starting with "Search".
