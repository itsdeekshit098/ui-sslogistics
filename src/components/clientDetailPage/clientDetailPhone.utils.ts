import { ledgerNote, STAYS_CROSSED_OUT, CANT_UNDO } from "@/lib/confirmWords";
import type { ConfirmPhoneWords } from "@ui/patterns/confirmModal";
import { formatCurrency, formatDate, formatDayMonth, formatMonth, telHref } from "@/lib/format";
import type { Client, ClientContact, ClientDeployment, LedgerEntry } from "@/components/clientsPage/clientsPage.types";
import { contactRoleLine, deploymentTermsLine, deploymentTitle } from "./clientTabsPhone.utils";

const TYPE_TITLES: Record<string, string> = {
  OPENING: "Opening balance",
  BILL: "Bill",
  PAYMENT: "Payment",
  ADJUSTMENT: "Adjustment",
};

/** "Bill INV-1042", "Payment", "Opening balance". */
export function entryTitle(entry: LedgerEntry): string {
  const base = TYPE_TITLES[entry.entry_type] ?? entry.entry_type;
  // The server stores a reversal as an adjustment, whatever it cancels, so
  // naming that type would call an undone payment an "adjustment".
  if (entry.is_reversal) return entry.entry_type === "ADJUSTMENT" ? "Undo of an entry" : `Undo of ${base.toLowerCase()}`;
  return entry.invoice_no ? `${base} ${entry.invoice_no}` : base;
}

/** "28 Nov" this year, "28 Nov 2025" for an earlier one. */
export function entryDate(date: string, today: string): string {
  return date.slice(0, 4) === today.slice(0, 4) ? formatDayMonth(date) : formatDate(date);
}

/** Under the title: when, what for, and how it was paid. */
export function entryLine(entry: LedgerEntry, today: string): string {
  return [
    entryDate(entry.entry_date, today),
    entry.period_month ? `for ${formatMonth(entry.period_month)}` : null,
    ledgerNote(entry.description),
    entry.payment_method,
    entry.reference,
  ]
    .filter(Boolean)
    .join(" · ");
}

/** A bill adds to what is owed (+), a payment takes from it (−). */
export function signedAmount(entry: LedgerEntry): string {
  return `${entry.direction === "CREDIT" ? "−" : "+"} ${formatCurrency(entry.amount)}`;
}

/** The status badge beside a client's name: owes money, holds an advance, or square. */
export function balanceBadge(
  outstanding: number,
  advance: number,
): { label: string; variant: "warning-subtle" | "success-subtle" | "secondary" } {
  if (advance > 0) return { label: "Advance held", variant: "success-subtle" };
  if (outstanding > 0) return { label: "Owes money", variant: "warning-subtle" };
  return { label: "Settled up", variant: "secondary" };
}

/** Whole days from a YYYY-MM-DD date to today (0 on the day itself). */
export function daysSince(date: string, today: string): number {
  const at = (d: string) => {
    const [y, m, day] = d.slice(0, 10).split("-").map(Number);
    return Date.UTC(y, m - 1, day);
  };
  return Math.max(0, Math.round((at(today) - at(date)) / 86_400_000));
}

/**
 * Who the call button at the top of a client's page rings: the main contact,
 * or the only contact when none is marked, and for a person (who has no
 * contacts) themselves. Null when there is no number to ring.
 */
export function clientCall(
  client: Pick<Client, "name" | "party_kind" | "entities">,
  contacts: Pick<ClientContact, "name" | "phone" | "is_primary">[],
): { name: string; href: string } | null {
  if (client.party_kind === "INDIVIDUAL") {
    const href = telHref(client.entities?.phone);
    return href ? { name: client.name, href } : null;
  }
  const main = contacts.find((c) => c.is_primary) ?? (contacts.length === 1 ? contacts[0] : undefined);
  const href = telHref(main?.phone);
  return main && href ? { name: main.name, href } : null;
}

/** What a phone asks before a statement line is undone. A bill had added to what the client owes; a payment had taken from it. */
export function undoClientEntryWords(entry: LedgerEntry, clientName: string, today: string): ConfirmPhoneWords {
  const what = entry.entry_type === "BILL" ? "bill" : entry.entry_type === "PAYMENT" ? "payment" : "entry";
  const amount = formatCurrency(entry.amount);
  return {
    title: `Undo this ${what}?`,
    name: `${amount} · ${entryTitle(entry)}`,
    lines: [clientName, entryLine(entry, today)],
    text: `The ${amount} ${entry.direction === "CREDIT" ? "goes back to" : "comes off"} what they owe. ${STAYS_CROSSED_OUT}`,
    confirmText: `Undo ${what}`,
  };
}

/** What a phone asks before a contact is taken off a client. */
export function removeContactWords(contact: Pick<ClientContact, "name" | "role" | "designation" | "phone">, clientName: string): ConfirmPhoneWords {
  return {
    title: "Remove this contact?",
    name: contact.name,
    lines: [contactRoleLine(contact) || null, contact.phone],
    text: `Their name and number are deleted from ${clientName}. ${CANT_UNDO}`,
    confirmText: "Remove contact",
  };
}

/** What a phone asks before a vehicle is taken off a client. */
export function removeDeploymentWords(deployment: ClientDeployment, clientName: string): ConfirmPhoneWords {
  return {
    title: "Remove this vehicle?",
    name: deploymentTitle(deployment),
    lines: [deploymentTermsLine(deployment) || null],
    text: `It is no longer listed as working for ${clientName}. Bills already added stay. ${CANT_UNDO}`,
    confirmText: "Remove vehicle",
  };
}
