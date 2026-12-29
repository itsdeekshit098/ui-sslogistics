import { supabaseAdmin } from "@/lib/supabase";
import { requireUserAuth } from "@/lib/auth";
import { apiError, apiSuccess, handleApiError, readJsonObject, serverError } from "@/lib/apiResponse";
import { REMINDER_TYPES } from "../notifications.types";

// ─── PUT — Mark all of the caller's unread notifications read ───
// With `{ "only": "reminders" }`, just the EMI, paper and trip reminders. The
// Flutter app sends no body and marks everything.
export async function PUT(req?: Request) {
  try {
    const authUser = await requireUserAuth();

    const body = req?.body ? await readJsonObject(req) : null;
    if (body?.only !== undefined && body.only !== "reminders") return apiError("Invalid request body", 400);

    let unread = supabaseAdmin
      .from("notifications")
      .update({ read_at: new Date().toISOString() })
      .eq("user_id", authUser.id)
      .is("read_at", null);
    if (body?.only === "reminders") unread = unread.in("type", REMINDER_TYPES);
    const { error } = await unread;

    if (error) {
      return serverError(error);
    }

    return apiSuccess(null, "All notifications marked read");
  } catch (err: unknown) {
    return handleApiError(err);
  }
}
