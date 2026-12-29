import type { VehicleType } from "@/components/vehiclesPage/vehiclesPage.types";

export type TripBookingStatus = "confirmed" | "completed" | "cancelled";

export const TRIP_BOOKING_STATUS_LABELS: Record<TripBookingStatus, string> = {
  confirmed: "Confirmed",
  completed: "Completed",
  cancelled: "Cancelled",
};

export interface TripBooking {
  id: number;
  customer_name: string;
  customer_phone: string | null;
  from_location: string;
  to_location: string;
  start_date: string;
  end_date: string | null;
  vehicle_type: VehicleType;
  seating_capacity: number | null;
  vehicle_id: number | null;
  driver_id: number | null;
  status: TripBookingStatus;
  quoted_amount: number | null;
  advance_amount: number;
  trip_type: "company_oncall" | "external_user" | null;
  cost_items: { label: string; amount: number }[] | null;
  total_cost: number | null;
  amount_received: number | null;
  completed_at: string | null;
  notes: string | null;
  external_trip_id: number | null;
  created_by: string | null;
  updated_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface TripBookingWithDetails extends TripBooking {
  vehicles?: {
    vehicle_number: string;
    company: string;
    model: string;
  } | null;
  drivers?: {
    id: number;
    name: string;
    phone: string | null;
  } | null;
}

/** Who a trip in the way keeps busy: the vehicle, the driver, or both. */
export type BusyWith = "vehicle" | "driver" | "both";

/** One trip the person was shown before they chose "Book anyway". */
export interface SeenClash {
  id: number;
  busy: BusyWith;
}

/** Another trip on the same days with the same vehicle or driver (409 `VEHICLE_ALREADY_BOOKED` or `DRIVER_ALREADY_BOOKED`). */
export interface TripClash extends SeenClash {
  status: TripBookingStatus;
  customer_name: string | null;
  from_location: string | null;
  to_location: string | null;
  start_date: string;
  end_date: string | null;
  vehicles: { vehicle_number: string } | null;
  drivers: { name: string } | null;
}

/** A driver already on a trip on the days asked about (`GET /api/trip-bookings/busy-drivers`), with the first such trip. */
export interface BusyDriver {
  driver_id: number;
  trip: Pick<TripClash, "id" | "from_location" | "to_location" | "start_date" | "end_date">;
}

/** A vehicle already on a trip on the days asked about (`GET /api/trip-bookings/busy-vehicles`), with the first such trip. */
export interface BusyVehicle {
  vehicle_id: number;
  trip: BusyDriver["trip"];
}

export interface CreateTripBookingPayload {
  /** Book although the vehicle or driver has another trip on these days; the person has seen it. */
  allow_double_booking?: boolean;
  /** The trips the person was shown. Anything else in the way is asked about again. */
  seen_clashes?: SeenClash[];
  customer_name: string;
  customer_phone?: string;
  from_location: string;
  to_location: string;
  start_date: string;
  end_date?: string;
  vehicle_type: VehicleType;
  seating_capacity?: number;
  vehicle_id?: number;
  driver_id?: number;
  quoted_amount?: number;
  advance_amount?: number;
  notes?: string;
}

export interface UpdateTripBookingPayload {
  id: number;
  /** As on create; asked for only when the vehicle, the driver or the days change. */
  allow_double_booking?: boolean;
  seen_clashes?: SeenClash[];
  customer_name?: string;
  customer_phone?: string;
  from_location?: string;
  to_location?: string;
  start_date?: string;
  end_date?: string | null;
  vehicle_type?: VehicleType;
  seating_capacity?: number | null;
  vehicle_id?: number | null;
  driver_id?: number | null;
  quoted_amount?: number | null;
  advance_amount?: number;
  notes?: string;
  status?: "cancelled";
}

// ─── Form State ───

export const NOTES_MAX_LENGTH = 500;

export interface TripBookingFormData {
  customerName: string;
  customerPhone: string;
  fromLocation: string;
  toLocation: string;
  startDate: string;
  endDate: string;
  vehicleType: VehicleType | null;
  seatingCapacity: string;
  vehicleId: string;
  driverId: string;
  quotedAmount: string;
  advanceAmount: string;
  notes: string;
}

export const getDefaultTripBookingFormData = (): TripBookingFormData => ({
  customerName: "",
  customerPhone: "",
  fromLocation: "",
  toLocation: "",
  startDate: "",
  endDate: "",
  vehicleType: null,
  seatingCapacity: "",
  vehicleId: "",
  driverId: "",
  quotedAmount: "",
  advanceAmount: "",
  notes: "",
});

// ─── Filter & API Response ───

export interface TripBookingFilters {
  status: TripBookingStatus | "all";
  /** Exact-date match — takes precedence over fromDate/toDate when set. */
  onDate: string;
  fromDate: string;
  toDate: string;
  search: string;
  upcoming: boolean;
  /** Desktop: trips with any day between these two. */
  daysFrom?: string;
  daysTo?: string;
  page: number;
  pageSize: number;
}

export const getDefaultTripBookingFilters = (): TripBookingFilters => ({
  status: "confirmed",
  onDate: "",
  fromDate: "",
  toDate: "",
  search: "",
  upcoming: false,
  page: 1,
  pageSize: 10,
});

export interface TripBookingSummary {
  upcomingCount: number;
  overdueCount: number;
  completedCount: number;
  cancelledCount: number;
  totalCost: number;
  totalReceived: number;
  totalProfit: number;
}

/** What the completed trips in a list add up to, all pages. */
export interface TripListTotals {
  received: number;
  cost: number;
  profit: number;
}

export interface TripBookingListResponse {
  data: TripBookingWithDetails[];
  total: number;
  summary?: TripBookingSummary;
  list_totals?: TripListTotals;
}
