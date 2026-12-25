-- Start and end dates for a vehicle's permit, pollution certificate and road
-- tax, so they get the same reminders as insurance and FC (sql/22). RC has no
-- end date and gets none.
--
-- The CHECK constraints are the same backstop as sql/52: the API compares the
-- two dates before saving, but two saves landing together could each pass
-- against the other's old value. The columns are new and empty, so there are
-- no old rows to check and the constraints are valid from the start.
--
-- Run this in the Supabase SQL editor before the web is deployed. Safe to run
-- twice. It changes no rows. Reversible via the DOWN section at the bottom
-- (commented out).

begin;

alter table vehicles
  add column if not exists permit_start_date date,
  add column if not exists permit_end_date date,
  add column if not exists pollution_start_date date,
  add column if not exists pollution_end_date date,
  add column if not exists tax_start_date date,
  add column if not exists tax_end_date date;

alter table vehicles
  drop constraint if exists vehicles_permit_dates_order,
  drop constraint if exists vehicles_pollution_dates_order,
  drop constraint if exists vehicles_tax_dates_order;

alter table vehicles
  add constraint vehicles_permit_dates_order
    check (permit_start_date is null or permit_end_date is null or permit_end_date >= permit_start_date),
  add constraint vehicles_pollution_dates_order
    check (pollution_start_date is null or pollution_end_date is null or pollution_end_date >= pollution_start_date),
  add constraint vehicles_tax_dates_order
    check (tax_start_date is null or tax_end_date is null or tax_end_date >= tax_start_date);

commit;

-- The API reads the table's columns from a cache; this refreshes it at once.
notify pgrst, 'reload schema';

-- ---------------------------------------------------------------------
-- DOWN (manual rollback): the dates entered are lost
-- ---------------------------------------------------------------------
-- alter table vehicles
--   drop column if exists permit_start_date,
--   drop column if exists permit_end_date,
--   drop column if exists pollution_start_date,
--   drop column if exists pollution_end_date,
--   drop column if exists tax_start_date,
--   drop column if exists tax_end_date;
