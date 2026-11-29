# Pending work

Saved to do together later. Last updated 29 Nov 2026. Tick an item when it is done.

Branch `chore/unslop-ui-library` holds the recent work. It has **not been pushed**.

## 1. Live test the recent vehicle changes

Unit and mocked e2e tests pass; none of this has been checked against real data.

### Shared vehicle list (watch the Network tab)
- [ ] Dashboard, then Diesel: `/api/vehicles/all` is called once, not again on Diesel
- [ ] Open Diesel directly: the call happens there
- [ ] After more than 10 minutes, the next dropdown screen loads the list again
- [ ] Add, edit, delete a vehicle and save document dates: each shows in the dropdowns
- [ ] Sign out, sign in as someone else: the list loads fresh
- [ ] Each dropdown shows the whole fleet and searches by number, company and model: diesel, new diesel entry, trip sheets, repair records, external trips, trip bookings, warranty, loan form, client deployment form
- [ ] A vehicle with no company or model does not break a dropdown
- [ ] Block the call: the dropdown screens show an error, and retry works where offered

### Vehicles API
- [ ] Add and edit a vehicle through the forms with real values; nothing valid is refused
- [ ] Edit an older vehicle: existing values are not refused by the new limits
- [ ] Probe by hand: malformed JSON, id `1.5` and `abc`, unknown FC or insurance filter, very long text, negative seats
- [ ] FC and insurance "expired / expiring soon" are right, also before 05:30 IST

### Vehicles table
- [ ] Vehicle No., Type and Details stay put when scrolling sideways, at your usual window size
- [ ] Between 768px and 1024px only Vehicle No. stays; at 1024px there is still room to scroll
- [ ] Long Type, Details, Model and Owner Name show "…" and the full text on hover
- [ ] Dark mode: pinned columns and the tooltip look right
- [ ] Phone width (390px): cards as before, long text wraps

### Mobile app
- [ ] Run the Flutter app: vehicle list, filters, add, edit, delete, owners. (Its code was read against the new rules, but the app was not run.)

### API hooks (every screen moved on 29 Nov 2026)
- [ ] Drivers, Technicians, Bank accounts: search, clear search, paging, add, edit, activate, delete (also a refused delete)
- [ ] Every add/edit form saves and shows a server error (drivers similar-name prompt, technicians, vendors, owners, entities, lenders, bank accounts, clients, contacts, deployments, ledger entries, loans, loan payments, fundings and their entries and rates, trips, bookings, repairs, parts, diesel, advances, salary actions, shift counts)
- [ ] Uploads: vehicle documents and attachments; downloads: salaries, attendance and repair CSVs, attachments zip
- [ ] Detail pages reload after a change: loan, funding, client (statement paging too)
- [ ] Sessions (super admin): ban, unban, revoke, reset password, a page that empties
- [ ] Activity log: refresh, paging, purge preview count and purge
- [ ] Sign in (wrong password message), sign out, idle sign-out, unauthorized page
- [ ] Before committing, in each area (vehicles, drivers, attendance, salaries, loans, fundings, clients, entities, trips, diesel, repairs, warranty, settings): one good save, one save the server refuses (its own message shows), and one delete or reverse
- [ ] Loan page: a refused waive or bounce now shows its error above the schedule
- [ ] New diesel entry: the warnings change as soon as you type, with no lag
- [ ] Open one record's edit form, close it, open another: the form shows the second record (loan, funding, client, diesel, repair edit forms)
- [ ] Change a filter quickly twice on a list page: the list shows the last choice, not an older answer
- [ ] Activity log: the refresh icon spins while a new page loads
- [ ] Commit the API hooks and loading placeholder work once the above passes (not committed yet)

### UI library options (29 Nov 2026)
- [ ] `/admin/ui-library`: try every new option of Button, Tooltip, Combobox and Input, in light and dark, on desktop and at 390px
- [ ] Tooltip near the screen edges flips and stays on screen; a click tooltip closes on Escape and on a click outside
- [ ] Combobox with "serverSearch" on: spinner while it waits, results after the pause
- [ ] Also on that page: Accordion (new), field sizes, link button, chip icons, alert actions, toast positions
- [ ] Search boxes on vehicles, drivers, loans, clients, bank accounts, entities, technicians, salaries, attendance, trip bookings and warranty: type, clear with ×, and check the phone size in light and dark
- [ ] Save buttons in any form: spinner while saving, cannot be pressed twice
- [ ] `/admin/ui-library`: MultiSelect (mouse and keyboard, phone), checkbox and radio hints and errors, tab and segment sizes, left side panel
- [ ] Previous / next arrows on attendance, salaries and loans calendar; Filters buttons on phone and desktop
- [ ] A form with an empty required dropdown shows a red border

### Loading placeholders
- [ ] Loading placeholders look right in light and dark, on desktop and phone

## 2. Modules never tested live

From `.claude/rules/live-testing.md`. Start one with `/test-module <name>`.

- [ ] Trips and trip bookings
- [ ] Diesel (drivers can write here)
- [ ] Repair records
- [ ] Warranty
- [ ] Technicians
- [ ] Firms & Owners
- [ ] Bank accounts
- [ ] Activity log
- [ ] Sessions
- [ ] Settings
- [ ] EMI auto-settle script (`scripts/check-loan-emis.js`)
- [ ] Flutter app

### Staff and driver roles, still untested
- [ ] Drivers
- [ ] Attendance and salaries
- [ ] Fundings
- [ ] Clients (also the statement documents panel and the vehicle-linked deployment form)

## 3. Known issues to fix

The full list is in [known-issues.md](known-issues.md). Delete a row there when it is fixed. The two from the vehicle review:

- [ ] Stats tiles ignore the FC and insurance filters (needs a new `sql/NN`, applied by hand)
- [ ] `GET /api/vehicles` returns every column (check the Flutter `FleetVehicle` fields first)

## 4. Questions for me to answer

- [ ] Loans: [0006](decisions/0006-open-loan-product-questions.md)
- [ ] Driver visibility and the mobile similar-name flow: [0008](decisions/0008-driver-visibility-and-mobile-similar-name.md)
- [ ] Fundings: [0010](decisions/0010-open-funding-product-questions.md)

## 5. Optional improvements

Not bugs. Do only if wanted.

- [ ] The Vehicles page still calls the API on every visit
- [ ] `useVehicleOwners` keeps its own cache, separate from the Redux store

## 6. Release

- [ ] Check that every hand-applied `sql/` file is in the database (including `sql/53`)
- [ ] Push the branch and open a pull request
