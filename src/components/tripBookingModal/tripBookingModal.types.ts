import type { TripBookingWithDetails } from "@/components/tripBookingsPage/tripBookingsPage.types";
import type { VehicleSummary } from "@/store/vehiclesSlice";

export type TripBookingModalProps =
  | {
      mode: "create";
      isOpen: boolean;
      onClose: () => void;
      onSuccess: () => Promise<void>;
      vehicles: VehicleSummary[];
      record?: undefined;
      /** Start with this trip's customer, places and vehicle type ("Book it again"). The days, vehicle, driver and money stay empty. */
      copyOf?: TripBookingWithDetails;
    }
  | {
      mode: "edit";
      record: TripBookingWithDetails;
      copyOf?: undefined;
      isOpen: boolean;
      onClose: () => void;
      onSuccess: () => Promise<void>;
      vehicles: VehicleSummary[];
    };
