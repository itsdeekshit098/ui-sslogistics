import { requireStrictAdminAuth } from "@/lib/auth";
import { apiSuccess, handleApiError, serverError } from "@/lib/apiResponse";
import { daysAsked, findBusyDrivers } from "../trip-clash.utils";

/**
 * GET ?start_date&end_date&except_id: the drivers already on a trip on any of
 * these days, for the "Choose a driver" list. Only those who may change a
 * booking's driver need it, so it is for admins.
 */
export async function GET(req: Request) {
  try {
    await requireStrictAdminAuth();
    const { days, refusal } = daysAsked(req);
    if (refusal) return refusal;

    const { busy, error } = await findBusyDrivers(days);
    if (error) return serverError(error);
    return apiSuccess({ busy });
  } catch (err) {
    return handleApiError(err);
  }
}
