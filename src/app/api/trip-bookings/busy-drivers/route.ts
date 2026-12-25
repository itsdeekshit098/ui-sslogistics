import { requireStrictAdminAuth } from "@/lib/auth";
import { apiError, apiSuccess, handleApiError, serverError } from "@/lib/apiResponse";
import { isValidDateString, parseId } from "@/app/api/loans/loans.utils";
import { findBusyDrivers } from "../trip-clash.utils";

/**
 * GET ?start_date&end_date&except_id: the drivers already on a trip on any of
 * these days, for the "Choose a driver" list. Only those who may change a
 * booking's driver need it, so it is for admins.
 */
export async function GET(req: Request) {
  try {
    await requireStrictAdminAuth();
    const { searchParams } = new URL(req.url);
    const startDate = searchParams.get("start_date");
    const endDate = searchParams.get("end_date") || null;
    const except = searchParams.get("except_id");

    if (!startDate || !isValidDateString(startDate)) return apiError("start_date must be a date (YYYY-MM-DD)", 400);
    if (endDate && !isValidDateString(endDate)) return apiError("end_date must be a date (YYYY-MM-DD)", 400);
    if (endDate && endDate < startDate) return apiError("end_date cannot be before start_date", 400);
    const exceptId = except === null ? undefined : parseId(except);
    if (exceptId === null) return apiError("Invalid booking ID", 400);

    const { busy, error } = await findBusyDrivers({ startDate, endDate, exceptId });
    if (error) return serverError(error);
    return apiSuccess({ busy });
  } catch (err) {
    return handleApiError(err);
  }
}
