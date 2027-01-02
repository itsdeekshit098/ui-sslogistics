# Decision records

A short note for each choice a future reader might question: what the situation was, what the options were, what we chose, and what that costs us. Code shows *what* the system does; these say *why*, and what was rejected, which is the part that gets forgotten.

## When to write one

- A reasonable person could have chosen the other way (auto-settle EMIs or not; reject or silently fix bad input).
- It cost real debate, or a live test showed the obvious design was wrong.
- A rule looks like a bug until you know the reason ("a day with no mark is paid").
- You are deliberately *not* doing something, or leaving a question open.

Skip it for routine fixes: the commit message covers those. Run `/record-decision` and Claude fills the template from the current conversation.

## Rules

- **Short.** Half a page. If it needs more, link to a rule file or feature page.
- **Numbered, never renumbered.** `NNNN-short-title.md`, next free number.
- **Never delete or rewrite history.** When a decision is reversed, set the old one to `Superseded by NNNN` and write a new one. The old reasoning stays readable.
- **Status** is one of: `Accepted` · `Open` (a question the user still has to answer) · `Superseded by NNNN`.
- **Dates are absolute** (`2026-10-31`), never "last week".
- Link it from the rule file or feature page it explains, so it is found from the code side too.

## Template

Copy [TEMPLATE.md](TEMPLATE.md).

## Index

| # | Decision | Status | Date |
|---|---|---|---|
| [0001](0001-auto-settle-overdue-emis.md) | Overdue EMIs are auto-settled by a nightly script | Accepted | 2026-08-16 |
| [0002](0002-reject-duplicate-shifts.md) | Attendance rejects a repeated shift instead of fixing it | Accepted | 2026-10 |
| [0003](0003-shift-count-change-warns-not-rewrites.md) | Lowering a driver's shift count warns about old marks, never rewrites them | Accepted | 2026-10 |
| [0004](0004-settled-month-is-locked.md) | A settled salary month is locked | Accepted | 2026 |
| [0005](0005-closed-loans-are-not-overdue.md) | Closed and foreclosed loans never count as overdue | Accepted | 2026-10 |
| [0006](0006-open-loan-product-questions.md) | Open loan product questions | Open | 2026-10-31 |
| [0007](0007-settle-only-finished-months.md) | A salary month can be settled only after it ends | Accepted | 2026-10-31 |
| [0008](0008-driver-visibility-and-mobile-similar-name.md) | Driver-role visibility on `/api/drivers`, and Flutter's missing similar-name flow | Accepted / Open | 2026-10-31 |
| [0009](0009-in-house-ui-library.md) | The UI components are an in-house library in `src/ui`, styled with styled-components | Accepted | 2026-11-21 |
| [0010](0010-open-funding-product-questions.md) | Open funding product questions | Open | 2026-11-22 |
| [0011](0011-open-client-product-questions.md) | Client product questions (answered) | Accepted | 2026-11-22 |
| [0012](0012-ui-palette-radius-and-restraint.md) | The library's palette, corners and restraint | Accepted | 2026-11-22 |
| [0013](0013-no-bare-html-in-app-code.md) | App code never writes a bare HTML element; the library has a component for each | Accepted | 2026-11-22 |
| [0014](0014-remove-tailwind-and-inline-style.md) | Tailwind and inline styles are gone; screens use styled-components | Accepted | 2026-11-22 |
| [0015](0015-enterprise-table-on-tanstack.md) | EnterpriseTable: a new grid on TanStack Table, beside DataTable | Accepted | 2026-11-22 |
| [0016](0016-list-screens-move-to-enterprise-table.md) | List screens move to EnterpriseTable through ListTable | Accepted | 2026-11-22 |
| [0017](0017-vehicle-list-in-redux-store.md) | The vehicle list lives in a Redux store | Accepted | 2026-11-24 |
| [0018](0018-small-api-hooks-for-screen-data.md) | Our own small API hooks for one screen's data | Accepted | 2026-11-29 |
| [0019](0019-component-options-from-a-reference.md) | Library components take more options, referenced from elsewhere | Accepted | 2026-11-29 |
| [0020](0020-completed-trips-and-service-dates.md) | Completed trips are editable; no future service dates; repair parts are kept | Accepted | 2026-11-29 |
| [0021](0021-activity-log-rows-open.md) | Activity log rows open to show their details | Accepted | 2026-11-29 |
| [0022](0022-tabs-underlined-filters-segmented.md) | Tabs are underlined; filters stay as buttons | Accepted | 2026-11-29 |
| [0023](0023-dropdown-lists-in-the-store.md) | Dropdown lists live in the store, refreshed when they change | Accepted | 2026-11-29 |
| [0024](0024-installments-with-history-are-never-deleted.md) | An installment with payment history is never deleted | Accepted | 2026-11-30 |
| [0025](0025-activity-log-for-admins-only.md) | The activity log is for admins only | Accepted | 2026-11-30 |
| [0026](0026-phone-redesign.md) | Phones get their own design: a bottom bar, one-card lists, counts on Home | Accepted | 2026-12-05 |
| [0027](0027-phone-scale-80-percent.md) | Phone screens draw at 80% of the browser's size (root font 80%, icons in rem) | Superseded by 0030 | 2026-12-06 |
| [0028](0028-home-screen-app.md) | The portal can be put on a phone's home screen and opens full screen from there | Accepted | 2026-12-07 |
| [0029](0029-ios-status-bar-tint.md) | The home-screen app colours the iPhone clock area with a thin fixed strip | Accepted | 2026-12-07 |
| [0030](0030-phone-scale-drawn-at-full-size.md) | Phone screens draw at the browser's own size again (replaces 0027) | Accepted | 2026-12-08 |
| [0031](0031-phone-bar-with-add-new-and-home-summary.md) | Phone bar: Home, Trips, "+", Attendance, More; Home from one summary call | Accepted | 2026-12-08 |
| [0032](0032-phone-search-opens-a-list.md) | Phone search opens one list already searched; no cross-module search yet | Accepted | 2026-12-08 |
| [0033](0033-phone-parts-in-src-ui-mobile.md) | Phone-only parts live in `src/ui/mobile` (amends 0009) | Accepted | 2026-12-08 |
| [0034](0034-a-short-payment-is-owed-to-the-driver.md) | A month settled short is added to the next month's pay | Accepted | 2026-12-23 |
| [0035](0035-a-drivers-phone-home.md) | A driver has their own phone Home and bar, showing the fleet and not the person | Accepted | 2026-12-23 |
| [0036](0036-phone-more-groups.md) | More on a phone has its own groups: Vehicles, People, Money, Admin | Accepted | 2026-12-23 |
| [0037](0037-staff-may-save-paper-dates.md) | Staff may save a paper's dates, and nothing else about a vehicle | Accepted | 2026-12-23 |
| [0038](0038-double-booking-asks-first.md) | A vehicle already on a trip those days: ask, don't refuse | Accepted | 2026-12-23 |
| [0039](0039-every-paper-but-the-rc-has-dates.md) | Every paper but the RC has dates, from one shared list | Accepted | 2026-12-24 |
| [0040](0040-driver-logins-show-their-own-things.md) | A driver's login is linked to their name, and shows only what is theirs | Accepted | 2026-12-24 |
| [0041](0041-phone-says-undo.md) | A phone says Undo where the website says Reverse | Accepted | 2026-12-25 |
| [0042](0042-a-busy-driver-is-asked-about-too.md) | A driver already on a trip those days: ask, together with the vehicle | Accepted | 2026-12-25 |
| [0043](0043-one-desktop-look.md) | One desktop look, from one set of tokens | Accepted | 2026-12-25 |
| [0044](0044-desktop-menu-home-and-pages-you-cant-open.md) | Desktop menu, Home with names, and saying why a page won't open | Accepted | 2026-12-25 |
| [0045](0045-a-fixed-repair-asks-where-the-vehicle-is.md) | Marking a repair fixed asks where the vehicle is | Accepted | 2026-12-27 |
| [0046](0046-push-on-the-home-screen-website.md) | Push notifications on the home-screen website, without Firebase in the browser; super admins get every alert | Accepted | 2026-12-27 |
| [0047](0047-only-our-server-reaches-the-database.md) | Only our server reaches the database (`sql/59`), sign-in cookies hidden from scripts, long reads never stop at 1,000 rows | Accepted | 2026-12-27 |
| [0048](0048-closing-a-trip-never-assumes-the-money.md) | Closing a trip never assumes the balance was paid | Accepted | 2026-12-29 |
| [0049](0049-one-morning-list-and-live-late-rows.md) | One morning list, an alert of its own only for what can't wait, and a page that shows the work itself | Accepted | 2026-12-29 |
| [0050](0050-the-phone-draws-its-own-opening-screen.md) | The phone draws its own opening and "No internet" screens; no answer is not being signed out | Accepted | 2027-01-01 |
| [0051](0051-a-money-save-has-a-one-time-number.md) | A money save carries a one-time number, so a repeat after a lost answer is not recorded twice | Accepted | 2027-01-02 |
