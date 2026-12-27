// An EMI the nightly job recorded as paid, and an admin then reversed, is one
// a person has said was not paid. The job must not pay it again: it stays
// overdue, and the ordinary overdue reminders chase it, until someone records
// a payment (docs/decisions/0001).

const CHUNK = 100;

/**
 * Of the given installments, the ids with an AUTO payment that was reversed.
 * Throws if it can't tell, so the caller settles nothing rather than guessing.
 */
async function findReversedAutoEmis(supabase, installmentIds) {
  const rejected = new Set();

  for (let i = 0; i < installmentIds.length; i += CHUNK) {
    const { data: auto, error } = await supabase
      .from("loan_payments")
      .select("id, installment_id")
      .in("installment_id", installmentIds.slice(i, i + CHUNK))
      .eq("payment_method", "AUTO")
      .is("reverses_payment_id", null);
    if (error) throw new Error(`Failed to load automatic payments: ${error.message}`);
    if (!auto || auto.length === 0) continue;

    const installmentOf = new Map(auto.map((p) => [p.id, p.installment_id]));
    const { data: reversals, error: reversalErr } = await supabase
      .from("loan_payments")
      .select("reverses_payment_id")
      .in("reverses_payment_id", [...installmentOf.keys()]);
    if (reversalErr) throw new Error(`Failed to load reversals: ${reversalErr.message}`);

    for (const r of reversals || []) rejected.add(installmentOf.get(r.reverses_payment_id));
  }

  return rejected;
}

module.exports = { findReversedAutoEmis };
