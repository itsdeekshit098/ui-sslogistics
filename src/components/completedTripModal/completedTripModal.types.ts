import type { ExternalTripWithDetails } from "@/components/externalTripsPage/externalTripsPage.types";
import type { TripBookingWithDetails } from "@/components/tripBookingsPage/tripBookingsPage.types";
import type { VehicleSummary } from "@/store/vehiclesSlice";

/** Values carried over from a confirmed trip booking being completed into a trip. */
export interface ExternalTripPrefill {
  customerName?: string;
  customerPhone?: string;
  fromLocation?: string;
  toLocation?: string;
  startDate?: string;
  endDate?: string;
  vehicleId?: number;
  driverId?: number;
  /** Shown read-only in the form so the owner remembers what was agreed at booking time. */
  quotedAmount?: number | null;
  advanceAmount?: number;
}

export type CompletedTripModalProps =
  | {
      mode: "create";
      isOpen: boolean;
      onClose: () => void;
      onSuccess: () => Promise<void>;
      vehicles: VehicleSummary[];
      record?: undefined;
      /** When set, the created trip completes this booking (see /api/external-trips `booking_id`). */
      bookingId?: number;
      prefill?: ExternalTripPrefill;
      /** Creates a completed unified trip without an advance booking. */
      unifiedTrip?: boolean;
      saveTo?: undefined;
    }
  | {
      mode: "edit";
      record: ExternalTripWithDetails;
      saveTo?: undefined;
      isOpen: boolean;
      onClose: () => void;
      onSuccess: () => Promise<void>;
      vehicles: VehicleSummary[];
      bookingId?: undefined;
      prefill?: undefined;
      unifiedTrip?: undefined;
    }
  | {
      mode: "edit";
      record: TripBookingWithDetails;
      /** The record is a completed booking: every field can change and it is saved to /api/trip-bookings. */
      saveTo: "booking";
      isOpen: boolean;
      onClose: () => void;
      onSuccess: () => Promise<void>;
      vehicles: VehicleSummary[];
      bookingId?: undefined;
      prefill?: undefined;
      unifiedTrip?: undefined;
    };
