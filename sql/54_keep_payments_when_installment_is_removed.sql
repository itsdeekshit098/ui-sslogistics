-- A schedule change must never delete payments.
--
-- loan_payments.installment_id was declared "on delete cascade" (sql/31), so
-- deleting an installment row silently deleted the payments recorded against it,
-- reversed pairs included. loan_payments is an append-only ledger. The API no
-- longer deletes an installment with any payment history (loans/route.ts); this
-- makes the database refuse it too, whatever code or hand-typed SQL tries.
--
-- "no action" is checked at the end of the statement, so deleting a whole loan
-- with no payments (the only delete the API allows) still works.
--
-- Apply by hand in the Supabase SQL editor. It changes no data.

alter table loan_payments
  drop constraint if exists loan_payments_installment_id_fkey;

alter table loan_payments
  add constraint loan_payments_installment_id_fkey
  foreign key (installment_id) references loan_installments(id) on delete no action;

-- DOWN
-- alter table loan_payments drop constraint if exists loan_payments_installment_id_fkey;
-- alter table loan_payments add constraint loan_payments_installment_id_fkey
--   foreign key (installment_id) references loan_installments(id) on delete cascade;
