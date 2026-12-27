-- Closes the database to everyone but our own server.
--
-- The app reads and writes only through its API routes, with the service_role
-- key. Supabase also answers requests made with the public (anon) key, on its
-- own address, for whatever the roles anon and authenticated may touch. By
-- default that is every table and every function in the public schema:
--
--   * Functions. sql/24's revoke_old_user_sessions runs with its owner's rights
--     and takes any user id, so a signed-in person (or anyone holding the public
--     key) could sign other people out. get_active_sessions and
--     revoke_user_sessions were made by hand and never recorded in sql/, so
--     whether they are open is unknown; the first lists emails and addresses.
--     Only the functions of sql/46, 50 and 55 were closed when they were made.
--   * Tables. Those made in sql/ have row level security on. The older ones
--     (drivers, vehicles, activity_log, diesel_records, repairs and others) are
--     not in sql/, so this makes sure of them.
--
-- Nothing in the app changes: service_role keeps every right and is not limited
-- by row level security. The Flutter app talks only to our API.
--
-- Triggers go on working: the right to run a trigger's function is checked when
-- the trigger is made, not when it fires.
--
-- Run this in the Supabase SQL editor, on dev first. Safe to run twice. It
-- changes no rows. The DOWN section at the bottom (commented out) undoes it.

begin;

-- 1. Functions: only service_role may call them. Functions that belong to an
--    extension, or to another owner, are left alone.
do $$
declare
  f record;
begin
  for f in
    select p.oid::regprocedure as signature, p.prokind, p.prosecdef, p.proconfig
    from pg_proc p
    where p.pronamespace = 'public'::regnamespace
      and pg_has_role(current_user, p.proowner, 'USAGE')
      and not exists (select 1 from pg_depend d where d.classid = 'pg_proc'::regclass and d.objid = p.oid and d.deptype = 'e')
  loop
    execute format('revoke all on routine %s from public, anon, authenticated', f.signature);
    execute format('grant execute on routine %s to service_role', f.signature);

    -- A function that runs with its owner's rights must not find its tables by
    -- the caller's search path. The same schemas as before, temporary ones last.
    if f.prosecdef and f.prokind = 'f'
       and not exists (select 1 from unnest(coalesce(f.proconfig, '{}')) c where c like 'search_path=%') then
      execute format('alter function %s set search_path = public, extensions, pg_temp', f.signature);
    end if;
  end loop;
end $$;

-- 2. Tables, views and sequences: no rights for the public roles, and row level
--    security on every table. No policies are added, so nothing gets through.
do $$
declare
  r record;
begin
  for r in
    select c.oid::regclass as name, c.relkind
    from pg_class c
    where c.relnamespace = 'public'::regnamespace
      and c.relkind in ('r', 'p', 'v', 'm', 'S')
      and pg_has_role(current_user, c.relowner, 'USAGE')
      and not exists (select 1 from pg_depend d where d.classid = 'pg_class'::regclass and d.objid = c.oid and d.deptype = 'e')
  loop
    if r.relkind = 'S' then
      execute format('revoke all on sequence %s from public, anon, authenticated', r.name);
      execute format('grant all on sequence %s to service_role', r.name);
    else
      execute format('revoke all on table %s from public, anon, authenticated', r.name);
      execute format('grant all on table %s to service_role', r.name);
    end if;
    if r.relkind in ('r', 'p') then
      execute format('alter table %s enable row level security', r.name);
    end if;
  end loop;
end $$;

-- 3. The same for tables and sequences made later. A new function still needs
--    its own "revoke ... from public, anon, authenticated", as in sql/55.
alter default privileges in schema public revoke all on tables from anon, authenticated;
alter default privileges in schema public revoke all on sequences from anon, authenticated;
alter default privileges in schema public revoke execute on functions from anon, authenticated;

commit;

-- ---------------------------------------------------------------------
-- CHECK (run after it; each should return no rows)
-- ---------------------------------------------------------------------
-- Functions the public roles may still call (extension ones are normal):
--   select p.oid::regprocedure from pg_proc p
--   where p.pronamespace = 'public'::regnamespace
--     and (has_function_privilege('anon', p.oid, 'execute') or has_function_privilege('authenticated', p.oid, 'execute'))
--     and not exists (select 1 from pg_depend d where d.objid = p.oid and d.deptype = 'e');
--
-- Tables with row level security off:
--   select relname from pg_class
--   where relnamespace = 'public'::regnamespace and relkind in ('r', 'p') and not relrowsecurity;
--
-- File buckets anyone can open without signing in (both of ours must be private):
--   select id from storage.buckets where public;

-- ---------------------------------------------------------------------
-- DOWN (manual rollback): opens everything again, as Supabase does by default.
-- Row level security stays on; turning it off would expose the tables.
-- The search paths set above stay too: they are the ones already in use.
-- ---------------------------------------------------------------------
-- begin;
-- grant all on all tables in schema public to anon, authenticated;
-- grant all on all sequences in schema public to anon, authenticated;
-- grant execute on all routines in schema public to public, anon, authenticated;
-- revoke all on function save_driver_attendance(date, jsonb, uuid) from public, anon, authenticated;
-- revoke all on function settle_driver_salary(bigint, date, numeric, numeric, text, uuid, date) from public, anon, authenticated;
-- revoke all on function unsettle_driver_salary(bigint, bigint, uuid, date) from public, anon, authenticated;
-- revoke all on function foreclose_loan(bigint, bigint, numeric, date, text, text, text, uuid) from public, anon, authenticated;
-- revoke all on function reverse_loan_foreclosure(bigint, bigint, text, uuid, date) from public, anon, authenticated;
-- alter default privileges in schema public grant all on tables to anon, authenticated;
-- alter default privileges in schema public grant all on sequences to anon, authenticated;
-- alter default privileges in schema public grant execute on functions to anon, authenticated;
-- commit;
