# 0049 — One morning list, an alert of its own only for what can't wait, and a page that shows the work itself

- **Status:** Accepted
- **Date:** 2026-12-29
- **Area:** notifications: `scripts/morning-alerts.js`, `scripts/lib/`, `public/sw.js`, `src/components/notificationsPage/`, `src/components/alertSettingsPage/`, `src/components/alertBanner/`, `src/services/attention.ts`, `sql/60`

## Situation

Three jobs ran at 8:30 am, each sending its own alerts, so one morning could bring ten. The words were long ("EMI overdue by 1 day. ₹41,300 for … was due on …"), every alert had the same icon, and the Notifications page was a list of saved messages: an EMI was there three times ("due tomorrow", "1 day late", "7 days late") and disappeared once read, paid or not.

## Options considered

1. **Shorter words only** — rejected: still ten alerts.
2. **Everything in one morning message** — rejected: what is late would be hidden in a list.
3. **An alert each for what is late, ends today or is tomorrow; one list for the rest** — chosen.

## Decision

- **One job** (`scripts/morning-alerts.js`) replaces the three. It runs the same three checks on the same days, saves a notification per person for each thing, then sends each person's alerts together. A check that fails does not stop the others, and the job still ends in error so it is seen. Running it twice sends nothing twice: what was saved is what was sent. EMI auto-settle is unchanged ([0001](0001-auto-settle-overdue-emis.md)).
- **The page shows the work, not the message.** Late and Coming up are read live from the EMIs, papers and trips (`src/services/attention.ts`; Home reads its papers through the same code). A row goes when the job is done. Today and Earlier are what people did, one row per person, kind and day.
- **"Mark paid" on an alert only opens the payment form.** It never records a payment.
- **The phone picks the icon and buttons from its own fixed list** (`public/sw.js`). A message sends a name, never a web address.
- **One alert per thing on Android:** a new one takes the old one's place, and "paid" silently replaces "late". Not on iPhones, which can't replace an alert.
- **Settings are per person** (`sql/60`): Coming up (on), What others did (off), Show amounts (on). Late can't be turned off. They stop the alert, never the row on the page.
- **A banner from the top** while the website is open, only on a phone without push, so nobody is told twice.
- **The Flutter app** gets the new words and one push per thing, as before. It does not read the settings.

## Consequences

- "What others did" starts off, so phones that got a push for each diesel fill and vehicle change stop getting them until the person turns it on.
- Notifications are now kept 60 days. The papers job used to delete all of them after 5, which made the other jobs forget what they had sent: a part of the reason reminders came again.
- The list only names things on the days the checks use (papers 30 and 7 days, trips 3 days, the last EMI 7 days). The page shows everything in between.
- An EMI paid in part and past its day still gets a late alert but is not under Late, because Home and the loan totals don't count it as late ([0005](0005-closed-loans-are-not-overdue.md)).
- `src/lib/webPush.ts` and `scripts/lib/webPush.js` stay two copies; `src/lib/alertSettings.ts` and `scripts/lib/morningPlan.js` hold the same defaults (a test compares them).
