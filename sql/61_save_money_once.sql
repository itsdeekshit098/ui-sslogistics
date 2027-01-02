-- The same payment is never recorded twice.
--
-- When the signal drops during a save, nobody can tell whether the payment was
-- recorded. Pressing Save again used to add a second row, in ledgers where
-- nothing can be deleted. Each save now carries a one-time number (save_id),
-- and the unique indexes below refuse a second row with the same number, even
-- when both arrive at the same moment. The route then answers with the row
-- already there. See src/lib/saveOnce.ts and docs/decisions/0051.
--
-- Older rows, the daily EMI job, reversals, carried-forward amounts and the
-- Flutter app have no number. Any number of rows may have none.
--
-- Foreclosing (sql/55) and settling a month (sql/50) need no number: a loan is
-- closed once and a month settled once.
--
-- Until this file is applied, saving works as before, without the protection.
-- Run this in the Supabase SQL editor, on dev first. Safe to run twice. It
-- changes no rows. The DOWN section at the bottom (commented out) undoes it.

begin;

alter table loan_payments         add column if not exists save_id uuid;
alter table funding_entries       add column if not exists save_id uuid;
alter table client_ledger_entries add column if not exists save_id uuid;
alter table driver_salary_entries add column if not exists save_id uuid;

create unique index if not exists uq_loan_payments_save_id         on loan_payments (save_id);
create unique index if not exists uq_funding_entries_save_id       on funding_entries (save_id);
create unique index if not exists uq_client_ledger_entries_save_id on client_ledger_entries (save_id);
create unique index if not exists uq_driver_salary_entries_save_id on driver_salary_entries (save_id);

commit;

-- The API reads the list of columns once; tell it to read it again.
notify pgrst, 'reload schema';

-- ---------------------------------------------------------------------
-- DOWN (manual rollback): the numbers are lost, no payment is.
-- ---------------------------------------------------------------------
-- alter table loan_payments         drop column if exists save_id;
-- alter table funding_entries       drop column if exists save_id;
-- alter table client_ledger_entries drop column if exists save_id;
-- alter table driver_salary_entries drop column if exists save_id;
