import { supabaseAdmin } from "@/lib/supabase";
import { requireUserAuth } from "@/lib/auth";
import { apiSuccess, handleApiError, serverError } from "@/lib/apiResponse";
import { logger } from "@/lib/logger";
import { MAX_VEHICLES, VEHICLE_SUMMARY_COLUMNS } from "../vehicles.utils";

/**
 * Every vehicle, with only the columns a picker needs. This is the one call
 * behind every vehicle dropdown on the web, so it is not paginated and takes
 * no filters. It returns at most MAX_VEHICLES rows, sorted by vehicle number.
 */
export async function GET() {
  try {
    await requireUserAuth();

    const { data, error } = await supabaseAdmin
      .from("vehicles")
      .select(VEHICLE_SUMMARY_COLUMNS)
      .order("vehicle_number", { ascending: true })
      .limit(MAX_VEHICLES + 1); // one extra row, only to detect that some are left out

    if (error) return serverError(error);

    const rows = data ?? [];
    if (rows.length > MAX_VEHICLES) {
      // The fleet is over the cap, so some dropdowns are now missing vehicles.
      logger.warn("GET /api/vehicles/all left vehicles out", { limit: MAX_VEHICLES });
    }

    return apiSuccess(rows.slice(0, MAX_VEHICLES));
  } catch (err: unknown) {
    return handleApiError(err);
  }
}
