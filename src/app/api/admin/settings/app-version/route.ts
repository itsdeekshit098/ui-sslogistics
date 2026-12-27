import { requireSuperAdminAuth } from "@/lib/auth";
import { apiSuccess, apiError, handleApiError, readJsonObject } from "@/lib/apiResponse";
import { getAppVersionConfigUncached, setMinAndroidVersionCode } from "@/lib/systemSettings";
import { logActivity } from "@/lib/activityLog";

const MAX_MESSAGE = 500;
/** The highest version code the Play Store takes. */
const MAX_VERSION_CODE = 2_100_000_000;

export async function GET() {
  try {
    await requireSuperAdminAuth();
    const config = await getAppVersionConfigUncached();
    return apiSuccess(config);
  } catch (err: unknown) {
    return handleApiError(err);
  }
}

export async function PUT(req: Request) {
  try {
    const authUser = await requireSuperAdminAuth();

    const body = (await readJsonObject(req)) as Awaited<ReturnType<Request["json"]>>;
    if (!body) return apiError("Invalid request body", 400);
    const { minAndroidVersionCode, message } = body;

    if (
      minAndroidVersionCode !== null &&
      (typeof minAndroidVersionCode !== "number" || !Number.isInteger(minAndroidVersionCode) ||
        minAndroidVersionCode < 0 ||
        minAndroidVersionCode > MAX_VERSION_CODE)
    ) {
      return apiError("minAndroidVersionCode must be a whole number of 0 or more, or null", 400);
    }
    if (message !== undefined && message !== null && typeof message !== "string") {
      return apiError("message must be a string or null", 400);
    }
    if (message && message.length > MAX_MESSAGE) {
      return apiError(`The message must be ${MAX_MESSAGE} characters or less`, 400);
    }

    await setMinAndroidVersionCode(minAndroidVersionCode, message || null, authUser.id);

    await logActivity({
      action: "SET_MIN_APP_VERSION",
      userId: authUser.id,
      userEmail: authUser.email,
      userDisplayName: authUser.displayName,
      tableName: "system_settings",
      recordId: null,
      details: { minAndroidVersionCode, message: message || null },
    });

    return apiSuccess(
      { minAndroidVersionCode, forceUpdateMessage: message || null },
      minAndroidVersionCode
        ? "Minimum app version updated"
        : "Force-update requirement cleared",
    );
  } catch (err: unknown) {
    return handleApiError(err);
  }
}
