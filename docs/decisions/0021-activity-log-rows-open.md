# 0021 — Activity log rows open to show their details

- **Status:** Accepted
- **Date:** 2026-11-29
- **Area:** activity log

## Situation

Every field was shown under each entry. Long values were cut off with no way to read them, and only the first four changed fields were shown.

## Options

- A table with rows that open (`EnterpriseTable`). Closest to a change log referenced from elsewhere, but the table gives up its phone cards once rows can open.
- A list that opens (`Accordion`).
- The same, with the previous value beside the new one. Needs every update route to record the old values.

## Decision

Use `Accordion`: one short row per entry, opening to every recorded field. Previous values are not recorded for now. The mobile app's cards open the same way.

## What it costs

- A field is one tap further away.
- An update shows what a field became, not what it was.

## Where it shows up

`src/app/admin/activity-log/` · `../mobile_sslogistics/lib/features/activity_log/`
