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
import { parsePageParams } from "@/lib/pagination";
import { readAll } from "@/lib/readAll";
import { clientExists } from "../../clientFigures.utils";
import { logActivity } from "@/lib/activityLog";
import {
  isValidDateString,
  moneyMessage,
  moneyProblem,
  optionalText,
  parseId,
} from "../../../loans/loans.utils";

// The receivables statement. Bills are debits (they owe more), payments are
// credits (they owe less), and the balance is simply the running difference —
// there is no invoice-to-payment matching, because that isn't how this business
// settles: money arrives against the account, not against a specific bill.

const DESCRIPTION_MAX_LENGTH = 300;

const CLIENT_ENTRY_TYPES = ["BILL", "PAYMENT", "OPENING", "ADJUSTMENT"] as const;

interface LedgerRow {
  id: number;
  entry_date: string;
  direction: "DEBIT" | "CREDIT";
  amount: number;
  reverses_entry_id: number | null;
}

// ─── GET — paginated statement with a running balance ───

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    await requireStrictAdminAuth();

    const { id: idParam } = await params;
    const clientId = parseId(idParam);
    if (clientId === null) {
      return apiError("Invalid client ID", 400);
    }

    const { searchParams } = new URL(req.url);
    const { from, to } = parsePageParams(searchParams, { defaultPageSize: 25, maxPageSize: 200 });

    // A running balance is cumulative, so it can't be computed from one page in
    // isolation. This first pass reads only the five columns the arithmetic
    // needs — entries are ordered by (date, id) because a backdated entry gets a
    // later id but belongs earlier in the statement, so id order alone is wrong.
    const rows = await readAll<LedgerRow>((start, end) =>
      supabaseAdmin
        .from("client_ledger_entries")
        .select("id, entry_date, direction, amount, reverses_entry_id")
        .eq("client_id", clientId)
        .order("entry_date", { ascending: true })
        .order("id", { ascending: true })
        .range(start, end),
    );
    if (rows.length === 0 && !(await clientExists(clientId))) return apiError("Client not found", 404);

    // A reversed entry and its reversal both drop out of the balance, so the
    // pair nets to zero while staying visible in the list.
    const reversedIds = new Set(
      rows
        .map((row) => row.reverses_entry_id)
        .filter((value): value is number => value != null),
    );

    const runningById = new Map<number, number>();
    let running = 0;
    for (const row of rows) {
      const counts = row.reverses_entry_id == null && !reversedIds.has(row.id);
      if (counts) {
        running += row.direction === "DEBIT" ? Number(row.amount) : -Number(row.amount);
      }
      runningById.set(row.id, running);
    }

    // Newest first for display; the running balance stays the one computed in
    // chronological order above.
    const ordered = [...rows].reverse();
    const total = ordered.length;
    const pageIds = ordered.slice(from, to + 1).map((row) => row.id);

    if (pageIds.length === 0) {
      return apiSuccess({ data: [], total, closing_balance: running });
    }

    // Second pass fetches the wide columns for this page only.
    const { data: full, error: fullErr } = await supabaseAdmin
      .from("client_ledger_entries")
      .select("*")
      .in("id", pageIds);

    if (fullErr) return serverError(fullErr);

    const byId = new Map((full ?? []).map((row) => [row.id as number, row]));

    // One count per entry so the statement can show a paperclip badge without
    // a request per row — mirrors how fetchClientBalances merges via a Map.
    const { data: attachmentRows } = await supabaseAdmin
      .from("attachments")
      .select("client_entry_id")
      .in("client_entry_id", pageIds);
    const attachmentCounts = new Map<number, number>();
    for (const row of attachmentRows ?? []) {
      const entryId = row.client_entry_id as number;
      attachmentCounts.set(entryId, (attachmentCounts.get(entryId) ?? 0) + 1);
    }

    const data = pageIds
      .map((id) => byId.get(id))
      .filter((row): row is NonNullable<typeof row> => row != null)
      .map((row) => ({
        ...row,
        running_balance: runningById.get(row.id as number) ?? 0,
        is_reversed: reversedIds.has(row.id as number),
        is_reversal: row.reverses_entry_id != null,
        attachment_count: attachmentCounts.get(row.id as number) ?? 0,
      }));

    return apiSuccess({ data, total, closing_balance: running });
  } catch (err: unknown) {
    return handleApiError(err);
  }
}

// ─── POST — add a bill or record a payment ───

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const authUser = await requireStrictAdminAuth();

    const { id: idParam } = await params;
    const clientId = parseId(idParam);
    if (clientId === null) {
      return apiError("Invalid client ID", 400);
    }

    const body = await readJsonObject(req);
    if (!body) return apiError("Request body must be a JSON object", 400);

    const once = saveOnce(req, "client_ledger_entries", { client_id: clientId });
    const earlier = await once.find();
    if (earlier) return alreadySaved({ entry: earlier });

    const { data: client, error: clientErr } = await supabaseAdmin
      .from("clients")
      .select("id, name, is_active")
      .eq("id", clientId)
      .maybeSingle();

    if (clientErr) return serverError(clientErr);
    if (!client) return apiError("Client not found", 404);

    if (client.is_active === false) {
      return apiError(
        `"${client.name}" is inactive. Mark the client active before adding entries.`,
        400,
      );
    }

    const entryType = String(body.entry_type ?? "");
    if (!(CLIENT_ENTRY_TYPES as readonly string[]).includes(entryType)) {
      return apiError(
        `Invalid entry type. Allowed values: ${CLIENT_ENTRY_TYPES.join(", ")}`,
        400,
      );
    }

    const amountProblem = moneyProblem(body.amount);
    if (amountProblem) {
      return apiError(moneyMessage(amountProblem, "Amount must be greater than zero"), 400);
    }

    const entryDate = body.entry_date ?? todayInIndia();
    if (!isValidDateString(entryDate)) {
      return apiError("Invalid date", 400);
    }
    if (entryDate > todayInIndia()) {
      return apiError("Entry date cannot be in the future", 400);
    }

    // The starting balance is entered once, when the client is created. To
    // correct it, reverse it and enter a new one.
    if (entryType === "OPENING") {
      const { data: openings, error: openingErr } = await supabaseAdmin
        .from("client_ledger_entries")
        .select("id")
        .eq("client_id", clientId)
        .eq("entry_type", "OPENING")
        .is("reverses_entry_id", null);
      if (openingErr) return serverError(openingErr);
      const openingIds = (openings ?? []).map((row) => row.id as number);
      if (openingIds.length > 0) {
        const { data: reversals, error: reversalErr } = await supabaseAdmin
          .from("client_ledger_entries")
          .select("reverses_entry_id")
          .in("reverses_entry_id", openingIds);
        if (reversalErr) return serverError(reversalErr);
        if (openingIds.length > (reversals ?? []).length) {
          return apiError(
            "This client already has an opening balance. Reverse it first to enter a different one.",
            400,
          );
        }
      }
    }

    // Direction follows from the type for bills and payments — the caller only
    // gets to choose it for an adjustment, which can go either way.
    let direction: "DEBIT" | "CREDIT";
    if (entryType === "BILL" || entryType === "OPENING") {
      direction = "DEBIT";
    } else if (entryType === "PAYMENT") {
      direction = "CREDIT";
    } else {
      const supplied = String(body.direction ?? "");
      if (supplied !== "DEBIT" && supplied !== "CREDIT") {
        return apiError("An adjustment must say whether it is a debit or a credit", 400);
      }
      direction = supplied;
    }

    let periodMonth: string | null = null;
    if (body.period_month) {
      // Accepts either YYYY-MM from a month input or a full date.
      const raw = String(body.period_month);
      const normalized = raw.length === 7 ? `${raw}-01` : raw.slice(0, 8) + "01";
      if (!isValidDateString(normalized)) {
        return apiError("Invalid billing month", 400);
      }
      periodMonth = normalized;
    }

    // Free text must be text; references and invoice numbers are refused, not
    // cut, when too long (a long one also stretches the statement).
    const description = optionalText(body.description, DESCRIPTION_MAX_LENGTH, { truncate: true });
    if ("error" in description) return apiError("Description must be text", 400);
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
    const invoiceNo = optionalText(body.invoice_no, 100);
    if ("error" in invoiceNo) {
      return apiError(
        invoiceNo.error === "too_long"
          ? "Invoice number must be 100 characters or less"
          : "Invoice number must be text",
        400,
      );
    }

    const insertPayload = {
      client_id: clientId,
      entry_type: entryType,
      direction,
      amount: Number(body.amount),
      entry_date: entryDate,
      invoice_no: invoiceNo.value,
      period_month: periodMonth,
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
        action: "CREATE_CLIENT_LEDGER_ENTRY",
        userId: authUser.id,
        userEmail: authUser.email,
        userDisplayName: authUser.displayName,
        tableName: "client_ledger_entries",
        recordId: entry.id,
        details: {
          client_id: clientId,
          entry_type: entryType,
          direction,
          amount: insertPayload.amount,
          entry_date: entryDate,
        },
      });
    });

    return apiSuccess(
      { entry },
      entryType === "PAYMENT" ? "Payment recorded" : "Bill added",
      201,
    );
  } catch (err: unknown) {
    return handleApiError(err);
  }
}
