import { requireStrictAdminAuth } from "@/lib/auth";
import { apiError, apiSuccess, handleApiError, serverError } from "@/lib/apiResponse";
import { supabaseAdmin } from "@/lib/supabase";
import { parseId } from "../../../loans/loans.utils";

// The loans whose EMI leaves this account and the clients who pay into it, by
// name, so a screen can say what to change before the account can be deleted.

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireStrictAdminAuth();
    const id = parseId((await params).id);
    if (id === null) return apiError("Invalid bank account ID", 400);
    const [loans, clients] = await Promise.all([
      supabaseAdmin
        .from("loans")
        .select("id, loan_type, loan_number, lenders:lender_id (name), vehicles:vehicle_id (vehicle_number)")
        .eq("debit_account_id", id)
        .order("id"),
      supabaseAdmin.from("clients").select("id, name").eq("receiving_account_id", id).order("name"),
    ]);
    if (loans.error) return serverError(loans.error);
    if (clients.error) return serverError(clients.error);
    return apiSuccess({ loans: loans.data ?? [], clients: clients.data ?? [] });
  } catch (err: unknown) {
    return handleApiError(err);
  }
}
