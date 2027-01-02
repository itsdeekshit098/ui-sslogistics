# 0051 — A money save carries a one-time number

- **Status:** Accepted
- **Date:** 2027-01-02
- **Area:** `sql/61_save_money_once.sql`, `src/lib/saveOnce.ts`, `src/lib/callApi.ts`

## Situation

When the signal drops during a save, the payment may or may not have been recorded. Pressing Save again added it a second time, in ledgers where nothing can be deleted.

## Options considered

1. **Only warn** ("this may already be saved") — kept as well, but it relies on people reading it.
2. **Refuse the same amount for the same person within a few minutes** — rejected: two real ₹500 advances on one day do happen.
3. **Keep a separate table of answered requests** — rejected: the payment and the note of it are two writes, and a crash between them loses the protection.
4. **A one-time number on the ledger row itself, unique in the database** — chosen. The row and its number are one write.

## Decision

- The web sends `X-Save-Id` with every new record. The four ledger routes (loan payments, private loan entries, client entries, salary advances and deductions) store it; a unique index refuses a second row.
- The number is repeated only when the very same form is sent again within 10 minutes of a lost answer or a server error. Anything else is a new save.
- A repeat is answered with the row already there and `already_saved: true`. The screen says "It was already saved", and nothing goes in the activity log twice.
- The number is looked up before the amount is checked; otherwise a repeated EMI would be told "already fully paid".
- Foreclosing and settling a month need no number: each can only happen once.

## Consequences

- `sql/61` must be applied by hand. Until then saving works as before, without the protection.
- Changing the form before pressing Save again, or closing the page and entering it afresh, makes it a new save. The warning is what covers that.
- The Flutter app does not send the number yet, so it is not protected. It needs to send the same header, and repeat it on a retry.
- New loans, new private loans and new clients are not covered: they are seen at once in their list.
