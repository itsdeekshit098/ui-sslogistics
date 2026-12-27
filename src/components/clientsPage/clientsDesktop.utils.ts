import { labelFromCode } from "@/lib/format";
import type { Client, ClientSummary } from "./clientsPage.types";
import { describeFleetMix } from "./clientsPage.utils";

/** "2 contacts", "a contact", or null for none. */
export function countWords(n: number, one: string, many = `${one}s`): string | null {
  return n === 0 ? null : n === 1 ? `a ${one}` : `${n} ${many}`;
}

/** "a", "a and b", "a, b and c". */
export function listWords(words: string[]): string {
  return words.length < 2 ? (words[0] ?? "") : `${words.slice(0, -1).join(", ")} and ${words[words.length - 1]}`;
}

/** The names under a figure: two of them, then how many more. */
export function namesUnder(names: string[], none: string): string {
  if (names.length === 0) return none;
  return names.length <= 2 ? listWords(names) : `${names[0]}, ${names[1]} and ${names.length - 2} more`;
}

/** "5 of 6 clients", with any money clients have paid ahead. */
export function owedSub(summary: ClientSummary, money: (n: number) => string): string {
  const who = `${summary.clientsWithDues} of ${summary.totalClients} ${summary.totalClients === 1 ? "client" : "clients"}`;
  return summary.totalAdvance > 0.004 ? `${who} · ${money(summary.totalAdvance)} held as advance` : who;
}

/** "today", "yesterday", "73 days ago". */
export function agoWords(date: string, today: string): string {
  const day = (d: string) => Math.floor(Date.parse(`${d.slice(0, 10)}T00:00:00Z`) / 86_400_000);
  const days = day(today) - day(date);
  return days <= 0 ? "today" : days === 1 ? "yesterday" : `${days} days ago`;
}

/** Under a client's name: their town, and what runs for them. */
export function clientSub(client: Pick<Client, "location" | "deployment_mix">): string {
  return [client.location?.trim(), describeFleetMix(client.deployment_mix)].filter(Boolean).join(" · ");
}

/** A person, or the client's type ("Vendor"). */
export function clientKind(client: Pick<Client, "party_kind" | "client_type">): string {
  return [client.party_kind === "INDIVIDUAL" ? "Person" : null, labelFromCode(client.client_type)].filter(Boolean).join(" · ");
}
