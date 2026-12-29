import { supabaseAdmin } from "@/lib/supabase";
import { logger } from "@/lib/logger";
import { loadAlertSettings } from "@/lib/alertSettings";
import { isApplePhone, sendWebPush } from "@/lib/webPush";
import { formatCurrency } from "@ui/utils/formatCurrency";
import { plateText } from "@ui/utils/spacedPlate";

/**
 * Once an EMI that had a "late" alert is paid in full, "paid" takes that
 * alert's place on the phones it went to, without a sound. Not on Apple's: an
 * alert there can't be replaced, so it would arrive as one more. Never throws.
 */
export async function replaceLateAlertWithPaid(loanId: number, installmentId: number): Promise<void> {
  try {
    const { data: alerts, error } = await supabaseAdmin.from("notifications").select("user_id").eq("type", "loan_emi_overdue").eq("metadata->>installment_id", String(installmentId));
    if (error) throw error;
    const userIds = [...new Set((alerts ?? []).map((a) => a.user_id as string))];
    if (userIds.length === 0) return;

    const [emi, loan, tokens] = await Promise.all([
      supabaseAdmin.from("loan_installment_state").select("amount_due, status").eq("id", installmentId).maybeSingle(),
      supabaseAdmin.from("loans").select("lenders:lender_id (name), vehicles:vehicle_id (vehicle_number)").eq("id", loanId).maybeSingle(),
      supabaseAdmin.from("device_push_tokens").select("id, token, user_id").eq("platform", "web").in("user_id", userIds),
    ]);
    if (emi.error || loan.error || tokens.error) throw emi.error ?? loan.error ?? tokens.error;
    // A part payment leaves it late.
    if (emi.data?.status !== "PAID") return;

    const phones = ((tokens.data ?? []) as { id: number; token: string; user_id: string }[]).filter((p) => !isApplePhone(p.token));
    if (phones.length === 0) return;
    const { lenders, vehicles } = (loan.data ?? {}) as unknown as { lenders?: { name: string } | null; vehicles?: { vehicle_number: string } | null };
    const settingsOf = await loadAlertSettings(phones.map((p) => p.user_id));
    await sendWebPush(phones, (userId) => ({
      title: settingsOf(userId).show_amounts ? `EMI ${formatCurrency(Number(emi.data?.amount_due) || 0)} is paid` : "An EMI is paid",
      body: [lenders?.name, vehicles && plateText(vehicles.vehicle_number)].filter(Boolean).join(" · "),
      linkPath: `/admin/loans/${loanId}`,
      kind: "paid",
      tag: `emi-${installmentId}`,
      silent: true,
    }));
  } catch (err: unknown) {
    logger.error("Could not replace a late alert with paid", { installmentId, message: err instanceof Error ? err.message : (err as { message?: string } | null)?.message });
  }
}
