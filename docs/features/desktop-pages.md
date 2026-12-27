# The website from 768px wide, page by page

_Written on 2026-12-27, when the desktop design was finished. Menu, top bar, Home and sign-in are in [desktop-home.md](desktop-home.md). Rules and phone screens are in each module's own page._

## The same everywhere

- **A list** is one card: search and filters on top, the table, then a line of totals or paging. The name opens the record or its form. Everything else you can do to a row is in its **⋯** menu, which is always visible.
- **Filters** open in a pop-up; nothing changes until **Show results**. The button counts the filters in use.
- **Forms and questions** open in a pop-up over the page. Escape and × close it, and it asks before throwing away typed text. While saving, it can't be closed.
- **A question before something can't be taken back** names the record, says what will happen, and has a safe button beside a red one that names the action.
- **States:** placeholders while loading; "… did not load" with Try again; a line saying what to try when nothing is found.
- **Number plates** read as on the plate, `TS 09 UB 4521`, and never break across lines.
- Light and dark, from 1024 to 1920px wide. At 1024 some cells take several lines.

## Trips

Tabs with counts: **To close**, **Upcoming**, **Completed**, **Cancelled**, **All**. Search by customer, place or phone, and a **Dates** button (this week, this month, last month, or two dates). A row shows the customer, route, dates, vehicle and driver, and what is left to collect, or received and profit once completed. **Close trip** is on the row. A click on the customer opens the whole trip at the side. Booking, closing and recording a finished trip are pop-ups. There is no "Paid by" on a trip, because the database has none.

## Vehicles

Filters in a row with counts: All, Papers to renew, Active, Idle, Maintenance; **More filters** for the rest. Vehicles with an ended paper come first. One **Papers** column says what is wrong, with **Renew** or **Papers** beside it. The ⋯ menu has photos, edit and delete.

**A vehicle's page:** papers by what needs doing, loan (admins), about, last fills, trips, repairs and photos, with **Log a repair** and **Add diesel** on top.

**Papers:** all six in one pop-up, the most urgent first. Photos are made smaller before they are sent. A PDF over 4 MB is refused before it is sent.

## Diesel

Every fill, newest first, with the driver under the plate; choosing one vehicle adds its average mileage and an odometer column. **Below usual** shows only when the mileage is under what the vehicle is expected to give. "Little for a full tank" and "Tank holds 200 L" point at a fill that looks wrong. **Details** in the ⋯ menu has the rest of the fields.

## Repairs

Three figures (spent, still open, off the road), then the list. **Mark fixed** on an open repair asks where the vehicle is now, if it is marked Maintenance ([0045](../decisions/0045-a-fixed-repair-asks-where-the-vehicle-is.md)). Logging a repair is one form: what was wrong and the mechanic's work are picked from the app's own lists, as boxes to tick. The vehicle, date and kind can't be changed afterwards.

## Warranty and mechanics

**Warranty:** parts, the one ending soonest first, with days left. The length is in months or years.
**Mechanics:** name, place, phone with a copy button, and what they work on.

## Drivers and app login

**Active** and **Not active** with counts. The App login column says No login, Can sign in, or what is waiting. The ⋯ menu has Edit details, App login, Salary, Mark not active and Delete driver. A first password shows once, with **Copy both**.

## Attendance

**Day:** the date, "N of M marked" (drivers paid each month only) over a bar, then "N not marked yet. Mark them as:" with **Full day**, **As yesterday** and **Absent**. These fill only drivers not marked yet, and never a driver paid per trip; **As yesterday** is disabled when there is nothing to copy. Filters with counts: All, Not marked, Off, Shift A, B, C. The shift line under a name opens **Shifts a day**. Staff and drivers see each mark as words, not buttons.

**Month:** a table of drivers by day, with totals and Export.

## Salaries

The month with its net pay so far, a red line when an earlier month is unpaid, an amber line for drivers left out of the total, then one row per driver with one button for the next step: Give advance, Set salary, Enter trips or Pay. A driver's name opens the month in full: how the pay was worked out, advances and deductions with Undo, pay history. Paying warns about days not marked, because they are paid in full. A settled month is locked until the payment is undone. **Set salaries** lists every driver paid each month.

## Loans

Tabs: **Bank loans**, **Borrowed**, **Lent**, **Calendar**. Overdue EMIs come first in a red card with **Mark paid**; then active loans, then the ones that ended.

**A loan's page:** left to pay, paid so far and overdue, then EMIs and Payments, with the loan's details beside them. **Mark paid**, **Mark as bounced**, **Pay early**, **Add a charge** and **Foreclose**. A payment is undone from the Payments tab. **A foreclosed loan** shows its final payment and the day it closed; undoing that payment opens the loan again.

**Calendar:** a month grid of EMI dates, overdue ones first beside it.

**Money borrowed and lent** (`/admin/fundings/[id]`): interest due, principal left, total owed; tabs Interest by month, Entries and Rate changes.

## Clients

Ordered by who owes most. **A client's page:** they owe you, billed so far, received so far, then Statement (what is owed after each entry, papers, Undo), Contacts and Vehicles. A client with history can't be deleted, so the question offers **Mark not active** instead.

## Firms and owners, bank accounts

**Firms and owners:** firm or person, ours or outside, and how many vehicles. **Bank accounts:** your own accounts and how many EMIs come out of each. Deleting one names the loans or clients that use it.

## Activity log

Search by person or vehicle; filters for the part of the app, what was done, who and when. The same change to the same thing by the same person on a page is one line with "4 times"; opening it shows every entry. Refresh and (super admin) Clear old entries are in the ⋯ menu.

## Sessions and settings

**Sessions** (super admin): each person, role, last sign-in and devices; the count opens the list of devices, and one unused for two months is pointed out. The ⋯ menu has Sign out everywhere, Set a new password (8 characters or more) and Block this user. The last two also sign the person out everywhere. **Unblock** is on the row.

**Settings:** maintenance mode and the lowest app version, each with its own pop-up, then the lists used in forms: add, turn off, delete.

## Kept, though the design does not draw them

The All tab on Trips · yearly and fixed interest, "Left to pay, as the bank says", sort order and lender filters on loans · "Paid ahead" on clients, the reference on a bill, company or person filter · photo select and zip download · diesel Details and litre warnings · electrical and mechanical split of repair costs · deleting a mechanic · Today and the month picker on attendance · driver photo link · search and totals on salaries · Refresh, "what was done" and paging on the activity log · turning a list option off.

## Drawn, but the app's rule wins

- **Staff and marking a repair fixed:** the server allows admins only, so staff have no button.
- **Staff** can't edit or cancel a booking, or edit a vehicle or a driver.
- **Deleting a loan with payments** is refused.
- **Warranty in days** and **"Paid by" on a trip** are left out.
- **"The newest version is …"** in Settings is left out: the app doesn't know it.

## Where it lives

`src/components/*/…Desktop.tsx` (one per page), shared parts in `src/ui/patterns/` (`listCard`, `rowMenu`, `recordParts`, `enterpriseTable`) and `src/components/desktopParts`. `useIsMobile()` picks the phone or the desktop tree. Why: [0043](../decisions/0043-one-desktop-look.md), [0044](../decisions/0044-desktop-menu-home-and-pages-you-cant-open.md).
