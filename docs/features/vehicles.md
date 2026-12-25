# Vehicles

## Purpose

Every bus, car, truck and container the office runs: what it is, who owns it, whether it is running, and its six papers (insurance, FC, RC, permit, pollution, road tax). A vehicle's own page gathers its trips, diesel, repairs and loan.

## Who can do what

| | Admin | Staff | Driver |
|---|---|---|---|
| See the list and a vehicle's page | Yes | Yes | No; the page goes back to Home |
| Add a vehicle | Yes | Yes | No |
| Add or renew a paper and set its dates | Yes | Yes | No (403) |
| Change anything else about a vehicle, delete it | Yes | No (403) | No (403) |
| Log a repair, add diesel from the page | Yes | Yes | Not from here; drivers add diesel from their Home |
| See the vehicle's loan | Yes | No | No |

## The screen

**Desktop list.** A table of vehicles with search, filters and a notice when papers need attention. Each row opens the vehicle's page; its documents and photos open from the row.

**Desktop page.** Tiles for when each of the five dated papers ends, the last mileage and the repair spend, then diesel, repairs, trips and (admins) loans.

**Phone list.** One row per vehicle: number, what it is, and a red or yellow line only when a paper has ended or ends within 30 days.

**Phone page.** Top to bottom:

1. The number, its status, what it is and who owns it.
2. Two tiles: **Mileage** and **Repairs** (everything spent on it so far).
3. **Papers**, by what needs doing:
   - A line such as "1 ended · 2 ending soon · 3 not added" (zeros are left out) over a bar with one piece per paper: red ended, yellow ending, grey not added, green fine.
   - A row for each paper that has ended or is ending, most urgent first: "Ended 7 days ago", "Ends today", "Ends tomorrow" or "Ends in 5 days", the date, and **Renew**.
   - **Tap to add**: a button for each missing paper.
   - The rest in one line: "4 fine · next is Permit, Mar 2027".
   - When all six are fine, only "All 6 are fine" and "Next to end: Insurance, Mar 2027".
4. **Trips, Diesel, Repairs** and (admins) **Loan**, one at a time.
5. A bar at the bottom: **Log repair** and **Add diesel**.

## Flows

1. **Renew a paper on a phone.** Tap Renew: the paper's sheet opens on its upload, with the current file above it and "Keep the current one" to change your mind. Take a photo or choose a file, then set the new dates. The card changes as soon as each is saved.
2. **Look at a paper.** Tap its row for the file, its dates, Replace and Delete. "See all", or the line of fine papers, opens all six. On a phone Delete shows the paper and says what the vehicle is left without; "Keep it" leaves it.
3. **Add a missing paper.** Tap its "+" button: its sheet opens on the upload.
4. **Log a repair or add diesel.** The form opens with this vehicle already picked. The list behind it shows only this vehicle.

## Rules the user can notice

- "Ending" means 30 days or fewer. Days are counted in India time, and the last day itself is "Ends today", not ended.
- A paper with no file is **not added**, even if dates were typed for it. A file with no end date is **fine**, and is never "next to end". The RC never has dates.
- Vehicles are locked against deletion in the database; see the rule file.

## Where it lives

- Pages: `src/app/admin/vehicles/`; list `src/components/vehiclesPage/`; vehicle page `src/components/vehicleDetailPage/` (`papersCard.tsx` is the phone card); paper sheets `src/components/documentModal/`.
- Which papers have dates, and what state a paper is in: `src/lib/datedPapers.ts`. The 30 days: `src/utils/expiryStatus.ts`.
- API: `/api/vehicles`, `/api/vehicles/all`, `/api/vehicles/documents`. SQL: `sql/56`. Rule: `.claude/rules/record-deletion.md`.
- Tests: `test/components/vehicleDetailPage/`, `test/components/documentModal/`, `e2e/features/vehicles/`.

## Why it works this way

- [0037](../decisions/0037-staff-may-save-paper-dates.md): staff may save a paper's dates and nothing else about a vehicle.
- [0039](../decisions/0039-every-paper-but-the-rc-has-dates.md): every paper but the RC has dates, from one list.

## Not built / open questions

- The figures at the top of the list ignore the paper filters (see [pending.md](../pending.md)).
