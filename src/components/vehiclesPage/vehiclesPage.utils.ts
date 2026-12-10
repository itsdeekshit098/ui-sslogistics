import {
  Vehicle,
  VehicleType,
  VEHICLE_TYPES,
  TRUCK_TYPES,
  CONTAINER_LENGTHS,
  AXLE_TYPES,
  CONTAINER_BODY_TYPES,
  SEATING_CAPACITY_TYPES,
  OWNER_TYPES,
  DocExpiryStatus,
} from "./vehiclesPage.types";

export const getStatusBadgeVariant = (status: string) => {
  switch (status) {
    case "Active":
      return "default";
    case "Maintenance":
      return "destructive";
    case "Idle":
      return "secondary";
    default:
      return "outline";
  }
};

/** Maps FC/insurance expiry status to a Badge variant; null when there's no date to show. */
export const getDocExpiryBadgeVariant = (
  status: DocExpiryStatus | null | undefined,
): "destructive" | "warning" | "success" | null => {
  switch (status) {
    case "expired":
      return "destructive";
    case "expiring_soon":
      return "warning";
    case "active":
      return "success";
    default:
      return null;
  }
};

/** Formats a YYYY-MM-DD date as "12 Jan 2026"; returns "—" when absent/invalid. */
export const formatDocDate = (value: string | null | undefined): string => {
  if (!value) return "—";
  const date = new Date(value);
  if (isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

/** Returns the display label for a given vehicle type value. */
export const getVehicleTypeLabel = (value: string): string => {
  const found = VEHICLE_TYPES.find((t) => t.value === value);
  return found?.label ?? value;
};

/** Returns true if the vehicle type supports a seating capacity field. */
export const hasSeatingCapacity = (vehicleType: string): boolean =>
  SEATING_CAPACITY_TYPES.includes(vehicleType as VehicleType);

export const getDefaultVehicleFormData = (): Omit<Vehicle, "id"> => ({
  vehicle_number: "",
  vehicle_type: "",
  seating_capacity: null,
  company: "",
  model: "",
  status: "Active",
  last_service_date: "",
  truck_type: null,
  container_length: null,
  axle_type: null,
  container_body_type: null,
  rc_url: "",
  insurance_url: "",
  fc_url: "",
  permit_url: "",
  pollution_url: "",
  tax_url: "",
  expected_kml: null,
  tank_capacity: null,
  fuel_type: "DIESEL",
  owner_type: null,
  owner_name: null,
});

/** Returns the display label for a given owner_type value (e.g. "EXTERNAL" → "External"). */
export const getOwnerTypeLabel = (value: string | null | undefined): string => {
  if (!value) return "—";
  const found = OWNER_TYPES.find((t) => t.value === value);
  return found?.label ?? value;
};

/** Returns the display label for a given truck_type value (e.g. "MINI_TRUCK" → "Mini Truck"). */
export const getTruckTypeLabel = (value: string | null | undefined): string => {
  if (!value) return "—";
  const found = TRUCK_TYPES.find((t) => t.value === value);
  return found?.label ?? value;
};

/** Returns the display label for a given container_length value (e.g. "32_FT" → "32 ft"). */
export const getContainerLengthLabel = (value: string | null | undefined): string => {
  if (!value) return "";
  const found = CONTAINER_LENGTHS.find((t) => t.value === value);
  return found?.label ?? value;
};

/** Returns the display label for a given axle_type value (e.g. "MULTI_AXLE" → "Multi Axle (MXL)"). */
export const getAxleTypeLabel = (value: string | null | undefined): string => {
  if (!value) return "";
  const found = AXLE_TYPES.find((t) => t.value === value);
  return found?.label ?? value;
};

/** Returns the display label for a given container_body_type value (e.g. "CLOSED" → "Closed Container"). */
export const getContainerBodyTypeLabel = (
  value: string | null | undefined,
): string => {
  if (!value) return "";
  const found = CONTAINER_BODY_TYPES.find((t) => t.value === value);
  return found?.label ?? value;
};

/**
 * Returns a formatted sub-detail string for a vehicle, used in the
 * table "Details" column and mobile card sub-line.
 *
 * - CAR / BUS / TEMPO_TRAVELLER → "5-Seater" or "—"
 * - TRUCK                       → truck_type label or "—"
 * - CONTAINER                   → "32 ft - Multi Axle - Closed" or "—"
 */
export const getVehicleSubDetail = (vehicle: Vehicle): string => {
  const type = vehicle.vehicle_type as VehicleType;

  if (SEATING_CAPACITY_TYPES.includes(type)) {
    return vehicle.seating_capacity ? `${vehicle.seating_capacity}-Seater` : "—";
  }

  if (type === "TRUCK") {
    return getTruckTypeLabel(vehicle.truck_type);
  }

  if (type === "CONTAINER") {
    const parts = [
      getContainerLengthLabel(vehicle.container_length),
      getAxleTypeLabel(vehicle.axle_type),
      getContainerBodyTypeLabel(vehicle.container_body_type),
    ].filter(Boolean);
    return parts.length > 0 ? parts.join(" - ") : "—";
  }

  return "—";
};

// ── Form validation ─────────────────────────────────────────────

/**
 * Field-level validation errors for the vehicle create/edit form.
 * Single source of truth — consumed by both CreateVehicleModal and
 * EditVehicleModal via useVehicleForm so the two flows can never validate
 * differently.
 */
export type VehicleFormErrors = {
  vehicle_number?: string;
  vehicle_type?: string;
  truck_type?: string;
  container_length?: string;
  axle_type?: string;
  container_body_type?: string;
  seating_capacity?: string;
  owner_type?: string;
  owner_name?: string;
};

export type VehicleFormData = Omit<Vehicle, "id">;

/**
 * Validates a vehicle form payload against the same conditional-required
 * rules enforced server-side in `src/app/api/vehicles/route.ts`. This is the
 * client-side mirror for fast feedback — the API route remains the source of
 * truth for security (per AGENTS.md: "Never trust frontend validation alone").
 */
export function validateVehicleForm(
  formData: VehicleFormData,
): VehicleFormErrors {
  const errors: VehicleFormErrors = {};

  if (!formData.vehicle_number || formData.vehicle_number.trim() === "") {
    errors.vehicle_number = "Vehicle Number is required";
  }
  if (!formData.vehicle_type || formData.vehicle_type.trim() === "") {
    errors.vehicle_type = "Vehicle Type is required";
  }
  if (!formData.owner_type) {
    errors.owner_type = "Owner Type is required";
  }
  if (!formData.owner_name || formData.owner_name.trim() === "") {
    errors.owner_name = "Owner Name is required";
  }
  if (formData.vehicle_type === "TRUCK" && !formData.truck_type) {
    errors.truck_type = "Truck Type is required";
  }
  if (formData.vehicle_type === "CONTAINER") {
    if (!formData.container_length) {
      errors.container_length = "Container Length is required";
    }
    if (!formData.axle_type) {
      errors.axle_type = "Axle Type is required";
    }
    if (!formData.container_body_type) {
      errors.container_body_type = "Body Type is required";
    }
  }
  if (hasSeatingCapacity(formData.vehicle_type)) {
    if (
      formData.seating_capacity === null ||
      formData.seating_capacity === undefined ||
      !Number.isFinite(formData.seating_capacity)
    ) {
      errors.seating_capacity = "Seating Capacity is required";
    } else if (!Number.isInteger(formData.seating_capacity) || formData.seating_capacity < 1 || formData.seating_capacity > 100) {
      errors.seating_capacity = "Seating Capacity must be between 1 and 100";
    }
  }

  return errors;
}
