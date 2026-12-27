import type { ConfirmPhoneWords } from "@ui/patterns/confirmModal";

/** The last words of a confirm on a phone, when nothing brings the record back. */
export const CANT_UNDO = "You can’t undo this.";

/** A ledger entry is never erased: undoing it leaves it in its list. */
export const STAYS_CROSSED_OUT = "The entry stays in the list, crossed out.";

/**
 * What a phone asks before something is deleted: "Delete this paper?", the
 * record, what goes with it, and "Delete paper".
 */
export function deleteWords(noun: string, { name, lines, text }: Pick<ConfirmPhoneWords, "name" | "lines" | "text">): ConfirmPhoneWords {
  return { title: `Delete this ${noun}?`, name, lines, text: `${text} ${CANT_UNDO}`, confirmText: `Delete ${noun}` };
}

/**
 * A ledger line's note on a phone. The server writes "Reversal of #12" on the
 * line that undoes another; the badge already says so, and #12 is shown
 * nowhere, so only a reason someone typed is kept.
 */
export function ledgerNote(note: string | null | undefined): string | null {
  return note?.replace(/^Reversal of #\d+(:\s*)?/, "").trim() || null;
}
