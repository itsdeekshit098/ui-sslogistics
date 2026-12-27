# 0041 — A phone says Undo where the website says Reverse

- **Status:** Accepted
- **Date:** 2026-12-25
- **Area:** loans, private fundings, clients, salaries, every "Are you sure?" on a phone

## Situation

A wrong entry in a ledger is corrected by a second row that cancels it. The screens called this "Reverse", a word from accounts. The confirm said "Are you sure?" without showing which record was meant, or what would be different afterwards. Desktop screens were to stay as they are.

## Options considered

1. **Change the word everywhere.** One word, but it changes the desktop screens and the server's messages.
2. **Undo on a phone, Reverse on the website.** Two words for one action.

## Decision

Option 2, as asked in the brief for the phone design.

- On a phone the button is Undo. The cancelled entry has the badge Undone, and the row that cancels it Correction, so no badge reads like the button.
- A confirm on a phone shows the record as a card, says what will happen, then has "Keep it" and one red button that names the action. The words come from the figures already on screen: an EMI becomes unpaid, or overdue, or stays partly paid.
- The entry itself still stays in the list, crossed out. Undoing never deletes a row.
- The words live in each module's `*Phone.utils.ts`; the shared pieces are in `src/lib/confirmWords.ts`, and the sheet is `ConfirmModal` with `phone`.

_27 Dec 2026: the new desktop screens say Undo too ([desktop-pages.md](../features/desktop-pages.md)). The server's messages still say "reversed"._

## What it costs

- Someone who uses both screens meets two words for the same thing.
- The server's refusals and the activity log still say "reversed", on a phone too.
- A new confirm needs its own words for a phone. Without them it shows the desktop dialog.
