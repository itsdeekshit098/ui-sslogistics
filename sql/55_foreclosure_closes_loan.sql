-- Foreclosing a loan closes it.
--
-- Until now a FORECLOSURE payment was only a row in loan_payments: the loan
-- stayed ACTIVE, so its unpaid EMIs went on counting as due and overdue, and the
-- daily job went on recording automatic payments against them.
--
-- Closing writes two rows (the payment, and the loan's status and closed_on),
-- and so does undoing it. Done as separate API calls, a failure between them
-- leaves a loan that is paid off but still active, or closed with nothing paid.
-- Each function body below is one transaction, so it is both or neither.
--
-- The amount is whatever the lender's final figure was. It often differs from
-- what the schedule says is left, and no adjustment row is added for the
-- difference. loan_balances therefore says a FORECLOSED loan owes nothing: no
-- outstanding, no EMIs left, none next, none overdue. Nothing is stored, and
-- reopening the loan brings its figures back. CLOSED and DEFAULTED loans are
-- read exactly as before.
--
-- Run this in the Supabase SQL editor. It changes no rows. Reversible via the
-- DOWN section at the bottom (commented out).

-- ---------------------------------------------------------------------
-- 1. Foreclose: record the final payment and close the loan
-- ---------------------------------------------------------------------

create or replace function foreclose_loan(
  p_loan_id bigint,
  p_installment_id bigint,
  p_amount numeric,
  p_paid_on date,
  p_payment_method text,
  p_reference text,
  p_notes text,
  p_user uuid
)
returns jsonb
language plpgsql
set search_path = public
as $$
declare
  v_status text;
  v_payment loan_payments;
begin
  -- The row lock makes a second tap wait for the first, then find the loan closed.
  select status into v_status from loans where id = p_loan_id for update;

  if not found then
    raise exception 'loan_not_found' using errcode = 'P0001';
  end if;
  if v_status <> 'ACTIVE' then
    raise exception 'loan_not_active' using errcode = 'P0001';
  end if;

  insert into loan_payments
    (loan_id, installment_id, payment_type, amount, paid_on, payment_method, reference, notes, created_by)
  values
    (p_loan_id, p_installment_id, 'FORECLOSURE', p_amount, p_paid_on, p_payment_method, p_reference, p_notes, p_user)
  returning * into v_payment;

  update loans
  set status = 'FORECLOSED', closed_on = p_paid_on, updated_by = p_user, updated_at = now()
  where id = p_loan_id;

  return to_jsonb(v_payment);
end;
$$;

-- ---------------------------------------------------------------------
-- 2. Reverse the foreclosure payment and reopen the loan
-- ---------------------------------------------------------------------

-- Returns the reversal row and whether the loan was reopened. Only the newest
-- foreclosure still standing is the one that closed the loan. A loan can carry an
-- older one, recorded before this file and never reversed; reversing that one
-- leaves the status alone. So does reversing one on a loan since marked DEFAULTED.
create or replace function reverse_loan_foreclosure(
  p_loan_id bigint,
  p_payment_id bigint,
  p_notes text,
  p_user uuid,
  -- Today in India, from the route: current_date is UTC on Supabase, which is
  -- still yesterday until 05:30 IST.
  p_today date
)
returns jsonb
language plpgsql
set search_path = public
as $$
declare
  v_status text;
  v_original loan_payments;
  v_reversal loan_payments;
  v_closing_id bigint;
  v_reopened boolean := false;
begin
  select status into v_status from loans where id = p_loan_id for update;
  if not found then
    raise exception 'loan_not_found' using errcode = 'P0001';
  end if;

  select * into v_original
  from loan_payments
  where id = p_payment_id
    and loan_id = p_loan_id
    and payment_type = 'FORECLOSURE'
    and reverses_payment_id is null;
  if not found then
    raise exception 'foreclosure_not_found' using errcode = 'P0001';
  end if;

  select max(lp.id) into v_closing_id
  from loan_payments lp
  where lp.loan_id = p_loan_id
    and lp.payment_type = 'FORECLOSURE'
    and lp.reverses_payment_id is null
    and not exists (
      select 1 from loan_payments r where r.reverses_payment_id = lp.id
    );

  -- A second reversal of the same payment hits uq_loan_payments_reverses here.
  insert into loan_payments
    (loan_id, installment_id, payment_type, amount, paid_on, notes, reverses_payment_id, created_by)
  values
    (p_loan_id, v_original.installment_id, 'FORECLOSURE', v_original.amount, p_today, p_notes, p_payment_id, p_user)
  returning * into v_reversal;

  if v_closing_id = p_payment_id and v_status in ('FORECLOSED', 'CLOSED') then
    update loans
    set status = 'ACTIVE', closed_on = null, updated_by = p_user, updated_at = now()
    where id = p_loan_id;
    v_reopened := true;
  end if;

  return jsonb_build_object('payment', to_jsonb(v_reversal), 'reopened', v_reopened);
end;
$$;

revoke all on function foreclose_loan(bigint, bigint, numeric, date, text, text, text, uuid) from public, anon, authenticated;
grant execute on function foreclose_loan(bigint, bigint, numeric, date, text, text, text, uuid) to service_role;
revoke all on function reverse_loan_foreclosure(bigint, bigint, text, uuid, date) from public, anon, authenticated;
grant execute on function reverse_loan_foreclosure(bigint, bigint, text, uuid, date) to service_role;

-- ---------------------------------------------------------------------
-- 3. A foreclosed loan owes nothing
-- ---------------------------------------------------------------------

-- The view from sql/31, with the FORECLOSED lines added. Same columns, same order.
create or replace view loan_balances
with (security_invoker = on) as
select
  l.id as loan_id,
  coalesce(s.total_payable, 0)  as total_payable,
  coalesce(p.total_paid, 0)     as total_paid,
  coalesce(p.total_charges, 0)  as total_charges,
  case
    -- Settled with the lender, whatever figure the two of you agreed.
    when l.status = 'FORECLOSED' then 0
    when l.outstanding_override is not null then l.outstanding_override
    else greatest(coalesce(s.total_payable, 0) - coalesce(p.total_paid, 0), 0)
  end as outstanding,
  coalesce(s.installments_paid, 0) as installments_paid,
  case when l.status = 'FORECLOSED' then 0 else coalesce(s.installments_left, 0) end as installments_left,
  case when l.status = 'FORECLOSED' then null else nxt.due_date end as next_due_date,
  case when l.status = 'FORECLOSED' then null else nxt.amount_remaining end as next_due_amount,
  case when l.status = 'FORECLOSED' then 0 else coalesce(s.overdue_count, 0) end as overdue_count,
  case when l.status = 'FORECLOSED' then 0 else coalesce(s.overdue_amount, 0) end as overdue_amount,
  s.final_due_date,
  p.last_payment_date
from loans l
left join lateral (
  select
    sum(st.amount_due) as total_payable,
    count(*) filter (where st.status = 'PAID')                    as installments_paid,
    count(*) filter (where st.status not in ('PAID', 'WAIVED'))   as installments_left,
    count(*) filter (where st.status in ('OVERDUE', 'BOUNCED'))   as overdue_count,
    coalesce(
      sum(st.amount_remaining) filter (where st.status in ('OVERDUE', 'BOUNCED')),
      0
    ) as overdue_amount,
    max(st.due_date) as final_due_date
  from loan_installment_state st
  where st.loan_id = l.id
) s on true
-- The next thing actually owed, which may already be overdue — that is what
-- the "Next EMI" column should show, not the next future date.
left join lateral (
  select st.due_date, st.amount_remaining
  from loan_installment_state st
  where st.loan_id = l.id
    and st.status not in ('PAID', 'WAIVED')
  order by st.due_date, st.installment_no
  limit 1
) nxt on true
left join lateral (
  select
    coalesce(sum(lp.amount) filter (
      where lp.payment_type in ('EMI', 'PREPAYMENT', 'FORECLOSURE', 'ADJUSTMENT')
    ), 0) as total_paid,
    -- Charges (bounce fees, penalties) are a cost, not a repayment — they are
    -- reported separately and never reduce the outstanding.
    coalesce(sum(lp.amount) filter (where lp.payment_type = 'CHARGE'), 0) as total_charges,
    max(lp.paid_on) as last_payment_date
  from loan_payments lp
  where lp.loan_id = l.id
    and lp.reverses_payment_id is null
    and not exists (
      select 1 from loan_payments r where r.reverses_payment_id = lp.id
    )
) p on true;

-- ---------------------------------------------------------------------
-- DOWN (manual rollback — uncomment to run; restores the view from sql/31)
-- ---------------------------------------------------------------------
-- drop function if exists foreclose_loan(bigint, bigint, numeric, date, text, text, text, uuid);
-- drop function if exists reverse_loan_foreclosure(bigint, bigint, text, uuid, date);
-- create or replace view loan_balances
-- with (security_invoker = on) as
-- select
--   l.id as loan_id,
--   coalesce(s.total_payable, 0)  as total_payable,
--   coalesce(p.total_paid, 0)     as total_paid,
--   coalesce(p.total_charges, 0)  as total_charges,
--   case
--     when l.outstanding_override is not null then l.outstanding_override
--     else greatest(coalesce(s.total_payable, 0) - coalesce(p.total_paid, 0), 0)
--   end as outstanding,
--   coalesce(s.installments_paid, 0) as installments_paid,
--   coalesce(s.installments_left, 0) as installments_left,
--   nxt.due_date       as next_due_date,
--   nxt.amount_remaining as next_due_amount,
--   coalesce(s.overdue_count, 0)  as overdue_count,
--   coalesce(s.overdue_amount, 0) as overdue_amount,
--   s.final_due_date,
--   p.last_payment_date
-- from loans l
-- left join lateral (
--   select
--     sum(st.amount_due) as total_payable,
--     count(*) filter (where st.status = 'PAID')                    as installments_paid,
--     count(*) filter (where st.status not in ('PAID', 'WAIVED'))   as installments_left,
--     count(*) filter (where st.status in ('OVERDUE', 'BOUNCED'))   as overdue_count,
--     coalesce(
--       sum(st.amount_remaining) filter (where st.status in ('OVERDUE', 'BOUNCED')),
--       0
--     ) as overdue_amount,
--     max(st.due_date) as final_due_date
--   from loan_installment_state st
--   where st.loan_id = l.id
-- ) s on true
-- -- The next thing actually owed, which may already be overdue — that is what
-- -- the "Next EMI" column should show, not the next future date.
-- left join lateral (
--   select st.due_date, st.amount_remaining
--   from loan_installment_state st
--   where st.loan_id = l.id
--     and st.status not in ('PAID', 'WAIVED')
--   order by st.due_date, st.installment_no
--   limit 1
-- ) nxt on true
-- left join lateral (
--   select
--     coalesce(sum(lp.amount) filter (
--       where lp.payment_type in ('EMI', 'PREPAYMENT', 'FORECLOSURE', 'ADJUSTMENT')
--     ), 0) as total_paid,
--     -- Charges (bounce fees, penalties) are a cost, not a repayment — they are
--     -- reported separately and never reduce the outstanding.
--     coalesce(sum(lp.amount) filter (where lp.payment_type = 'CHARGE'), 0) as total_charges,
--     max(lp.paid_on) as last_payment_date
--   from loan_payments lp
--   where lp.loan_id = l.id
--     and lp.reverses_payment_id is null
--     and not exists (
--       select 1 from loan_payments r where r.reverses_payment_id = lp.id
--     )
-- ) p on true;
