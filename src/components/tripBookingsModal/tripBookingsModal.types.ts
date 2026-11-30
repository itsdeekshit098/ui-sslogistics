import type { TripBookingWithDetails } from "@/components/tripBookingsPage/tripBookingsPage.types";
import type { VehicleSummary } from "@/store/vehiclesSlice";

export type TripBookingsModalProps =
  | {
      mode: "create";
      isOpen: boolean;
      onClose: () => void;
      onSuccess: () => Promise<void>;
      vehicles: VehicleSummary[];
      record?: undefined;
    }
  | {
      mode: "edit";
      record: TripBookingWithDetails;
      isOpen: boolean;
      onClose: () => void;
      onSuccess: () => Promise<void>;
      vehicles: VehicleSummary[];
    };
