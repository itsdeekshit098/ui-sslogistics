import type { Vehicle } from "@/components/vehiclesPage/vehiclesPage.types";
import { callApi, type ApiResult } from "@/lib/callApi";

/**
 * Client-side transport layer for `/api/vehicles`.
 *
 * This is the only place in the web client that knows the request/response
 * shape of the vehicles API routes. Centralizing it here means:
 *  - createVehicleModal / editVehicleModal never construct fetch() calls
 *    directly, so the two flows can't drift apart on headers, payload shape,
 *    or error parsing.
 *  - the same contract documented here is exactly what the mobile app talks
 *    to, since both clients hit the same Next.js API route handlers.
 */

export type VehiclePayload = Omit<Vehicle, "id">;

export interface VehicleServiceResult {
  success: boolean;
  error?: string;
}

/**
 * Turns a call's result into this file's shape. `failed` starts the message
 * when the server answered; `unreachable` is used when it couldn't be reached.
 */
function toServiceResult(result: ApiResult<unknown>, failed: string, unreachable: string): VehicleServiceResult {
  if (result.ok) return { success: true };
  if (result.status === null) return { success: false, error: unreachable };
  return { success: false, error: `${failed}: ${result.error}` };
}

export async function createVehicle(
  payload: VehiclePayload,
): Promise<VehicleServiceResult> {
  const result = await callApi("/api/vehicles", { method: "POST", body: payload, fallbackError: "Unexpected error" });
  return toServiceResult(result, "Failed to save vehicle", "Error saving vehicle: Network error");
}

export async function updateVehicle(
  id: number,
  payload: VehiclePayload,
): Promise<VehicleServiceResult> {
  const result = await callApi("/api/vehicles", {
    method: "PUT",
    body: { id, ...payload },
    fallbackError: "Unexpected error",
  });
  return toServiceResult(result, "Failed to update vehicle", "Unexpected error updating vehicle.");
}

export async function deleteVehicle(
  id: number,
): Promise<VehicleServiceResult> {
  const result = await callApi(`/api/vehicles?id=${id}`, { method: "DELETE", fallbackError: "Unexpected error" });
  return toServiceResult(result, "Failed to delete vehicle", "Unexpected error deleting vehicle.");
}
