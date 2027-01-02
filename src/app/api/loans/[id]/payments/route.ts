import { after } from "next/server";
import { requireStrictAdminAuth } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase";
import { alreadySaved, saveOnce } from "@/lib/saveOnce";
import { apiError, apiSuccess, handleApiError, readJsonObject, serverError } from "@/lib/apiResponse";
import { todayInIndia } from "@/lib/dateOnly";
import { logActivity } from "@/lib/activityLog";
import { logger } from "@/lib/logger";
import { replaceLateAlertWithPaid } from "@/lib/emiPaidAlert";
import {
  FORECLOSURE_NOT_SET_UP,
  INSTALLMENT_MANUAL_STATUSES,
  PAYMENT_TYPES,
  isMissingFunction,
  isValidDateString,
  moneyMessage,
  moneyProblem,
  optionalText,
  parseId,
} from "../../loans.utils";

// Records what actually happened against a loan: an EMI settled, a prepayment,
// a foreclosure, a bounce charge. Append-only — nothing here is ever edited or
// deleted, corrections go through the reverse endpoint. A foreclosure also
// closes the loan, in the same database transaction (sql/55).

const LOAN_NOT_ACTIVE = "This loan is not active, so it can't be foreclosed";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const authUser = await requireStrictAdminAuth();

    const { id: idParam } = await params;
    const loanId = parseId(idParam);
    if (loanId === null) {
      return apiError("Invalid loan ID", 400);
    }

    const body = await readJsonObject(req);
    if (!body) return apiError("The request body must be a JSON object", 400);

    const once = saveOnce(req, "loan_payments", { loan_id: loanId });
    const earlier = await once.find();
    if (earlier) return alreadySaved({ payment: earlier });

    const { data: loan, error: loanErr } = await supabaseAdmin
      .from("loans")
      .select("id, status, start_date")
      .eq("id", loanId)
      .maybeSingle();

    if (loanErr) return serverError(loanErr);
    if (!loan) return apiError("Loan not found", 404);

    const paymentType = String(body.payment_type ?? "EMI");
    if (!(PAYMENT_TYPES as readonly string[]).includes(paymentType)) {
      return apiError(
        `Invalid payment type. Allowed values: ${PAYMENT_TYPES.join(", ")}`,
        400,
      );
    }

    // Foreclosing ends the loan, so there has to be a running one to end. The
    // database function checks again under a lock, which is what stops a double tap.
    const isForeclosure = paymentType === "FORECLOSURE";
    if (isForeclosure && loan.status !== "ACTIVE") {
      return apiError(LOAN_NOT_ACTIVE, 409);
    }

    const amountProblem = moneyProblem(body.amount);
    if (amountProblem) {
      return apiError(moneyMessage(amountProblem, "Amount must be greater than zero"), 400);
    }
    const amount = body.amount as number;

    // Today in India: the UTC date is still "yesterday" for the first 5½ hours
    // of each Indian day.
    const today = todayInIndia();
    const paidOn = body.paid_on ?? today;
    if (!isValidDateString(paidOn)) {
      return apiError("Invalid payment date", 400);
    }
    // A payment is something that already happened, and can't pre-date the loan.
    // A future date would also become the loan's "last payment" on every screen.
    if (paidOn > today) {
      return apiError("The payment date can't be in the future", 400);
    }
    if (loan.start_date && paidOn < String(loan.start_date)) {
      return apiError("The payment date can't be before the loan started", 400);
    }

    let installmentId: number | null = null;

    if (paymentType === "EMI") {
      const emiInstallmentId = parseId(body.installment_id);
      if (emiInstallmentId === null) {
        return apiError("An EMI payment must say which installment it settles", 400);
      }
      installmentId = emiInstallmentId;

      // Read the derived state, not the raw row, so we know what is already
      // paid against this installment before allowing more.
      const { data: installment, error: instErr } = await supabaseAdmin
        .from("loan_installment_state")
        .select("id, loan_id, amount_due, amount_paid, amount_remaining, status")
        .eq("id", installmentId)
        .maybeSingle();

      if (instErr) return serverError(instErr);
      if (!installment) return apiError("Installment not found", 404);
      if (installment.loan_id !== loanId) {
        return apiError("That installment belongs to a different loan", 400);
      }
      if (installment.status === "PAID") {
        return apiError("This installment is already fully paid", 409);
      }
      if (installment.status === "WAIVED") {
        return apiError("This installment was waived and cannot be paid", 409);
      }
      // Overpaying an installment would misreport the loan; the surplus belongs
      // on a PREPAYMENT row instead, where it reduces the balance without
      // pretending the schedule changed.
      if (amount > Number(installment.amount_remaining)) {
        return apiError(
          `That is more than the ₹${Number(installment.amount_remaining).toLocaleString("en-IN")} still due on this installment. Record the extra as a prepayment.`,
          400,
        );
      }
    } else if (body.installment_id != null && body.installment_id !== "") {
      // Charges and prepayments may optionally cite an installment for context
      // (display only — loan_balances.total_paid already excludes CHARGE, and
      // sql/42_fix_charge_installment_state.sql excludes it from
      // loan_installment_state's amount_paid too). Still worth confirming the
      // installment is actually on this loan before attaching it.
      const parsed = parseId(body.installment_id);
      if (parsed === null) {
        return apiError("Invalid installment ID", 400);
      }
      const { data: contextInstallment, error: contextErr } = await supabaseAdmin
        .from("loan_installments")
        .select("id, loan_id")
        .eq("id", parsed)
        .maybeSingle();
      if (contextErr) return serverError(contextErr);
      if (!contextInstallment) return apiError("Installment not found", 404);
      if (contextInstallment.loan_id !== loanId) {
        return apiError("That installment belongs to a different loan", 400);
      }
      installmentId = parsed;
    }

    // Free text must be text, and a reference is refused rather than cut when
    // too long (a very long one also stretches the payment history).
    const paymentMethod = optionalText(body.payment_method, 60);
    if ("error" in paymentMethod) return apiError("Payment method is not valid", 400);
    const reference = optionalText(body.reference, 100);
    if ("error" in reference) {
      return apiError(
        reference.error === "too_long"
          ? "Reference must be 100 characters or less"
          : "Reference must be text",
        400,
      );
    }
    const notes = optionalText(body.notes, 500, { truncate: true });
    if ("error" in notes) return apiError("Notes must be text", 400);

    const insertPayload = {
      loan_id: loanId,
      installment_id: installmentId,
      payment_type: paymentType,
      amount,
      paid_on: paidOn,
      payment_method: paymentMethod.value,
      reference: reference.value,
      notes: notes.value,
      created_by: authUser.id,
    };

    const { data: payment, error, repeated } = isForeclosure
      ? { ...(await supabaseAdmin.rpc("foreclose_loan", {
          p_loan_id: loanId,
          p_installment_id: installmentId,
          p_amount: amount,
          p_paid_on: paidOn,
          p_payment_method: paymentMethod.value,
          p_reference: reference.value,
          p_notes: notes.value,
          p_user: authUser.id,
        })), repeated: false }
      : await once.insert(insertPayload);

    if (error) {
      if (isForeclosure && error.message?.includes("loan_not_active")) {
        return apiError(LOAN_NOT_ACTIVE, 409);
      }
      if (isForeclosure && error.message?.includes("loan_not_found")) {
        return apiError("Loan not found", 404);
      }
      if (isForeclosure && isMissingFunction(error)) {
        logger.error("foreclose_loan is missing: apply sql/55", { loanId });
        return apiError(FORECLOSURE_NOT_SET_UP, 503);
      }
      return serverError(error);
    }
    if (repeated) return alreadySaved({ payment });

    after(async () => {
      await logActivity({
        action: "CREATE_LOAN_PAYMENT",
        userId: authUser.id,
        userEmail: authUser.email,
        userDisplayName: authUser.displayName,
        tableName: "loan_payments",
        recordId: payment.id,
        details: { loan_id: loanId, payment_type: paymentType, amount, paid_on: paidOn },
      });
      if (isForeclosure) {
        await logActivity({
          action: "UPDATE_LOAN",
          userId: authUser.id,
          userEmail: authUser.email,
          userDisplayName: authUser.displayName,
          tableName: "loans",
          recordId: loanId,
          details: {
            changes: { status: "FORECLOSED", closed_on: paidOn },
            payment_id: payment.id,
          },
        });
      }
      if (paymentType === "EMI" && installmentId !== null) await replaceLateAlertWithPaid(loanId, installmentId);
    });

    return apiSuccess(
      { payment },
      isForeclosure ? "Payment recorded and loan closed" : "Payment recorded",
      201,
    );
  } catch (err: unknown) {
    return handleApiError(err);
  }
}

// ─── PUT — flag an installment as bounced or waived ───
// These are states no payment row can express: the mandate failed, or the
// lender let it go. Kept on the installment as an explicit override rather than
// inferred, and clearable by sending null.

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const authUser = await requireStrictAdminAuth();

    const { id: idParam } = await params;
    const loanId = parseId(idParam);
    if (loanId === null) {
      return apiError("Invalid loan ID", 400);
    }

    const body = await readJsonObject(req);
    if (!body) return apiError("The request body must be a JSON object", 400);

    const installmentId = parseId(body.installment_id);
    if (installmentId === null) {
      return apiError("Missing installment ID", 400);
    }

    const manualStatus =
      body.manual_status == null || body.manual_status === ""
        ? null
        : String(body.manual_status);

    if (
      manualStatus !== null &&
      !(INSTALLMENT_MANUAL_STATUSES as readonly string[]).includes(manualStatus)
    ) {
      return apiError(
        `Invalid status. Allowed values: ${INSTALLMENT_MANUAL_STATUSES.join(", ")}`,
        400,
      );
    }

    const { data: installment, error: fetchErr } = await supabaseAdmin
      .from("loan_installments")
      .select("id, loan_id")
      .eq("id", installmentId)
      .maybeSingle();

    if (fetchErr) return serverError(fetchErr);
    if (!installment) return apiError("Installment not found", 404);
    if (installment.loan_id !== loanId) {
      return apiError("That installment belongs to a different loan", 400);
    }

    const { data, error } = await supabaseAdmin
      .from("loan_installments")
      .update({
        manual_status: manualStatus,
        notes: body.notes !== undefined ? String(body.notes ?? "").trim() || null : undefined,
      })
      .eq("id", installmentId)
      .select("*")
      .single();

    if (error) return serverError(error);

    after(async () => {
      await logActivity({
        action: "UPDATE_LOAN_INSTALLMENT",
        userId: authUser.id,
        userEmail: authUser.email,
        userDisplayName: authUser.displayName,
        tableName: "loan_installments",
        recordId: installmentId,
        details: { loan_id: loanId, manual_status: manualStatus },
      });
    });

    return apiSuccess({ installment: data }, "Installment updated", 200);
  } catch (err: unknown) {
    return handleApiError(err);
  }
}
