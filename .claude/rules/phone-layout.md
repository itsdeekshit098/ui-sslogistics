---
paths:
  - "src/components/**"
  - "src/app/**/*.tsx"
  - "src/app/globals.css"
  - "e2e-visual/**"
  - "src/ui/mobile/**"
---

# Phone layout

Below `md` (768px) the admin area has its own phone design; desktop is untouched by any of it. The approved design is a canvas of 320–430px boards drawn 1:1 ([0026](../../docs/decisions/0026-phone-redesign.md), amended by [0031](../../docs/decisions/0031-phone-bar-with-add-new-and-home-summary.md)); the screens are described in `docs/features/`.

**Parts.** Phone-only parts live in `src/ui/mobile/` (`@ui/mobile/<name>`, [0033](../../docs/decisions/0033-phone-parts-in-src-ui-mobile.md)): `BottomBar`, `ListRow`, `SectionCard`, `TileGrid`, `StatTiles`, `HeroHeader` (+ `HeroBrand`, `HeroOverlap`), `SearchLauncher`, `SummaryCard`, `IconTile`, `ActionBar`. Build phone screens from them and from the shared components (which carry their own phone look in `onPhone` rules); don't hand-roll a row, a tile or a bar. Every part has a test in `test/ui/mobile/` and a story in the UI library's Phone group, drawn in a frame at 320/360/393/430px, light or dark.

**Chrome.** A navy bottom bar (`src/components/layout/mobileBottomNav/`, on `BottomBar`): Home, Trips, a raised "+", Attendance and More. "+" opens Add new (`createSheet/`): eight forms filtered by role (admins all; staff no money and no attendance marking; drivers a diesel fill). A page that can open its own form takes `?new=…` through `useOpenFromLink` (Trips `booking`/`completed`, Diesel `fill`, Repairs `repair`). More (`mobileDrawer`, still named for the old drawer) is the person, every module as tiles grouped as in `navConfig.ts` (each item's `tone` tints its tile), the install card ([0028](../../docs/decisions/0028-home-screen-app.md)), the theme, sign out and the version line (`appVersion`, with Reload when a newer build is deployed). Red counts on tabs and tiles come from `GET /api/home/summary` through `HomeSummaryProvider` (`src/hooks/useHomeSummary.tsx`, refreshed on a page change at most every 30s); More's tab carries the counts of modules without a tab.

Opened from the home screen there is no browser bar or Back, so every phone page needs its own way back, and nothing may navigate to a raw file: downloads go through `saveBlob` (`src/lib/saveFile.ts`) or are an `<a download>`. The iPhone clock area takes `--m-status-tint` ([0029](../../docs/decisions/0029-ios-status-bar-tint.md)).

**Top bars** (`mobileTopBar`): a list page has a large 26px title on the page colour, a record page a back chevron and an 18px title on the bar colour. Search and Notifications (phone-only pages, not in the sidebar) have the back chevron and their own title. Up to two actions sit on the right: `FloatingActionButton` portals in as the main action (`icon={null}` for a word-only button), `PhoneBarButton` is a second icon button or a `Menu` trigger.

**Home** (`mobileDashboard`): a navy hero (brand, the bell, date and role, greeting, a `SearchLauncher` to `/admin/search`), the Today card over its foot (`StatTiles`), quick actions (`TileGrid`), Needs you today (rows with a tonal button each), Money (admins), Coming up. Every figure is the server's (`/api/home/summary`); a `null` figure is one the role may not see and is not drawn. The bell opens `/admin/notifications` on a phone (New and Earlier, Read all).

**Search** ([0032](../../docs/decisions/0032-phone-search-opens-a-list.md)) opens one list already searched (`?search=…`): Trips, Vehicles, Drivers, Clients, Loans, as the role allows. There is no search across modules until a server route exists; don't build one without the user's yes.

**Lists.** A list is one card of rows, not a card per record. `DataTable`/`ListTable` take `mobileCard` to draw a row; with `rowActions` and `showActions`, tapping the row opens its actions in a sheet. Rows are `ListRow`: a tinted icon (`PartIcon` from `src/components/phoneList/` picks a part's icon from its words), the title, up to three short lines (blank ones dropped, free text clamped to two lines), the amount and a badge on the right, and a call button when there is a phone number (`callHref={telHref(…)}`). Sheet menus use `variant="menu"`. Filters above a list are a full-width `SegmentedControl` with counts; stat tiles are `StatCard`s two to a row.

**Tabs and opening records.** A tapped tab or filter is selected at once and shows loading rows inside it (`useLoadData(url, { group })`; `lastData` keeps the counts). A list whose rows open a record page prefetches them (`usePrefetchRoutes`), and each record route has a `loading.tsx`. Moving between pages never leaves the old page showing: `usePendingNavigation` names the new page in the top bar, lights its tab and shows `PageSkeleton variant="phone"` until it arrives.

**Pending work.** Unsaved changes on a phone page (Attendance's marks) use `ActionBar`: a card on the page's edges just above the bottom bar, what is pending on the left, word buttons on the right, the failure inside it and a short "Saved" after. It sets `--m-action-bar` to its height, which `globals.css` adds to the page's bottom padding, so it never covers a row. Don't float buttons over a list.

**Record pages.** A record (loan, funding, client, vehicle) has a separate `*Phone` view rendered when `useIsMobile()` is true, built from `src/components/phoneDetail/`: a head with the name and status, two-column tiles, then `Tabs`. Forms stay the shared modals, which become sheets on a phone (title, fields and buttons on one 20px edge). On a phone Save is never disabled for missing fields: pressing it marks them and scrolls to the first. Choice chips are one size, neutral until picked and primary once picked.

**Scale and tokens** ([0030](../../docs/decisions/0030-phone-scale-drawn-at-full-size.md), replacing 0027). Phones draw at the browser's own size: a design px is px ÷ 16 rem. Phone sizes, type steps and colours come from the `--m-*` tokens in `src/ui/tokens/tokens.css` (`phone` and `phoneType` in `tokens.ts`, `phoneText(step)` in `src/ui/styles/mixins.ts`); below 768px the light theme takes the phone palette (`:root:not(.dark)` in the phone media query). No hex, rgb or px size in a component or screen. `media.smallPhone` (<360) and `media.tinyPhone` (<340) are for the narrowest phones. iPhone fields keep 16px text so Safari does not zoom. No text is cut off with "…" on a phone: rows wrap, tile labels wrap only between words, and only free text is clamped to two lines.

Keep every change phone-scoped. `npm run visual:baseline` / `npm run visual:compare` (`e2e-visual/`) screenshot every admin page (phone 390px and desktop, light and dark) and fail on any pixel change; desktop must show none. An intended phone change means re-baselining the phone projects only (`--project=mobile-light --project=mobile-dark`).

The Flutter app (`../mobile_sslogistics`) follows the same design; its Home reads the same summary (`lib/features/dashboard/data/home_summary_models.dart`). Until its screens are rebuilt, the web phone screens lead.

Search fields get their phone look from a `globals.css` rule keyed on a placeholder starting "Search"; keep new search placeholders starting with "Search".
