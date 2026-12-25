-- Which driver an app login belongs to.
--
-- A login (auth.users) with the driver role could see every driver's
-- attendance and log diesel under any driver's name, because nothing said
-- whose login it was. This table says it, and the server reads it to show a
-- driver only their own days (docs/decisions/0040).
--
-- One login per driver and one driver per login. A row exists only while the
-- login is in use: "Remove login" in the app deletes the row and blocks the
-- login, but keeps the account, because old records name it.
--
-- A driver login with no row here sees no attendance at all, so any driver
-- login made before this file must be linked once: Drivers, the driver,
-- "App login", with that login's email.
--
-- Run this in the Supabase SQL editor. Reversible manually via the DOWN
-- section at the bottom (commented out).

create table if not exists driver_logins (
  id          bigint generated always as identity primary key,
  -- No cascade: the app refuses to delete a driver who has a login
  -- (dependentChecks in src/app/api/drivers/route.ts).
  driver_id   bigint not null references drivers(id),
  -- An account deleted in the Supabase dashboard takes its link with it.
  user_id     uuid not null references auth.users(id) on delete cascade,
  created_by  uuid,
  created_at  timestamptz not null default now(),

  constraint driver_logins_driver_unique unique (driver_id),
  constraint driver_logins_user_unique unique (user_id)
);

alter table driver_logins enable row level security;
-- No policies — service-role access only (see docs/supabase-security.md).

-- ---------------------------------------------------------------------
-- DOWN (manual rollback — uncomment to run)
-- ---------------------------------------------------------------------
-- drop table if exists driver_logins;
