import { requireStrictAdminAuth } from "@/lib/auth";
import { apiSuccess, handleApiError, serverError } from "@/lib/apiResponse";
import { daysAsked, findBusyVehicles } from "../trip-clash.utils";

/**
 * GET ?start_date&end_date&except_id: the vehicles already on a trip on any of
 * these days, for the "Choose a vehicle" list. Only those who may change a
 * booking's vehicle need it, so it is for admins.
 */
export async function GET(req: Request) {
  try {
    await requireStrictAdminAuth();
    const { days, refusal } = daysAsked(req);
    if (refusal) return refusal;

    const { busy, error } = await findBusyVehicles(days);
    if (error) return serverError(error);
    return apiSuccess({ busy });
  } catch (err) {
    return handleApiError(err);
  }
}
