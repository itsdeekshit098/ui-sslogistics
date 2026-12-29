# Phone Home, bottom bar, Add new, More, Search and Notifications

## Purpose

What a person sees first on a phone (below 768px): today's figures and the work waiting, one tap to add anything, and every module one more tap away. Desktop has none of this; its dashboard is unchanged.

## Who can do what

| | Admin / super admin | Staff | Driver |
|---|---|---|---|
| Bottom bar | Home, Trips, "+", Attendance, More | Same | Home, Attendance, Diesel, More (no "+") |
| Add new ("+") | All eight | Book a trip, Record a completed trip, Add diesel fill, Log a repair | No "+"; Add diesel fill is the big button on Home |
| Today figures | Trips to close, attendance marked, vehicles active, vehicles with a paper due | No attendance figure (only admins mark) | No Today card; diesel this month for all vehicles |
| Needs you today | Papers, EMIs, trips to close, drivers not marked, trips with no driver | No EMIs, no attendance | Not shown |
| Money and Coming up | Both | Coming up only | Neither |
| Search | Trips, Vehicles, Drivers, Clients, Loans | Trips, Vehicles, Drivers | No search box |

The server decides every figure; a figure a role may not see comes back as `null` and is not drawn. Every page a tile or row points at still checks the role itself.

## The screen

**Bottom bar.** A floating navy bar: Home, Trips, a raised blue "+" in the middle, Attendance, More. A tab with work waiting has a red count (Trips: trips to close; Attendance: drivers not marked); More's count adds up the modules without a tab (papers expired, EMIs overdue).

**Add new.** "+" opens a sheet of eight rows, each with what the form asks for: Book a trip, Record a completed trip, Mark attendance, Add diesel fill, Log a repair, Client payment or bill, EMI payment, Salary advance. Booking, a completed trip, a diesel fill and a repair open their form at once; the others open the page that holds the form.

**Home.** A navy header with the SS logo, the bell and a search box (no greeting, date or role). Under it, the Today card overlaps the header: four figure tiles that open their module. Trips counts the trips waiting to be closed and opens Trips on To close; Papers counts the vehicles with a dated paper (FC, insurance, permit, pollution, road tax) ended or ending in the next 30 days (red while any are, green at none) and opens Vehicles showing only those. Then four quick actions (Book trip, Attendance, Diesel, Done trip), Needs you today (one row per kind of waiting work, with a button: Renew, Pay, Close, Mark, Assign, or "Nothing waiting"; the driver row names the next trip without one, and Assign opens the drivers for that trip), Money (what clients owe, loans left and what is overdue) and Coming up (the next three trips, with "No driver yet" where none is set).

**Home for a driver.** A navy header with the SS logo, their initials, the date with "Driver", and "Hi" with their first name. Under it a full-width **Add diesel fill** button that opens the form with their own name filled in; **Today**, with the office's mark and a box for each of their shifts, green once worked (someone paid per trip has no boxes), and "Marked by the office. Ask them if something is wrong."; the **month so far**: full days (days worked for someone paid per trip), absent and leave; and **My attendance**, which opens their month. A login that isn't linked to a driver sees only a message asking them to have the office link it. No bell: the server sends drivers no notifications ([0035](../decisions/0035-a-drivers-phone-home.md), [0040](../decisions/0040-driver-logins-show-their-own-things.md)).

**More.** A large "More" title, the person (initials, name, role, email), then every module the role can open, as tiles with red counts, in the phone's own groups: **Vehicles** (All vehicles, Diesel, Repairs, Warranty), **People** (Drivers, Attendance, Salaries, Mechanics), **Money** (Loans, Clients, Firms, Banks) and **Admin** (Activity, Sessions, Settings). Trips is left out for anyone who has the Trips tab. Repairs and Warranty are violet, because red means a problem. The desktop sidebar keeps its own groups and colours ([0036](../decisions/0036-phone-more-groups.md)). Then install, the theme (Auto, Light, Dark), sign out and the version line.

**Notifications on More.** Everyone except drivers can turn on alerts for this phone, and turn them off again. They show even when the website is closed; tapping one opens its page and marks it read. Pressing Sign out stops them until the same person signs back in. The card is hidden until the server has its push keys, and in a browser that can't do it (on an iPhone, only the website on the home screen can).

**Search.** Opened from Home's search box: a field with a × to empty it, chips for the lists the role can open, and a row per list. Pressing Search (or a row) opens that list already searched. A driver can open none of these lists, so their Home has no search box and the Search page itself says "Nothing to search". There is no search across every module yet ([0032](../decisions/0032-phone-search-opens-a-list.md)).

**Notifications.** The bell opens a page in four parts. **Late** (red): each unpaid EMI past its day and each ended paper, with how many days in a box and a **Mark paid** or **Renew** button. **Coming up**: EMIs and trips in the next 7 days, papers in the next 30. Both show five, then "See all". They are read live, so a row goes only when the EMI is paid or the paper renewed, not when it is read. **Today** and **Earlier**: what people did and what the system did by itself; the same person doing the same thing on one day is one row ("Ramesh changed 3 vehicles"). A tap opens the loan, the paper, the trip or the vehicle. The two ticks at the top mark all as read; the sliders open the settings. With nothing late or coming: "All caught up" and the next thing due. Staff see no EMIs; drivers see only messages for them.

**Alerts on this phone.** Alerts on or off for this phone, then for the person on every phone: Anything late (always on), Coming up (on), What others did (off), and Show amounts when the phone is locked (on; off reads "An EMI is 1 day late"). Turning one off stops the alert, not the row on the page. Everyone except drivers.

**The alerts.** At 8:30 am, what is late, ends today or is due tomorrow comes as its own alert, and everything else as one list ("3 things coming up"). On Android each has its icon (Late, Due, Trip, Paid) and buttons (Mark paid and See loan, Add new paper, See all); Mark paid only opens the form. Paying a late EMI turns its alert into "paid". On a phone without alerts turned on, a banner drops from the top while the website is open.

**Top bars.** Lists have a large title; record pages, Search and Notifications a back chevron and a smaller title.

## Flows

1. **Add a diesel fill from anywhere.** Tap "+", then Add diesel fill. The Diesel page opens with its form already open; the address loses `?new=fill`, so Back or a reload does not open it again.
2. **Clear the waiting work.** On Home, tap Mark beside "4 not marked" → Attendance. Once saved, the count on Home, the Attendance tab and More drops the next time a page is opened (within 30 seconds).
3. **Find a vehicle.** Tap the search box, type "TS09", pick Vehicles, press Search → the Vehicles list opens searched for "TS09".

## Rules the user can notice

- "Trips to close" counts confirmed trips that started before today, exactly as the Trips screen's To close tab does.
- "Papers due" are FC, insurance, permit, pollution and road tax ending in the next 30 days (India's date); "expired" ones ended before today.
- Attendance counts only active, monthly-paid drivers; per-trip drivers are never "not marked".
- While the figures load, Home is already whole: the role's Today tiles with grey placeholders for the numbers, and placeholder rows in each section the role will see. Nothing jumps in later.
- If the figures fail to load, Home says so with Try again; the bar and More then show no counts.

## Where it lives

- Bar: `src/components/layout/mobileBottomNav/`; Add new: `src/components/layout/createSheet/`; More: `src/components/layout/mobileDrawer/`; top bar: `src/components/layout/mobileTopBar/`.
- Home: `src/components/mobileDashboard/`, `src/app/admin/page.tsx`; figures: `GET /api/home/summary` (`src/app/api/home/summary/`), `src/hooks/useHomeSummary.tsx`; loan figures shared with `/api/loans` in `src/services/loanSummary.ts`.
- Opening a form from a link: `src/hooks/useOpenFromLink.ts`.
- Search: `src/components/searchPage/`, `/admin/search`; Notifications: `src/components/notificationsPage/`, `/admin/notifications`; its settings: `src/components/alertSettingsPage/`; the banner: `src/components/alertBanner/`.
- Parts: `src/ui/mobile/`. Rule: `.claude/rules/phone-layout.md`.
- Tests: `test/app/api/home/summary.test.ts`, `test/components/mobileDashboard/`, `test/components/layout/createSheet.utils.test.ts`, `test/components/searchPage/`, `test/components/notificationsPage/`, `test/scripts/morningAlerts.test.ts`, `test/public/sw.test.ts`, `e2e/features/notifications/`, `test/ui/mobile/`, `e2e/features/smoke/mobile-layout.spec.ts`, `e2e/features/smoke/driver-role.spec.ts`.
- Flutter: `../mobile_sslogistics/lib/features/dashboard/data/home_summary_models.dart` (the model) and `widgets/driver_home.dart` (a driver's Home, where the diesel card opens the list because the app has no bottom bar yet); the office Home is not rebuilt yet.

## Why it works this way

[0026](../decisions/0026-phone-redesign.md), [0029](../decisions/0029-ios-status-bar-tint.md), [0030](../decisions/0030-phone-scale-drawn-at-full-size.md), [0031](../decisions/0031-phone-bar-with-add-new-and-home-summary.md), [0032](../decisions/0032-phone-search-opens-a-list.md), [0033](../decisions/0033-phone-parts-in-src-ui-mobile.md), [0036](../decisions/0036-phone-more-groups.md).

## Not built / open questions

- Search across every module (needs its own server route and the user's yes).
- "Salaries due" in Money, and individual rows (a named vehicle's insurance) in Needs you; the summary gives counts only.
- Client payment, EMI payment and salary advance open their page, not the form itself.
- The phone app's driver Home still shows the month's diesel for all vehicles, not the driver's own days.
- The Flutter app's office Home and bottom bar.
