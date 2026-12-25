# 0034 — A month settled short is added to the next month's pay

- **Status:** Accepted
- **Date:** 2026-12-23
- **Area:** salaries — settling, `driver-salaries.utils.ts`

## Situation

When a month was settled for less than the net pay, the gap was stored as a `DEDUCTION` on the next month (`sql/50`) and the pay rule subtracted it. The driver lost the money twice: owed ₹30,000, paid ₹29,000, and then paid ₹29,000 again instead of ₹31,000.

## Options considered

1. **A new entry type for it in the database.** The clearest name, but it needs a SQL file applied by hand; until then every short settlement would fail. Rows already stored would still be wrong, and the ledger is append-only, so they can't be rewritten.
2. **Read the row for what it is.** Only a settlement sets `settlement_id`, so a `DEDUCTION` with one can only be a shortfall. Count it as money owed to the driver. No SQL, and rows already stored come right.

## Decision

Option 2. `isShortfallOwed()` decides it, in one place. The amount is its own figure, `owed_from_last_month`, never part of `deductions`, on the sheet, the driver window, the CSV and the app. An overpayment is still an advance on the next month.

## What it costs

- The stored word (`DEDUCTION`) is the opposite of what the row means. Anything reading `driver_salary_entries` directly must check `settlement_id`.
- A month that was already settled **after** a short month was paid from the wrong figure. Its record of what was paid does not change, but its window now says the figures have changed since it was settled. To put it right, undo that settlement and settle it again with what was really paid: the difference then carries to the next month.

To list the settled months this touches, run in Supabase (it only reads):

```sql
select d.name, e.period_month, e.amount as left_out, s.net_pay_computed, s.amount_paid
from driver_salary_entries e
join driver_salary_settlements s
  on s.driver_id = e.driver_id and s.period_month = e.period_month
join drivers d on d.id = e.driver_id
where e.entry_type = 'DEDUCTION' and e.settlement_id is not null
order by e.period_month, d.name;
```

## Where it shows up

`src/app/api/driver-salaries/driver-salaries.utils.ts` · `src/components/salariesPage/` · `../mobile_sslogistics/lib/features/salaries/` · [salaries feature page](../features/salaries.md)
