# 0040 — A driver's login is linked to their name, and shows only what is theirs

- **Status:** Accepted
- **Date:** 2026-12-24
- **Area:** drivers, attendance, diesel, sign-in

## Situation

A driver's login was not tied to a driver record ([0035](0035-a-drivers-phone-home.md)). The server could not tell whose days to show, so every driver saw everyone's attendance, and could log a fill under a colleague's name. Making a login also meant working in Supabase by hand.

## Options considered

**Where the link lives**

1. **The driver's id in the login's own settings.** No table, but nothing stops two logins naming one driver, and a delete check can't see it.
2. **A column on `drivers`.** Every route that reads all of a driver's columns would send the login's id.
3. **A small table, `driver_logins`.** One login per driver and one driver per login, held by the database.

**How the driver gets a first password**

1. **An email with a link.** Needs an address the driver can open, and many share a phone or have no email in use.
2. **The admin types one.** Admins pick the same easy one for everybody.
3. **The server makes one, shown once, and the driver must choose their own.**

## Decision

Table (3) and a made password (3).

- An admin opens the driver, taps **App login** and types an email. The password is on screen once. It is not stored in readable form, logged or sent.
- Until the driver has chosen their own, the server refuses everything but that page and signing out.
- An email that is already a free driver login can be linked, which is how today's driver logins get their names. A login of the office, or of another driver, can't.
- A driver gets their own row of `/api/drivers`, their own attendance, and every vehicle's fills with other drivers' names left out. Their own fill is saved under their own name whatever is sent.
- **Remove login** blocks and unlinks it. The account itself stays, because old records name it. Marking a driver not active turns their login off, and active again turns it back on. Neither undoes a block a super admin made on the Sessions page.

## What it costs

- **Driver logins made before this see no attendance and can't add fills until an admin links them.** Refusing was chosen over guessing by name.
- A login needs an email address, even one the driver never opens.
- Without `sql/57` every driver counts as not linked, and App login says it isn't ready.
- The phone app has no "choose your password" screen, so a driver signs in on the website the first time.

## Where it shows up

`sql/57_driver_logins.sql` · `src/lib/driverLogin.ts` · `src/app/api/drivers/[id]/login/` · `src/app/api/auth/change-password/` · `src/utils/supabase/middleware.ts` · `src/components/appLoginModal/` · `src/app/change-password/` · `test/app/api/driverAccess.test.ts`
