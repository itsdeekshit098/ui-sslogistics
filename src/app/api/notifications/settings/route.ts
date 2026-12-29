import { requireAdminAuth } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase";
import { ALERT_SETTINGS, DEFAULT_ALERT_SETTINGS, isMissingTable, type AlertSettings } from "@/lib/alertSettings";
import { apiError, apiSuccess, handleApiError, readJsonObject, serverError } from "@/lib/apiResponse";

// What the signed-in person is told about on their phone. Office roles only:
// drivers are sent no alerts. Their own row, so it is not in the activity log.

const COLUMNS = ALERT_SETTINGS.join(", ");

export async function GET() {
  try {
    const user = await requireAdminAuth();
    const { data, error } = await supabaseAdmin.from("notification_settings").select(COLUMNS).eq("user_id", user.id).maybeSingle();
    if (error && !isMissingTable(error)) return serverError(error);
    return apiSuccess<AlertSettings>({ ...DEFAULT_ALERT_SETTINGS, ...((data as unknown as AlertSettings | null) ?? {}) });
  } catch (err: unknown) {
    return handleApiError(err);
  }
}

/** Changes the settings sent; the others keep their value. */
export async function PUT(req: Request) {
  try {
    const user = await requireAdminAuth();
    const body = await readJsonObject(req);
    if (!body) return apiError("Invalid request body", 400);

    const sent = ALERT_SETTINGS.filter((key) => key in body);
    if (sent.length === 0) return apiError("Nothing to change", 400);
    if (sent.some((key) => typeof body[key] !== "boolean")) return apiError("Each setting must be on or off", 400);

    const { data, error } = await supabaseAdmin
      .from("notification_settings")
      .upsert({ user_id: user.id, ...Object.fromEntries(sent.map((key) => [key, body[key]])), updated_at: new Date().toISOString() }, { onConflict: "user_id" })
      .select(COLUMNS)
      .single();
    if (isMissingTable(error)) return apiError("Alert settings are not set up on the server yet", 503);
    if (error) return serverError(error);
    return apiSuccess(data as unknown as AlertSettings, "Saved");
  } catch (err: unknown) {
    return handleApiError(err);
  }
}
