import { after } from "next/server";
import { parseId } from "@/app/api/loans/loans.utils";
import { logActivity } from "@/lib/activityLog";
import { apiError, apiSuccess, handleApiError, readJsonObject, serverError } from "@/lib/apiResponse";
import { requireStrictAdminAuth } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase";

/**
 * POST { repair_id? } — takes a vehicle out of Maintenance, sent when someone
 * marking a repair fixed says it is back on the road (decision 0045). Only
 * Maintenance changes: a vehicle made Idle or Active meanwhile is left as it is.
 * A repair_id must be a fixed repair of this same vehicle.
 */
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireStrictAdminAuth();
    const vehicleId = parseId((await params).id);
    if (vehicleId === null) return apiError("Invalid vehicle id", 400);
    const body = await readJsonObject(req);
    if (!body) return apiError("Invalid request body", 400);
    const repairId = body.repair_id === undefined || body.repair_id === null ? null : parseId(body.repair_id);
    if (body.repair_id != null && repairId === null) return apiError("Invalid repair_id", 400);

    const { data: vehicle, error } = await supabaseAdmin.from("vehicles").select("id, vehicle_number, status").eq("id", vehicleId).maybeSingle();
    if (error) return serverError(error);
    if (!vehicle) return apiError("Vehicle not found", 404);

    if (repairId !== null) {
      const { data: repair, error: repairError } = await supabaseAdmin.from("repair_records").select("vehicle_id, status").eq("id", repairId).maybeSingle();
      if (repairError) return serverError(repairError);
      if (!repair || repair.vehicle_id !== vehicleId) return apiError("This repair is not on this vehicle", 404);
      if (repair.status !== "Closed") return apiError("Mark the repair fixed first", 409);
    }

    // The status is checked again by the update itself, so two people saving at once cannot undo each other.
    const { data: changed, error: updateError } = await supabaseAdmin
      .from("vehicles")
      .update({ status: "Active", updated_by: user.id })
      .eq("id", vehicleId)
      .eq("status", "Maintenance")
      .select("id");
    if (updateError) return serverError(updateError);
    if (!changed?.length) return apiSuccess({ status: vehicle.status, changed: false }, "The vehicle was not in maintenance");

    after(async () => {
      await logActivity({
        action: "VEHICLE_BACK_ON_ROAD",
        userId: user.id,
        userEmail: user.email,
        userDisplayName: user.displayName,
        tableName: "vehicles",
        recordId: vehicleId,
        details: { vehicle_number: vehicle.vehicle_number, from: "Maintenance", to: "Active", repair_id: repairId },
      });
    });
    return apiSuccess({ status: "Active", changed: true }, "The vehicle is back on the road");
  } catch (err: unknown) {
    return handleApiError(err);
  }
}
