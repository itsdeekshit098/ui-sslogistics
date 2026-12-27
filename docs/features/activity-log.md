# Activity log

**Filters:** person (name or email; on desktop also a vehicle, driver or client), the part of the app (desktop), what happened (added, changed, deleted or reversed) and a date range, on the web and in the app. Entries about a driver, vehicle or client show the current name.

## Purpose

A record of who changed what across the system.

## Who can do what

| Action | Super admin | Admin | Staff | Driver |
|---|---|---|---|---|
| Read the log | Yes | Yes | No | No |
| Clear old entries | Yes | No (button hidden, server refuses) | No | No |

Staff can't read it because entries record salaries, loan and funding amounts and bank accounts ([0025](../decisions/0025-activity-log-for-admins-only.md)).

## The screen

Desktop: see [desktop-pages.md](desktop-pages.md#activity-log). Repeated entries are one line there; every entry is still reachable.

On a phone each entry is one row: an icon for the part of the system coloured by what was done (green added, blue changed, amber undone or reversed, red removed), what was done in words, what it was done to, who did it and the time, under day headings (India time). Opening a row shows every recorded field in full.

The phone list has a "Search person" box, a Filters button and a "⋯" menu (Refresh, and for a super admin Clear old logs); more entries load as you scroll.

Mobile app: the same labels, colours and day headings, as cards that open in place.

While loading: the first load and a new page show a skeleton of the list (the page also scrolls back to the top of the list); **Refresh** keeps the rows on screen, dimmed. On a phone, more entries load at the end of the list with "Loading…" and the ones already shown stay. The mobile app shows a spinner on its refresh button and a thin progress bar under the title.

## Flows

1. **See what changed:** tap or click a row; tap again to close it. Several rows can be open.
2. **Clear old entries** (super admin): choose how old, check the count, type `DELETE`, confirm.

## Rules the user can notice

- An update shows the **new** values only; the log does not store what was there before.
- A row with nothing else recorded says so when opened.
- Nothing from the last 60 days can be cleared.

## Where it lives

- Web: `src/app/admin/activity-log/`
- API: `src/app/api/activity-log/route.ts`; entries are written by `src/lib/activityLog.ts`
- Tests: `test/app/admin/activity-log/`, `test/app/api/activity-log/`, `e2e/features/activity-log/`
- Mobile app: `../mobile_sslogistics/lib/features/activity_log/`

## Why it works this way

- [0021](../decisions/0021-activity-log-rows-open.md): rows open instead of showing everything at once.

## Not built / open questions

- Showing the previous value beside the new one (needs the update routes to record it).
