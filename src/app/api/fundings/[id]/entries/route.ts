import { after } from "next/server";
import { todayInIndia } from "@/lib/dateOnly";
import { requireStrictAdminAuth } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase";
import { alreadySaved, saveOnce } from "@/lib/saveOnce";
import {
  apiError,
  apiSuccess,
  handleApiError,
  readJsonObject,
  serverError,
} from "@/lib/apiResponse";
import { logActivity } from "@/lib/activityLog";
import { FUNDING_ENTRY_TYPES } from "../../fundings.utils";
import {
  isValidDateString,
  moneyMessage,
  moneyProblem,
  optionalText,
  parseId,
} from "../../../loans/loans.utils";

// Payment methods are lookup values, which the lookups route limits to 60.
const MAX_PAYMENT_METHOD_LENGTH = 60;
const MAX_REFERENCE_LENGTH = 100;
const MAX_DESCRIPTION_LENGTH = 300;

// Money moving on a private funding: more borrowed, principal returned,
// interest handed over, or an agreed write-off. Append-only — a mistake is
// undone through the reverse endpoint, never by editing.

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const authUser = await requireStrictAdminAuth();

    const { id: idParam } = await params;
    const fundingId = parseId(idParam);
    if (fundingId === null) {
      return apiError("Invalid funding ID", 400);
    }

    const body = await readJsonObject(req);
    if (!body) return apiError("Request body must be a JSON object", 400);

    const once = saveOnce(req, "funding_entries", { funding_id: fundingId });
    const earlier = await once.find();
    if (earlier) return alreadySaved({ entry: earlier });

    const { data: funding, error: fundingErr } = await supabaseAdmin
      .from("fundings")
      .select("id, start_date, status")
      .eq("id", fundingId)
      .maybeSingle();

    if (fundingErr) return serverError(fundingErr);
    if (!funding) return apiError("Funding not found", 404);

    const entryType = String(body.entry_type ?? "");
    if (!(FUNDING_ENTRY_TYPES as readonly string[]).includes(entryType)) {
      return apiError(
        `Invalid entry type. Allowed values: ${FUNDING_ENTRY_TYPES.join(", ")}`,
        400,
      );
    }

    // Upper limit and paise check, not just "> 0": a mistyped 1e20 top-up
    // would otherwise go into an append-only ledger and corrupt every total.
    const amountProblem = moneyProblem(body.amount);
    if (amountProblem) {
      return apiError(moneyMessage(amountProblem, "Amount must be greater than zero"), 400);
    }
    const amount = body.amount as number;

    const entryDate = body.entry_date ?? todayInIndia();
    if (!isValidDateString(entryDate)) {
      return apiError("Invalid entry date", 400);
    }
    // Interest is accrued from the first principal entry onward, so an entry
    // before the funding began would be charged at a rate that didn't exist.
    if (entryDate < funding.start_date) {
      return apiError("Entry date cannot be before the funding start date", 400);
    }

    // Repaying more principal than is outstanding would drive the balance
    // negative and quietly stop interest accruing.
    if (entryType === "PRINCIPAL_REPAID" || entryType === "ADJUSTMENT") {
      const { data: balance, error: balanceErr } = await supabaseAdmin
        .from("funding_balances")
        .select("principal_outstanding")
        .eq("funding_id", fundingId)
        .maybeSingle();

      if (balanceErr) return serverError(balanceErr);

      const outstanding = Number(balance?.principal_outstanding ?? 0);
      if (amount > outstanding) {
        return apiError(
          `That is more than the ₹${outstanding.toLocaleString("en-IN")} principal still outstanding.`,
          400,
        );
      }
    }

    // Free-text fields: text only, and a length limit that refuses rather than
    // cuts (a reference number saved half-way is worse than a message). A very
    // long unbroken reference also stretches the entries table off the screen.
    const paymentMethod = optionalText(body.payment_method, MAX_PAYMENT_METHOD_LENGTH);
    if ("error" in paymentMethod) return apiError("Payment method is not valid", 400);
    const reference = optionalText(body.reference, MAX_REFERENCE_LENGTH);
    if ("error" in reference) {
      return apiError(
        reference.error === "too_long"
          ? `Reference must be ${MAX_REFERENCE_LENGTH} characters or less`
          : "Reference must be text",
        400,
      );
    }
    const description = optionalText(body.description, MAX_DESCRIPTION_LENGTH);
    if ("error" in description) {
      return apiError(
        description.error === "too_long"
          ? `Description must be ${MAX_DESCRIPTION_LENGTH} characters or less`
          : "Description must be text",
        400,
      );
    }

    const insertPayload = {
      funding_id: fundingId,
      entry_type: entryType,
      amount,
      entry_date: entryDate,
      payment_method: paymentMethod.value,
      reference: reference.value,
      description: description.value,
      created_by: authUser.id,
    };

    const { data: entry, error, repeated } = await once.insert(insertPayload);

    if (error) return serverError(error);
    if (repeated) return alreadySaved({ entry });

    after(async () => {
      await logActivity({
        action: "CREATE_FUNDING_ENTRY",
        userId: authUser.id,
        userEmail: authUser.email,
        userDisplayName: authUser.displayName,
        tableName: "funding_entries",
        recordId: entry.id,
        details: { funding_id: fundingId, entry_type: entryType, amount, entry_date: entryDate },
      });
    });

    return apiSuccess({ entry }, "Entry recorded", 201);
  } catch (err: unknown) {
    return handleApiError(err);
  }
}
