/* eslint-disable @typescript-eslint/no-require-imports */
// The loan part of the 8:30 job (scripts/morning-alerts.js): auto-settles EMIs
// whose due date has passed with nothing logged against them, then lists what
// admins should be told: an EMI due tomorrow, one still unpaid (bounced
// mandates, genuine partials), and a loan approaching its final installment.
// It sends nothing itself. Plain CommonJS that talks to Supabase with the
// service-role key, since the job runs on GitHub Actions, not in the app.
//
// Reads loan_installment_state (sql/31_add_loans.sql) rather than the raw
// installments table, so "unpaid" means what the payment rows actually say —
// not merely that the due date has passed.
//
// Auto-settlement (autoSettleOverdueEmis, below) inserts a real loan_payments
// row for any OVERDUE/PARTIAL installment once its due date has passed — on
// the assumption that the EMI mandate went through and just hasn't been
// clicked "paid" yet. This is a deliberate trade: it stops the manual step
// and the overdue nagging entirely, in exchange for occasionally recording a
// payment that didn't actually happen. Recovery is manual and external (the
// lender chases a real miss) — there is no automated un-settling. Every
// auto-inserted row is tagged payment_method: 'AUTO' and logged to
// activity_log so a real miss can be found and reversed via the normal
// reversal endpoint. BOUNCED installments are left alone — that manual_status
// already means a mandate is known to have failed, so assuming payment there
// would paper over a confirmed problem, not a merely-unconfirmed one. So are
// installments whose AUTO payment an admin has reversed: someone has already
// said that EMI was not paid, so it stays overdue until a payment is recorded.
const { findReversedAutoEmis } = require("./reversed-auto-emis");
const { emiDue, emiLate, emiSettledItself, loanClosing } = require("./lib/alertWords");
const { addDays, daysBetween } = require("./lib/days");

// Days PAST the due date at which an unpaid EMI gets chased again.
const OVERDUE_CHECKPOINTS = [1, 7, 15, 30];

// Days before the final installment at which we flag the loan for closure, so
// there's time to confirm it and chase the NOC / hypothecation release.
const CLOSURE_LEAD_DAYS = 7;

/** YYYY-MM-DD, offset by whole days. Matches how `date` columns compare. */
function dateStr(offsetDays = 0) {
  const d = new Date();
  d.setUTCHours(0, 0, 0, 0);
  d.setUTCDate(d.getUTCDate() + offsetDays);
  return d.toISOString().slice(0, 10);
}

/** Loan context for a set of installments, in one query rather than per row. */
async function loadLoanContext(supabase, loanIds) {
  const { data, error } = await supabase
    .from("loans")
    .select(
      "id, loan_type, status, lenders:lender_id (name), vehicles:vehicle_id (vehicle_number)",
    )
    .in("id", loanIds);

  if (error) {
    console.error("Failed to load loans:", error.message);
    return new Map();
  }

  return new Map((data || []).map((loan) => [loan.id, loan]));
}

/**
 * Records who/what made a ledger entry, mirroring src/lib/activityLog.ts's
 * shape directly (that module is Next.js-only and can't be imported from a
 * standalone script). Fire-and-forget, like its web counterpart — never
 * blocks or fails the settlement it's describing.
 */
async function logActivity(supabase, { action, tableName, recordId, details }) {
  const { error } = await supabase.from("activity_log").insert([
    {
      action,
      user_id: null,
      user_email: null,
      user_display_name: "Scheduled job (auto EMI settlement)",
      table_name: tableName,
      record_id: recordId,
      details,
    },
  ]);
  if (error) console.error("Failed to write activity log:", error.message);
}

/**
 * Auto-settles any EMI whose due date has passed with no payment logged
 * against it yet, on the assumption the mandate went through. Runs before
 * the reminder pass below, so an installment settled here never also
 * generates an overdue nag in the same run. See the module header for the
 * reasoning and the trade-off.
 */
async function autoSettleOverdueEmis(supabase, things) {
  const today = dateStr(0);

  const { data: overdue, error } = await supabase
    .from("loan_installment_state")
    .select("id, loan_id, installment_no, due_date, amount_remaining, status")
    .lt("due_date", today)
    .in("status", ["OVERDUE", "PARTIAL"]);

  if (error) {
    console.error("Failed to load installments to auto-settle:", error.message);
    return 0;
  }
  if (!overdue || overdue.length === 0) return 0;

  const loans = await loadLoanContext(supabase, [...new Set(overdue.map((i) => i.loan_id))]);
  let settled = 0;

  let rejected;
  try {
    rejected = await findReversedAutoEmis(supabase, overdue.map((i) => i.id));
  } catch (err) {
    // Not knowing which ones were reversed, settle nothing tonight. They stay
    // overdue and the next run tries again.
    console.error(err.message);
    return 0;
  }

  for (const installment of overdue) {
    if (rejected.has(installment.id)) continue;

    const loan = loans.get(installment.loan_id);
    // A closed loan's leftover schedule rows aren't owed any more.
    if (!loan || loan.status !== "ACTIVE") continue;

    const amount = Number(installment.amount_remaining);
    if (!(amount > 0)) continue;

    const { data: payment, error: insertErr } = await supabase
      .from("loan_payments")
      .insert([
        {
          loan_id: installment.loan_id,
          installment_id: installment.id,
          payment_type: "EMI",
          amount,
          paid_on: installment.due_date,
          payment_method: "AUTO",
          reference: null,
          notes:
            "Auto-recorded by the daily EMI job — due date passed with no payment logged. " +
            "Reverse this entry from the loan's payment history if the lender confirms it was not actually paid.",
          created_by: null,
        },
      ])
      .select("id")
      .single();

    if (insertErr) {
      console.error(
        `Failed to auto-settle installment ${installment.id} (loan ${installment.loan_id}):`,
        insertErr.message,
      );
      continue;
    }

    settled += 1;

    await logActivity(supabase, {
      action: "CREATE_LOAN_PAYMENT",
      tableName: "loan_payments",
      recordId: payment.id,
      details: {
        loan_id: installment.loan_id,
        payment_type: "EMI",
        amount,
        paid_on: installment.due_date,
        auto: true,
      },
    });

    // The alert about it goes out with the rest of the morning's.
    things.push(emiSettledItself({ installment, loan, amount }));
  }

  return settled;
}

/**
 * What admins should be told about loans this morning. `today` is India's date.
 * A failed read throws: the job then says so, and the other checks go on.
 */
async function checkLoans(supabase, today) {
  const tomorrow = addDays(today, 1);
  const columns = "id, loan_id, installment_no, due_date, amount_remaining, status";
  const state = () => supabase.from("loan_installment_state").select(columns);
  const [due, overdue, balances] = await Promise.all([
    state().eq("due_date", tomorrow).in("status", ["PENDING", "PARTIAL"]),
    state().lt("due_date", today).in("status", ["OVERDUE", "PARTIAL", "BOUNCED"]),
    supabase.from("loan_balances").select("loan_id, final_due_date, installments_left, outstanding"),
  ]);
  for (const [what, read] of [["EMIs due tomorrow", due], ["late EMIs", overdue], ["loan balances", balances]]) {
    if (read.error) throw new Error(`Failed to load ${what}: ${read.error.message}`);
  }
  const closing = (balances.data || []).filter((b) => {
    const left = b.final_due_date ? daysBetween(today, b.final_due_date) : -1;
    return left >= 0 && left <= CLOSURE_LEAD_DAYS;
  });

  const rows = [...(due.data || []), ...(overdue.data || []), ...closing];
  if (rows.length === 0) return [];
  const loans = await loadLoanContext(supabase, [...new Set(rows.map((r) => r.loan_id))]);
  if (loans.size === 0) throw new Error("Failed to load the loans behind the EMIs");
  // A closed loan's leftover schedule rows aren't owed any more.
  const running = (row) => loans.get(row.loan_id)?.status === "ACTIVE";
  const things = [];

  for (const installment of (due.data || []).filter(running)) {
    things.push(emiDue({ installment, loan: loans.get(installment.loan_id) }));
  }
  for (const installment of (overdue.data || []).filter(running)) {
    const days = daysBetween(installment.due_date, today);
    // Only the furthest day passed: one EMI is one alert, even after a missed run.
    const checkpoint = OVERDUE_CHECKPOINTS.filter((c) => days >= c).pop();
    if (checkpoint) things.push(emiLate({ installment, loan: loans.get(installment.loan_id), days, checkpoint }));
  }
  for (const balance of closing.filter(running)) {
    things.push(loanClosing({ balance, loan: loans.get(balance.loan_id) }));
  }
  return things;
}

module.exports = { autoSettleOverdueEmis, checkLoans };
