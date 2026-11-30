# 0024 — An installment with payment history is never deleted

- **Status:** Accepted
- **Date:** 2026-11-30
- **Area:** loans (`src/app/api/loans/route.ts`, `sql/54`)

## Situation

Changing a loan's terms rebuilt the schedule by deleting every installment without a live payment. Payments cascade with their installment (`sql/31`), so a reversed payment and its reversal were erased, and a failed read of the payments would have erased them all. Found in a code review.

## Options considered

1. **Protect installments with any payment row, and leave them unchanged.** Keeps history, but an installment whose payment was reversed would keep the old amount and date.
2. **Update rows in place by installment number.** Chosen: rows keep their id, so payments and bounced or waived flags stay.
3. **Only change the database constraint.** Would turn the edit into a 500.

## Decision

Rows are updated in place; paid ones are left alone; only rows past a shorter end with no payment history are removed. A failed read refuses the change. `sql/54` makes the database refuse deleting an installment that has payments. The schedule is written before the loan row, so saving again retries after a failure.

## Consequences

- The installment count can't be lowered past one with a reversed payment.
- The write is not one transaction across both tables; a retry repairs it.

## Where it shows up

`test/app/api/loans/route.test.ts`, `sql/54_keep_payments_when_installment_is_removed.sql`, [features/loans.md](../features/loans.md).
