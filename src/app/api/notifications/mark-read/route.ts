import { supabaseAdmin } from "@/lib/supabase";
import { parseId } from "@/app/api/loans/loans.utils";
import { requireUserAuth } from "@/lib/auth";
import { apiSuccess, apiError, handleApiError, serverError, readJsonObject } from "@/lib/apiResponse";

// ─── PUT — Mark a single notification read (scoped to the caller) ───
export async function PUT(req: Request) {
  try {
    const authUser = await requireUserAuth();

    const body = (await readJsonObject(req)) as Awaited<ReturnType<Request["json"]>>;
    if (!body) return apiError("Invalid request body", 400);
    if (body.id === null || body.id === undefined) {
      return apiError("Missing id", 400);
    }
    const id = parseId(body.id);
    if (id === null) return apiError("Invalid notification id", 400);

    const { error } = await supabaseAdmin
      .from("notifications")
      .update({ read_at: new Date().toISOString() })
      .eq("id", id)
      .eq("user_id", authUser.id);

    if (error) {
      return serverError(error);
    }

    return apiSuccess(null, "Notification marked read");
  } catch (err: unknown) {
    return handleApiError(err);
  }
}
