import { readAll } from "@/lib/readAll";
import { supabaseAdmin } from "@/lib/supabase";
import type { ClientBalance } from "./route";

/** How long without a payment before money owed is counted as late on the list. */
export const LATE_AFTER_DAYS = 30;

const dayNumber = (date: string) => Math.floor(Date.parse(`${date.slice(0, 10)}T00:00:00Z`) / 86_400_000);

/** Money owed by clients who have not paid for over 30 days, the largest first. A client who never paid counts from their first bill. */
export function latePayers(
  balances: Pick<ClientBalance, "client_id" | "outstanding" | "last_payment_date" | "oldest_unpaid_date">[],
  names: Map<number, string>,
  today: string,
): { amount: number; clients: string[] } {
  const late = balances
    .filter((b) => {
      const since = b.last_payment_date ?? b.oldest_unpaid_date;
      return Number(b.outstanding) > 0 && since != null && dayNumber(today) - dayNumber(since) > LATE_AFTER_DAYS;
    })
    .sort((a, b) => Number(b.outstanding) - Number(a.outstanding));
  return {
    amount: late.reduce((sum, b) => sum + Number(b.outstanding), 0),
    clients: late.map((b) => names.get(b.client_id)).filter((name): name is string => !!name),
  };
}

/** Client ids with the largest debt first. `ids` come ordered by name, which settles a tie. */
export function owedFirst(
  ids: number[],
  balances: Map<number, Pick<ClientBalance, "outstanding">>,
  { settledOnly, byAmount }: { settledOnly: boolean; byAmount: boolean },
): number[] {
  const owes = (id: number) => Number(balances.get(id)?.outstanding ?? 0);
  const kept = settledOnly ? ids.filter((id) => owes(id) <= 0) : [...ids];
  return byAmount ? kept.sort((a, b) => owes(b) - owes(a)) : kept;
}

/** What clients paid this month so far, and who, the largest first. Undone payments are left out. */
export async function fetchCollections(today: string, names: Map<number, string>): Promise<{ amount: number; clients: string[] }> {
  const payments = await readAll<{ id: number; client_id: number; amount: number | string }>((from, to) =>
    supabaseAdmin
      .from("client_ledger_entries")
      .select("id, client_id, amount")
      .eq("entry_type", "PAYMENT")
      .is("reverses_entry_id", null)
      .gte("entry_date", `${today.slice(0, 7)}-01`)
      .lte("entry_date", today)
      .order("id", { ascending: true })
      .range(from, to),
  );
  if (payments.length === 0) return { amount: 0, clients: [] };
  const { data: undone, error } = await supabaseAdmin
    .from("client_ledger_entries")
    .select("reverses_entry_id")
    .in(
      "reverses_entry_id",
      payments.map((p) => p.id),
    );
  if (error) throw error;
  const gone = new Set((undone ?? []).map((row) => row.reverses_entry_id as number));
  const byClient = new Map<number, number>();
  for (const p of payments) {
    if (gone.has(p.id)) continue;
    byClient.set(p.client_id, (byClient.get(p.client_id) ?? 0) + Number(p.amount));
  }
  const sorted = [...byClient].sort((a, b) => b[1] - a[1]);
  return {
    amount: sorted.reduce((sum, [, paid]) => sum + paid, 0),
    clients: sorted.map(([id]) => names.get(id)).filter((name): name is string => !!name),
  };
}

/** Tells a client with nothing recorded from one that isn't there, so the second can answer 404. */
export async function clientExists(id: number): Promise<boolean> {
  const { data, error } = await supabaseAdmin.from("clients").select("id").eq("id", id).maybeSingle();
  if (error) throw error;
  return data != null;
}
