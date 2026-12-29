-- What each person wants to be told about on their phone.
--
-- One row per person, made the first time they change something on "Alerts on
-- this phone". A person without a row has the defaults below, and so does
-- everyone until this file is applied: the app and the 8:30 job both treat a
-- missing table as "nobody has changed anything".
--
-- It covers the website's alerts only. Anything late is always sent, so there
-- is no column for it. Turning something off stops the alert on the phone; it
-- still shows on the Notifications page.
--
-- Run this in the Supabase SQL editor, on dev first. Safe to run twice. It
-- changes no rows. The DOWN section at the bottom (commented out) undoes it.

begin;

create table if not exists notification_settings (
  user_id uuid primary key references auth.users (id) on delete cascade,
  -- EMIs, papers and trips coming up, each morning.
  coming_up boolean not null default true,
  -- Diesel fills and vehicle changes made by other people.
  others boolean not null default false,
  -- Off: "An EMI is 1 day late", with no rupees on a locked phone.
  show_amounts boolean not null default true,
  updated_at timestamptz not null default now()
);

-- Only our server reads it (sql/59): no policies, so nothing else gets through.
alter table notification_settings enable row level security;
revoke all on table notification_settings from public, anon, authenticated;
grant all on table notification_settings to service_role;

commit;

-- ---------------------------------------------------------------------
-- DOWN (manual rollback): everyone goes back to the defaults.
-- ---------------------------------------------------------------------
-- drop table if exists notification_settings;
