# 0039 — Every paper but the RC has dates, from one shared list

- **Status:** Accepted
- **Date:** 2026-12-24
- **Area:** vehicles, papers, Home, the daily reminder job

## Situation

Only insurance and FC had dates. A permit, pollution certificate or road tax could end without anyone being told. The two dated papers were also written out by name in about fifteen places, so adding one meant finding them all.

## Options considered

1. **Add three more names in each place.** Quick, and the next paper repeats the hunt.
2. **A table of papers, one row each, with dates.** The cleanest shape, but it moves every stored file path and changes fields the phone app reads.
3. **Columns on `vehicles`, as insurance and FC have, and one list in the code that everything reads.**

## Decision

Option 3. `sql/56` adds the columns; `src/lib/datedPapers.ts` lists the papers. Saving, statuses, filters, "due" counts, deleting a paper and the screens go through that list. The RC is not on it.

On the desktop vehicle list, FC and insurance keep their own columns and the other three share "Other papers", which shows whichever needs doing first. Five columns would not fit.

Dates stay optional. A paper on file with no dates counts as fine, because some road tax is paid once for the vehicle's life; the Papers sheet says "No dates" and offers "Set dates".

## Consequences

- More vehicles will count as due once people enter these dates.
- Until `sql/56` is applied, FC and insurance work as before, and saving or filtering by the new dates answers 503 with a message that names the file. That fallback can go once every database has it.
- The reminder job is plain Node and keeps its own copy of the list; a test fails if the two differ.
- The phone app is not changed. Its Home counts come from the same server and will include the new papers.

## Where it shows up

`src/lib/datedPapers.ts` · `src/app/api/vehicles/` · `src/app/api/home/summary/` · `scripts/check-document-expiry.js` · `test/scripts/documentExpiryPapers.test.ts`
