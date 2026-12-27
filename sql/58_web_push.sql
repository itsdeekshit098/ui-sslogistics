-- Lets a phone with the website on its home screen receive push notifications.
-- device_push_tokens (sql/21) held only Flutter app tokens; a website row has
-- platform 'web' and holds the browser's push subscription (JSON: the address
-- to send to, and the two keys that encrypt the message) in the token column.
--
-- Until this runs, "Turn on" on the website answers that notifications are not
-- set up yet, and nothing else changes.
--
-- Run this in the Supabase SQL editor before the web is deployed. Safe to run
-- twice. It changes no rows. Reversible via the DOWN section at the bottom
-- (commented out).

begin;

alter table device_push_tokens
  drop constraint if exists device_push_tokens_platform_check;

alter table device_push_tokens
  add constraint device_push_tokens_platform_check
  check (platform in ('android', 'ios', 'web'));

commit;

-- ---------------------------------------------------------------------
-- DOWN (manual rollback)
-- ---------------------------------------------------------------------
-- begin;
-- delete from device_push_tokens where platform = 'web';
-- alter table device_push_tokens drop constraint if exists device_push_tokens_platform_check;
-- alter table device_push_tokens add constraint device_push_tokens_platform_check
--   check (platform in ('android', 'ios'));
-- commit;
