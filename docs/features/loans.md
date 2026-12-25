# Loans

## Purpose

Track the bank and finance-company loans the business owes: who borrowed, from which lender, on what vehicle or collateral, how much is still outstanding, and which EMIs are due or late. The same page also holds private borrowings, money lent out, and an EMI calendar (those three have their own notes under "The screen").

## Who can do what

| | Admin / superadmin | Staff | Driver |
|---|---|---|---|
| Open `/admin/loans` and a loan | Yes | No — the page is blocked and the API answers 403 | No — same |
| Create, edit, delete a loan | Yes | No | No |
| Record a payment, bounce an EMI, reverse a payment | Yes | No | No |
| Open the documents of a loan | Yes | No | No |

Loans are locked to admins on every method, **reading included** (`requireStrictAdminAuth`), because they hold EMIs and personal borrowings. Neither the page nor the Flutter app shows the entry point to staff or drivers.

**Editing terms:** changing the first EMI date, EMI day, amount or count updates unpaid installments in place (bounced and waived flags stay). Paid installments are untouched. The count can't be lowered past an installment with any payment history, a reversed one included ([0024](../decisions/0024-installments-with-history-are-never-deleted.md)).

## The screen

### List — `/admin/loans`, tab "Loans"

**Columns:** Loan (lender; type, vehicle and number beneath), In Whose Name, EMI, Outstanding, Next EMI, Paid (with the last EMI date) and Status. On a loan, **Mark Paid** is always visible in the schedule.

**While loading,** the summary cards are shown with placeholders for their figures, here and on the loan and funding pages.

Top to bottom on desktop:

1. **Header** "Loans" with a primary button. The button follows the tab: "New Loan" on Loans, "Add Funding" on Private Fundings, "Lend Money" on Lent Out; none on the calendar.
2. **Five summary tiles** across all *active* loans (the filters below do not change them): Total Outstanding, Monthly EMI Outgo, Due This Month, Overdue (count, with the amount underneath), Active Loans. Clicking the Overdue tile when it is not "None" switches to the loans list with "Overdue only" on.
3. **Tabs:** Loans, Private Fundings, Lent Out, EMI Calendar. The last three load the first time they are opened.
4. **Search box** — "Search by loan number or collateral…", applied half a second after typing stops.
5. **Filters** button opposite the search box. It opens a drawer with Status (All / Active / Closed / Foreclosed), "Overdue only", loan type, borrower, lender and **Sort by** ("Ending soonest", the default, or "Newest first"); nothing changes until Apply. The button counts the filters in use (not the sort), and "Clear all" removes them.
6. **The table**, one row per loan: Type (with loan number underneath), In Whose Name (Firm or Person), Lender / Collateral (vehicle number or collateral text), EMI, Paid (`3 / 36 - 33 rem` with a progress bar), Outstanding, Next EMI (date and "in 3 days"; red with "N overdue" when something is late), Last EMI (date and "in 5 months" for active loans), Status badge.
7. **Pagination** — 10 rows by default, page size selectable.

Clicking a row opens the loan. Row actions (Documents for everyone who can see the page; Edit and Delete for admins) appear on hover or keyboard focus. Delete asks for confirmation.

Empty states: "No loans yet" with a "New Loan" button when nothing exists; "No loans match" with a "Clear filters" button when filters or search hide everything.

**Phone (390px):** the list shows the active loans. Under it, a **Closed loans** row with their count opens the closed and foreclosed ones, with "Back to active loans" above them. A search looks at every loan. Filters has Active, Closed and foreclosed, All loans, Closed and Foreclosed. The filters open as a bottom sheet; loans are one list of rows (lender, vehicle plate or loan type, outstanding, and "Overdue 3 days" in red, "Due in 2 days" in amber or the next date). The EMI calendar is a month grid with a dot under each EMI date and that month's EMIs listed below, overdue first. The loan page has a head, tiles and tabs; **Record payment** in the top bar opens "Record EMI payment" with the amount on the button ("Record ₹20,000").

### Detail — `/admin/loans/[id]`

- **Header:** lender name (or loan type), a status badge, and one line of facts: type · "in the name of …" · vehicle or collateral · loan number · "Disbursed X of Y principal" (only when they differ) · "Debits from <account> (mandate type)". A back link returns to the list.
- **Header buttons — Prepayment, Charge, Foreclose** — appear only for admins and only while the loan is Active.
- **A foreclosed loan** shows the Foreclosed badge, **Final payment** in place of Outstanding, and "Closed on" its date. Its unpaid EMIs read "Stopped", with no days late and no buttons. On a phone the two tiles are Final payment and Closed on, and the bottom Record payment bar is gone. In the list it owes ₹0, has no next EMI, and says "closed" with the date instead of when it ends.
- **Hero card:** Outstanding (large), with an "Overridden" badge and an explanation when the lender's figure was typed in; Principal, Total Payable, Flat ROI (an estimate from the schedule, "—" when it can't be worked out); "N of M installments paid", the next due date, a progress bar.
- **Three tiles:** Total Paid, EMI (with "Due day 5 of each month"), Overdue (count and amount).
- **Tabs** Schedule · Payments, underlined; Payments shows how many there are (web and app).
- **Tab "Schedule":** one row per installment — #, Due Date (with "in 3 days" / "2 days ago" while unsettled), Amount, Paid, Status (Paid, Partly paid, Overdue, Pending, Waived, Bounced), and an Action column with **Mark Paid** (not on paid or waived rows), **Bounced**, or **Clear** (when an installment is flagged).
- **Tab "Payments":** newest first with date, type (EMI, Prepayment, Foreclosure, Charge / Penalty, Adjustment; a "Reversal" badge on correcting rows), notes, amount, reference or method, and a **Reverse** button. A reversed payment and its reversal both stay listed; the reversed one is struck through.

The Mark Paid, Bounced, Clear and Reverse buttons are invisible until you hover or tab to a row on desktop, so a 60-row schedule isn't a wall of buttons. On a touch device (no hover) they are always visible. On phones the schedule and payments become cards, with payments as a timeline.

### EMI Calendar tab

A month picker (arrows and a month calendar) with the month's total due. Dates are grouped into cards listing each installment with lender, borrower, vehicle, "EMI 7", status badge and amount still to pay. Overdue days come first whatever their date, then the rest in date order; today is badged "Today". Closed loans never appear. While a month loads, placeholder day cards show and the total reads "—"; a failed load shows the reason with a retry, and the other tabs are unaffected.

### Private Fundings and Lent Out tabs

Lists of money borrowed from private funders and money lent to individuals, filtered and sorted from a Filters drawer, opening `/admin/fundings/[id]`. They are kept on separate tabs and never added together. These have their own rules; see `.claude/rules/database-and-money.md` and (when written) a fundings page here.

## Flows

**Create a loan**
1. Click "New Loan" → form: Loan Type* , In Whose Name*, Lender, Loan Number, Vehicle, Other Collateral, Auto-debit from (bank account), Mandate, Principal*, Disbursed, Interest Rate (% p.a.), Start date*, First EMI date*, EMI*, EMI day of month*, Total installments*, Processing Fee, Outstanding Override, Notes. Dates are chosen from a calendar (the field shows "1 Jan 2026"); amounts take up to two decimals and refuse an exponent or a minus sign as you type; choosing the start date prefills the first EMI a month on (never past that month's end: 31 Jan → 28 Feb) and the EMI day. Required fields that fail on Save get a red border and a message under them; a field the form fills in for you (the first EMI date and the EMI day) loses its message at once.
2. Save. The whole schedule is generated at once: one installment a month from the first EMI date, on the EMI day (clamped to short months — day 31 falls on the 28th/29th in February and goes back to the 31st in March). The first installment keeps the exact date you gave.
3. Errors show in the form. Server limits: loan type must exist in the loan-type list; money must be positive, at most ₹100 crore, at most 2 decimals; interest 0–100%; EMI day 1–31; installments 1–600; first EMI not before the start date; notes up to 500 characters.

**Edit a loan** — row action "Edit". Changing EMI terms rebuilds the *unpaid* part of the schedule; installments already paid against are left alone. The server refuses a change (400) that would cut the schedule shorter than an installment that already has money against it. The form has **no status field**.

**Mark an EMI paid**
1. Hover a row → "Mark Paid". The dialog shows the installment number, due date and still-due amount, and pre-fills the amount with what is still due.
2. Change the amount for a part payment; set Paid On (today by default), method, reference (UTR / cheque no.) and notes.
3. "Record". Errors appear under the form and scroll into view.
4. The page refreshes: row status becomes Paid or Partly paid, Total Paid and Outstanding change, the payment appears on the Payments tab.

The server refuses: an amount over what is still due on that installment (400, "record the extra as a prepayment"), an already paid (409) or waived (409) installment, a date in the future or before the loan started, an amount that is zero, too large or has more than 2 decimals.

**Prepayment / Charge / Foreclose** — header buttons, same dialog, no installment attached. A prepayment lowers Outstanding without changing dates. A charge (bounce fee, penalty) is recorded but **never** lowers Outstanding.

**Foreclose** opens with the outstanding already filled in; change it to the lender's final figure, which may be higher or lower (the difference is not recorded as an adjustment). It says "This closes the loan. The N unpaid EMIs stop. Ask the bank to stop the auto debit too." **Pay and close loan** records the payment and sets the loan to Foreclosed, closed on the payment date, both or neither. The server refuses (409) a loan that isn't Active, so a double tap makes one payment.

**Flag an EMI as bounced** — "Bounced" on the row; "Clear" removes the flag. A bounced installment counts as overdue and shows in red. (The server also accepts "waived", but the web page has no Waive button.)

**Reverse a payment** — "Reverse" on a payment → confirm dialog ("Both the original and the reversal stay visible in the log"). A new row dated today is added, noted "Reversal of #<id>". Reversing the same payment twice gives 409; a reversal cannot be reversed (the button is hidden and the server answers 400). Reversing the foreclosure payment also makes the loan Active again and clears its closing date, and the dialog says so; reversing any other payment never changes the status. On a phone it is **Undo payment** (or charge, or foreclosure): the sheet shows the payment and says what happens to its EMI (unpaid, overdue again, or still partly paid). Undoing the foreclosure that closed a loan says the loan becomes active again.

**Delete a loan** — row action "Delete" → confirmation. Refused (400) if the loan has any recorded payment, or any private funding is linked to it.

**Documents** — row action "Documents" opens the loan's files (images, PDF, plain text).

## Rules the user can notice

- **Outstanding is never typed in** (except the optional Outstanding Override that matches a lender's statement, shown with an "Overridden" badge). It is worked out from the schedule and payments by the database, so the list, the detail page, the tiles and the calendar all show the same number.
- **What "overdue" means:** an installment that is Overdue or Bounced. A **part-paid installment past its due date does not count** — paying part of a late EMI makes the whole EMI vanish from the Overdue tile and "Overdue only" filter, while the EMI Calendar still lists it. This is deliberate: EMIs are taken in full by the bank mandate, so a part payment only happens if an admin types one in by hand ([0005](../decisions/0005-closed-loans-are-not-overdue.md)).
- **A foreclosed loan owes nothing**, whatever its schedule says: no outstanding, no EMIs left, none next or overdue, on every screen (`loan_balances`, `sql/55`).
- **Closed and foreclosed loans** are left out of the Overdue tile, the "Overdue only" filter, the calendar and the summary tiles, even though their unpaid schedule rows still exist. A **Defaulted** loan is not excluded from the "Overdue only" filter.
- **Daily auto-payment:** every day a scheduled job records an EMI payment on its due date (method "AUTO") for any active loan's installment that is past due and Overdue or Partly paid, assuming the mandate went through. It skips Bounced installments, and any installment whose automatic payment someone has reversed: that one stays overdue until a payment is recorded. You will see these rows on the Payments tab with a note explaining it; reverse one if the lender says it wasn't paid. See decision 0001.
- **Sort order:** "Ending soonest" puts active loans first with the nearest last EMI on top, then closed loans, most recently ended first; "Newest first" sorts by start date.
- **"Due This Month"** counts active loans whose next unpaid EMI is on or before the last day of this month, so a loan with a late EMI counts here too.
- **Dates use India time** for "today" on the server.

## Where it lives

- **Pages:** `src/app/admin/loans/page.tsx`, `src/app/admin/loans/[id]/page.tsx`. Access in `src/lib/routePermissions.ts` (`/admin/loans` → admin, superadmin).
- **Components:** `src/components/loansPage/` (list, `loanMobileCard.tsx`, helpers), `src/components/loanDetailPage/` (detail, `loanPaymentModal.tsx`), `src/components/loanModal/` (create/edit form), `src/components/loanAttachmentsModal/`.
- **API:** `src/app/api/loans/route.ts` (GET list + summary, POST, PUT, DELETE), `[id]/route.ts` (GET one loan with schedule and payments), `[id]/payments/route.ts` (POST payment, PUT bounce/waive flag), `[id]/payments/[paymentId]/reverse/route.ts`, `calendar/route.ts`, helpers in `loans.utils.ts`.
- **Database:** `sql/31_add_loans.sql` (tables, `loan_balances`, `loan_installment_state`), `sql/41_fix_charge_installment_state.sql`, `sql/44_add_loan_attachments.sql`, `sql/55_foreclosure_closes_loan.sql` (`foreclose_loan`, `reverse_loan_foreclosure`, and what a foreclosed loan owes).
- **Scheduled job:** `scripts/check-loan-emis.js`, run by `.github/workflows/check-loan-emis.yml`.
- **Rules:** `.claude/rules/database-and-money.md`, `.claude/rules/platform-ops.md`, `.claude/rules/live-testing.md`.
- **Tests:** `test/app/api/loans/` (list, utils, calendar, `[id]` with payments and reverse), `test/components/loansPage/loansPage.utils.test.ts`, `e2e/features/loans/loans.spec.ts`, `loading.spec.ts`.
- **Flutter:** `../mobile_sslogistics/lib/features/loans/` (list, detail, due-soon screens; filter, form and payment sheets). Its detail menu offers Prepayment and Foreclosure and "Mark Bounced".

## Why it works this way

- [0001 — Overdue EMIs are auto-settled by the daily job](../decisions/0001-auto-settle-overdue-emis.md)
- [0005 — Closed and foreclosed loans never count as overdue](../decisions/0005-closed-loans-are-not-overdue.md)
- [0006 — Open loan product questions](../decisions/0006-open-loan-product-questions.md)

## Not built / open questions

Open product questions (from `.claude/rules/live-testing.md`) — not changed, ask the owner:
- Should a **waived** EMI reduce the loan's outstanding?
- Should payments be **blocked on closed or foreclosed loans**? Today the server accepts any but a second foreclosure. The schedule still shows "Mark Paid" on unpaid rows of a Closed loan (a Foreclosed one shows none).

Gaps found while writing this page:
- **A loan's status can't be changed from the web.** The edit form has no status field; Foreclosing sets Foreclosed; Closed and Defaulted are set only by calling the API. Yet deleting a loan that has payments is refused with "Mark it CLOSED, FORECLOSED, or DEFAULTED instead" — the page offers no way to do that.
- **No Waive button on the web** (the API supports it; the Flutter app's menu was only checked for "Mark Bounced").
- The status filter has no Defaulted.
- Staff cannot see loans at all; there is no read-only view for them.
- Whether row actions (Documents, Edit, Delete) are reachable by touch on a phone was not checked here.

## Live test, 29 Nov 2026

The vehicle dropdown in the loan form searches by number, company and model, and says when the list could not be loaded. Saving shows a short message.
