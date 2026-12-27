import { supabaseAdmin } from "@/lib/supabase";

export interface EntityUsage {
  vehicles: number;
  loans: number;
  /** Private loans and money lent. */
  fundings: number;
  /** Firms naming this person as their proprietor. */
  firms: number;
  clients: number;
  bankAccounts: number;
}

/** What still uses a firm or person: each of these stops a delete. */
export async function entityUsage(id: number): Promise<EntityUsage & { error: unknown }> {
  const results = await Promise.all([
    supabaseAdmin
      .from("vehicles")
      .select("id", { count: "exact", head: true })
      .eq("owner_entity_id", id),
    supabaseAdmin
      .from("loans")
      .select("id", { count: "exact", head: true })
      .eq("borrower_entity_id", id),
    supabaseAdmin
      .from("fundings")
      .select("id", { count: "exact", head: true })
      .or(`borrower_entity_id.eq.${id},counterparty_entity_id.eq.${id}`),
    supabaseAdmin
      .from("entities")
      .select("id", { count: "exact", head: true })
      .eq("proprietor_entity_id", id),
    supabaseAdmin
      .from("clients")
      .select("id", { count: "exact", head: true })
      .eq("entity_id", id),
    supabaseAdmin
      .from("bank_accounts")
      .select("id", { count: "exact", head: true })
      .eq("holder_entity_id", id),
  ]);
  const [vehicles, loans, fundings, firms, clients, bankAccounts] = results.map((r) => r.count ?? 0);
  return { vehicles, loans, fundings, firms, clients, bankAccounts, error: results.find((r) => r.error)?.error ?? null };
}
