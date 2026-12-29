# 0048 — Closing a trip never assumes the balance was paid

- **Status:** Accepted
- **Date:** 2026-12-29
- **Area:** trips (`completedTripModal`), web and phone

## Situation

Closing a booking opened with "Balance received now" already filled with the price less the advance. Someone entering the costs in a hurry could save money nobody had paid, and the trip's profit with it.

## Options considered

1. **Keep it filled in.** Quickest when the customer paid in full, and wrong without a sign when they did not.
2. **Leave it empty.** Safe, but the usual answer has to be worked out and typed.
3. **Leave it empty, with one button that fills in the balance.**

## Decision

Option 3. It starts at 0 only when the advance already covers the price.

## Consequences

- One more tap when the customer paid in full.
- No profit or loss is shown until the amount is in.
- The Flutter app was not changed.

## Where it shows up

`src/components/completedTripModal/completedTripModal.tsx` · `e2e/features/trips/closeAndAssign.spec.ts` · [trips.md](../features/trips.md)
