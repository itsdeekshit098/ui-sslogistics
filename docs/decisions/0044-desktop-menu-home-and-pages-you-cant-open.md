# 0044 — Desktop menu, Home with names, and saying why a page won't open

- **Status:** Accepted
- **Date:** 2026-12-25
- **Area:** desktop (768px and wider): menu, top bar, Home, sign-in, `GET /api/home/details`, the middleware

## Situation

The desktop's Home was a grid of tiles that repeated the menu. The phone's Home already said what is waiting. The approved desktop design does too, and adds names: which lender, which vehicles, whose trips. The summary the phone and the Flutter app use has only counts. Also, a person who opened a page their role can't see landed on Home with no word why, and after a sign-out lost the page they were on.

## Options considered

1. **Add the names to `/api/home/summary`.** One request, but every page asks for it (the menu's counts), and so does the app; it would get slow for all of them.
2. **Work the names out in the browser** from the lists. Many requests, and rules about money in the client.
3. **A second read-only route, asked for by the desktop Home alone.**

## Decision

Option 3.

- `GET /api/home/details` is for the office (staff and admins). Staff get `money: null` and no amount to collect; the money tables are not even read for them. Nothing is stored. `/api/home/summary` is unchanged.
- Counts on Home, the menu and the phone all come from the summary, so they can't disagree. If the details fail, Home keeps the counts with shorter lines.
- The tile grid is gone: every page is in the menu. The menu starts open and remembers the last choice in that browser (`ss-menu-open`).
- The top bar's search opens one list already searched, as on the phone (0032). `/` opens it, but not while typing or with a pop-up open.
- The middleware sends a page the role can't open to `/admin?denied=<page>`. Desktop then says why; the phone shows Home as before. The page checks the role itself, so a made-up link shows nothing.
- `/login` gets `next=<page>`. Only addresses under `/admin/` are accepted, and only a page that person may open is used. The phone still goes to Home.

## Consequences

- The desktop Home makes one more request. It adds up loans, private loans and this month's salaries on every visit.
- Home keeps two lines the design does not draw, because the phone has them: a trip that needs a driver, and papers that end soon.

## Where it shows up

`src/components/desktopHome/` · `src/components/layout/desktopHeader/` · `src/components/layout/sidebar/` · `src/app/api/home/details/` · `src/lib/returnPath.ts` · `src/lib/pageAccess.ts`
