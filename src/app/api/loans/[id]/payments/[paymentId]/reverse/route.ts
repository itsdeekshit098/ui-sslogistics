import { after } from "next/server";
import { requireStrictAdminAuth } from "@/lib/auth";
import { apiError, apiSuccess, handleApiError } from "@/lib/apiResponse";
import { logActivity } from "@/lib/activityLog";
import { logger } from "@/lib/logger";
import { supabaseAdmin } from "@/lib/supabase";
import { todayInIndia } from "@/lib/dateOnly";
import { FORECLOSURE_NOT_SET_UP, isMissingFunction, parseId } from "../../../../loans.utils";
import { reverseLedgerEntry } from "@/lib/ledgerReversal";

// Undoes a loan payment without deleting it. A new row is inserted pointing at
// the original; the balance views then exclude both — the one that was reversed
// and the one doing the reversing — so the pair nets to zero while the mistake
// and its correction both stay visible in the log.
//
// Reversing the foreclosure that closed a loan also reopens the loan, in the same
// database transaction (sql/55). No other reversal touches the loan's status.

type LoanPaymentRow = {
  id: number;
  loan_id: number;
  installment_id: number | null;
  payment_type: string;
  amount: number;
  reverses_payment_id: number | null;
};

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string; paymentId: string }> },
) {
  try {
    const authUser = await requireStrictAdminAuth();

    const { id: idParam, paymentId: paymentIdParam } = await params;
    const loanId = parseId(idParam);
    const paymentId = parseId(paymentIdParam);

    if (loanId === null || paymentId === null) {
      return apiError("Invalid loan or payment ID", 400);
    }

    let reason = "";
    try {
      const body = await req.json();
      reason = typeof body?.reason === "string" ? body.reason.trim().slice(0, 200) : "";
    } catch {
      // A reason is optional, so an empty body is fine.
    }

    let reopened = false;
    let notSetUp = false;

    const result = await reverseLedgerEntry<LoanPaymentRow>({
      table: "loan_payments",
      reversesColumn: "reverses_payment_id",
      ownerColumn: "loan_id",
      ownerId: loanId,
      entryId: paymentId,
      selectColumns: "id, loan_id, installment_id, payment_type, amount, reverses_payment_id",
      notFoundMessage: "Payment not found",
      ownerMismatchMessage: "That payment belongs to a different loan",
      alreadyReversedMessage: "This payment has already been reversed",
      buildInsertRow: (original) => ({
        loan_id: loanId,
        installment_id: original.installment_id,
        payment_type: original.payment_type,
        amount: original.amount,
        paid_on: todayInIndia(),
        notes: reason
          ? `Reversal of #${paymentId}: ${reason}`
          : `Reversal of #${paymentId}`,
        reverses_payment_id: paymentId,
        created_by: authUser.id,
      }),
      insertReversal: (original, row) =>
        original.payment_type === "FORECLOSURE"
          ? supabaseAdmin
              .rpc("reverse_loan_foreclosure", {
                p_loan_id: loanId,
                p_payment_id: paymentId,
                p_notes: row.notes,
                p_user: authUser.id,
                p_today: row.paid_on,
              })
              .then(({ data, error }) => {
                reopened = data?.reopened === true;
                notSetUp = isMissingFunction(error);
                return { data: data?.payment ?? null, error };
              })
          : null,
    });

    if (notSetUp) {
      logger.error("reverse_loan_foreclosure is missing: apply sql/55", { loanId, paymentId });
      return apiError(FORECLOSURE_NOT_SET_UP, 503);
    }
    if (result.response) return result.response;
    const reversal = result.reversal;

    after(async () => {
      await logActivity({
        action: "REVERSE_LOAN_PAYMENT",
        userId: authUser.id,
        userEmail: authUser.email,
        userDisplayName: authUser.displayName,
        tableName: "loan_payments",
        recordId: reversal.id,
        details: { loan_id: loanId, reversed_payment_id: paymentId, reason },
      });
      if (reopened) {
        await logActivity({
          action: "UPDATE_LOAN",
          userId: authUser.id,
          userEmail: authUser.email,
          userDisplayName: authUser.displayName,
          tableName: "loans",
          recordId: loanId,
          details: {
            changes: { status: "ACTIVE", closed_on: null },
            reversed_payment_id: paymentId,
          },
        });
      }
    });

    return apiSuccess(
      { payment: reversal },
      reopened ? "Payment reversed and loan reopened" : "Payment reversed",
      201,
    );
  } catch (err: unknown) {
    return handleApiError(err);
  }
}
