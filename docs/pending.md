# Pending work

Saved to do together later. Last updated 1 Jan 2027. Tick an item when it is done.

Everything up to 29 Dec 2026 is merged to `main`, so the database files under Release (54 to 60) are needed in production now.

## 1. Live test the recent vehicle changes

Checked live on 29 Nov 2026 (two rounds) as super admin. Unticked items say what is still missing.

### Shared vehicle list (watch the Network tab)
- [x] Dashboard, then Diesel: `/api/vehicles/all` is called once, not again on Diesel
- [x] Open Diesel directly: the call happens there
- [x] After more than 10 minutes, the next dropdown screen loads the list again *(clock moved forward 11 minutes: the list reloaded)*
- [ ] Add, edit, delete a vehicle and save document dates: each shows in the dropdowns *(add, edit and document dates reload the list; delete not possible: new vehicles are locked against deletion until enabled in the database)*
- [ ] Sign out, sign in as someone else: the list loads fresh *(needs a second login)*
- [x] Each dropdown shows the whole fleet and searches by number, company and model: diesel, new diesel entry, trip sheets, repair records, external trips, trip bookings, warranty, loan form, client deployment form *(Trip Sheets is switched off in the menu and shows made-up choices, so it does not apply)*
- [x] A vehicle with no company or model does not break a dropdown
- [x] Block the call: the dropdown screens show an error, and retry works where offered

### Vehicles API
- [x] Add and edit a vehicle through the forms with real values; nothing valid is refused
- [x] Edit an older vehicle: existing values are not refused by the new limits *(all 73 checked against the new limits: none break them. Older rules still ask for an owner (64 lack one) and a truck type (37 trucks lack one) on edit)*
- [x] Probe by hand: malformed JSON, id `1.5` and `abc`, unknown FC or insurance filter, very long text, negative seats
- [ ] FC and insurance "expired / expiring soon" are right, also before 05:30 IST *(expired filter works; before 05:30 IST not tried)*

### Vehicles table
- [x] Vehicle No., Type and Details stay put when scrolling sideways, at your usual window size
- [x] Between 768px and 1024px only Vehicle No. stays; at 1024px there is still room to scroll
- [x] Long Type, Details, Model and Owner Name show "…" and the full text on hover
- [x] Dark mode: pinned columns and the tooltip look right
- [x] Phone width (390px): cards as before, long text wraps

### Mobile app
- [ ] Run the Flutter app: vehicle list, filters, add, edit, delete, owners. (Its code was read against the new rules, but the app was not run.)

### API hooks (every screen moved on 29 Nov 2026)
- [x] Drivers, Technicians, Bank accounts: search, clear search, paging, add, edit, activate, delete (also a refused delete) *(refused delete shows its message and the dialog stays open)*
- [x] Every add/edit form saves and shows a server error (drivers similar-name prompt, technicians, vendors, owners, entities, lenders, bank accounts, clients, contacts, deployments, ledger entries, loans, loan payments, fundings and their entries and rates, trips, bookings, repairs, parts, diesel, advances, salary actions, shift counts) *(real saves for lender, pay type, rate, settle, shift count and funding; refusals checked with a test guard)*
- [x] Uploads: vehicle documents and attachments; downloads: salaries, attendance and repair CSVs, attachments zip
- [x] Detail pages reload after a change: loan, funding, client (statement paging too) *(funding checked)*
- [ ] Sessions (super admin): ban, unban, revoke, reset password, a page that empties *(only show/hide password and the 6-character rule; actions not run on real accounts)*
- [ ] Activity log: refresh, paging, purge preview count and purge *(refresh, paging and purge preview done; purge not run)*
- [ ] Sign in (wrong password message), sign out, idle sign-out, unauthorized page *(idle sign-out and unauthorized page work; wrong-password message not tried (needs typing a password))*
- [ ] Before committing, in each area (vehicles, drivers, attendance, salaries, loans, fundings, clients, entities, trips, diesel, repairs, warranty, settings): one good save, one save the server refuses (its own message shows), and one delete or reverse *(refusal on screen checked in every area except Settings; good saves and deletes done earlier)*
- [x] Loan page: a refused waive or bounce now shows its error above the schedule *(refused bounce shows above the schedule)*
- [x] New diesel entry: the warnings change as soon as you type, with no lag
- [x] Open one record's edit form, close it, open another: the form shows the second record (loan, funding, client, diesel, repair edit forms) *(loans, clients, repairs, warranty, bookings; fundings have no edit)*
- [x] Change a filter quickly twice on a list page: the list shows the last choice, not an older answer
- [x] Activity log: the refresh icon spins while a new page loads
- [ ] Commit the API hooks and loading placeholder work once the above passes (not committed yet)

### UI library options (29 Nov 2026)
- [ ] `/admin/ui-library`: try every new option of Button, Tooltip, Combobox and Input, in light and dark, on desktop and at 390px *(demo controls on 10 pages clicked on desktop with no errors; not every option combination in both themes)*
- [x] Tooltip near the screen edges flips and stays on screen; a click tooltip closes on Escape and on a click outside
- [x] Combobox with "serverSearch" on: spinner while it waits, results after the pause
- [ ] Also on that page: Accordion (new), field sizes, link button, chip icons, alert actions, toast positions *(Accordion opens; other items only loaded)*
- [x] Search boxes on vehicles, drivers, loans, clients, bank accounts, entities, technicians, salaries, attendance, trip bookings and warranty: type, clear with ×, and check the phone size in light and dark *(390px dark; warranty and Trips had no ×, now added)*
- [x] Save buttons in any form: spinner while saving, cannot be pressed twice
- [x] Every add/edit form (all moved to `FormField`): labels, required marks, errors under the right field, on desktop and phone
- [x] Every form while saving: Escape, backdrop, × and Cancel do nothing; afterwards they work *(edit forms, entry dialogs and delete dialogs; delete dialogs closed on Escape, now fixed)*
- [x] Saved / deleted messages show once, only after the server accepted; on a phone check they do not get in the way of the "+" button
- [x] Vehicle form: "+ Add New Owner" still opens; login and reset-password show/hide
- [x] Filters buttons and month/day arrows on attendance, salaries and loans at 390px *(salaries and attendance use chips on phones, no Filters button)*
- [ ] `/admin/ui-library`: MultiSelect (mouse and keyboard, phone), checkbox and radio hints and errors, tab and segment sizes, left side panel *(MultiSelect on phone checked; tab sizes and left panel only loaded)*
- [x] Previous / next arrows on attendance, salaries and loans calendar; Filters buttons on phone and desktop
- [x] A form with an empty required dropdown shows a red border

### Loading placeholders
- [x] Loading placeholders look right in light and dark, on desktop and phone

## 2. Modules never tested live

From `.claude/rules/live-testing.md`. Start one with `/test-module <name>`.

- [x] Trips and trip bookings
- [x] Diesel (drivers can write here)
- [x] Repair records
- [x] Warranty
- [x] Technicians
- [x] Firms & Owners
- [x] Bank accounts
- [ ] Activity log *(refresh, paging and purge preview only)*
- [ ] Sessions *(page and password rules only)*
- [ ] Settings *(invalid values refused only)*
- [ ] EMI auto-settle script (`scripts/check-loan-emis.js`)
- [ ] Flutter app

### Staff role (checked live on 23 Dec 2026)
- [ ] Clients, as an admin: the statement documents panel and the vehicle-linked deployment form

## 3. Known issues to fix

The full list is in [known-issues.md](known-issues.md). Delete a row there when it is fixed. The two from the vehicle review:

- [x] Stats tiles ignore the paper filters *(fixed 1 Jan 2027, no SQL needed)*
- [ ] `GET /api/vehicles` returns every column to staff and admins (drivers get the picker's only)

From the whole-app review (30 Nov 2026), not fixed yet; details in [known-issues.md](known-issues.md):

- [x] Reversed auto-settled EMI is paid again the next night *(fixed 23 Dec 2026; the job itself has not been run since)*
- [ ] Backup misses uploaded files
- [x] Vehicle document routes trust the client's path *(fixed 2 Dec 2026)*
- [x] Diesel delete leaves the next record's distance wrong *(fixed 27 Dec 2026)*
- [x] Maintenance status stream refuses signed-out visitors *(fixed 2 Dec 2026)*
- [ ] Check live database permissions (`sql/59` fixes what this finds). Run in the Supabase SQL editor; a sensitive function with `anon_can_run = true`, or a table with `relrowsecurity = false`, needs fixing:

```sql
select proname, prosecdef, has_function_privilege('anon', oid, 'execute') as anon_can_run
from pg_proc where pronamespace = 'public'::regnamespace order by 3 desc, 1;

select relname, relrowsecurity from pg_class
where relnamespace = 'public'::regnamespace and relkind = 'r' order by 2, 1;
```

## 4. Questions for me to answer

- [x] Live test (29 Nov): [0020](decisions/0020-completed-trips-and-service-dates.md)
- [ ] Loans: [0006](decisions/0006-open-loan-product-questions.md)
- [x] Driver visibility and the mobile similar-name flow: [0008](decisions/0008-driver-visibility-and-mobile-similar-name.md)
- [ ] Fundings: [0010](decisions/0010-open-funding-product-questions.md)

## 5. Optional improvements

Not bugs. Do only if wanted.

- [ ] The Vehicles page still calls the API on every visit
- [ ] `useVehicleOwners` keeps its own cache, separate from the Redux store

## 6. Release

- [ ] Apply `sql/54_keep_payments_when_installment_is_removed.sql` in Supabase
- [ ] Apply `sql/55_foreclosure_closes_loan.sql` to production before the web is deployed (applied to the dev project 23 Dec 2026): without it Foreclose and reversing a foreclosure are refused (nothing is saved)
- [ ] Apply `sql/56_permit_pollution_tax_dates.sql` to production before the web is deployed (in the dev project since 24 Dec 2026): until then permit, pollution and road tax dates are refused with a message, and FC and insurance go on working
- [ ] Apply `sql/57_driver_logins.sql` to production before the web is deployed: without it every driver login counts as not linked (no attendance, no adding fills)
- [ ] Push on the home-screen website ([0046](decisions/0046-push-on-the-home-screen-website.md)): apply `sql/58_web_push.sql`, make the keys, and add them to `.env.local`, the host and the GitHub secrets. Until then the Notifications card stays hidden
- [ ] Apply `sql/59_lock_down_public_access.sql`, on dev first, then on production after 54 to 58, and run the three checks at its foot. It closes the database to everyone but our server ([0047](decisions/0047-only-our-server-reaches-the-database.md)). It has never been run: open the main pages on dev before touching production
- [ ] Apply `sql/60_notification_settings.sql`, on dev first, then on production. Until then everyone has the default alert settings and changing one is refused with a message
- [ ] Apply `sql/61_save_money_once.sql` on production (on dev and tested, 2 Jan 2027) ([0051](decisions/0051-a-money-save-has-a-one-time-number.md)). Until then a payment saved again after a lost answer can still be recorded twice
- [ ] After the deploy: send one test alert to an Android phone and one iPhone, and watch the first run of "Morning Alerts" on GitHub ([0049](decisions/0049-one-morning-list-and-live-late-rows.md))
- [ ] Limit sign-in attempts on `/api/auth/login` in the host's firewall
- [ ] Check who can open the Google Drive backup folder
- [ ] After the deploy, on a real iPhone: open the home-screen icon twice (the second time has the new opening screen, [0050](decisions/0050-the-phone-draws-its-own-opening-screen.md)) and check it opens on the logo; then once in flight mode for "No internet" (both checked in the iPhone simulator, not on a phone)
- [ ] After the review of 27 Dec 2026: sign in on the web and in the Flutter app, and watch one run of each daily GitHub job (their install steps changed)
- [ ] After the deploy, open Drivers → App login for each driver who already has a login, enter their email and press **Link this login**
- [ ] Check that every hand-applied `sql/` file is in the database (including `sql/53` and `sql/54`)
- [ ] Push the work of 1 Jan 2027 and open a pull request
