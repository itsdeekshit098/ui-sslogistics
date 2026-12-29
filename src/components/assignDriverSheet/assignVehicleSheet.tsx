"use client";

import { useLoadData } from "@/hooks/useLoadData";
import { useVehicleEmptyMessage, useVehicles } from "@/hooks/useVehicles";
import { getVehicleTypeLabel } from "@/components/vehiclesPage/vehiclesPage.utils";
import type { BusyVehicle } from "@/components/tripBookingsPage/tripBookingsPage.types";
import { BusIcon } from "@ui/icons";
import { AssignList } from "./assignList";
import type { AssignSheetProps, AssignVehicleTrip } from "./assignDriverSheet.types";
import { busyDaysQuery, vehicleChoices } from "./assignDriverSheet.utils";

/** Chooses the vehicle for one booking, of the type that was booked, as the booking form does. */
export function AssignVehicleSheet({ trip, ...rest }: AssignSheetProps<AssignVehicleTrip>) {
  return trip ? <AssignVehicle key={trip.id} trip={trip} {...rest} /> : null;
}

function AssignVehicle(props: AssignSheetProps<AssignVehicleTrip> & { trip: AssignVehicleTrip }) {
  const { trip, today } = props;
  const { vehicles, loading } = useVehicles();
  const type = getVehicleTypeLabel(trip.vehicle_type);
  const none = useVehicleEmptyMessage(`No vehicle of type ${type}`);
  const busy = useLoadData<{ busy: BusyVehicle[] }>(`/api/trip-bookings/busy-vehicles?${busyDaysQuery(trip)}`, { fallbackError: "Couldn’t check which is free" });
  const ofType = vehicles.filter((v) => v.vehicle_type === trip.vehicle_type);
  const withIcon = <T,>(choice: T) => ({ ...choice, icon: <BusIcon size={20} /> });
  return (
    <AssignList
      {...props}
      kind="vehicle"
      total={ofType.length}
      choices={(search) => {
        const { free, taken } = vehicleChoices(ofType, trip.seating_capacity, busy.data?.busy ?? [], search, today);
        return { free: free.map(withIcon), taken: taken.map(withIcon) };
      }}
      waiting={loading || (busy.loading && !busy.data)}
      empty={{ title: none, line: "Change the type with Edit booking, or add one from Vehicles" }}
      searchHint="Try another number, make or model"
      busyFailed={Boolean(busy.error)}
      onReloadBusy={busy.reload}
    />
  );
}
