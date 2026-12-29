"use client";

import { listEmptyMessage, useStoredList } from "@/hooks/useStoredList";
import { useLoadData } from "@/hooks/useLoadData";
import { driversList } from "@/store/lists";
import type { BusyDriver } from "@/components/tripBookingsPage/tripBookingsPage.types";
import { AssignList } from "./assignList";
import type { AssignSheetProps, AssignTrip } from "./assignDriverSheet.types";
import { busyDaysQuery, driverChoices } from "./assignDriverSheet.utils";

/** Chooses the driver for one booking; the server says who is already on a trip those days. */
export function AssignDriverSheet({ trip, ...rest }: AssignSheetProps) {
  // Keyed, so another trip starts with nobody picked.
  return trip ? <AssignDriver key={trip.id} trip={trip} {...rest} /> : null;
}

function AssignDriver(props: AssignSheetProps & { trip: AssignTrip }) {
  const drivers = useStoredList(driversList);
  const busy = useLoadData<{ busy: BusyDriver[] }>(`/api/trip-bookings/busy-drivers?${busyDaysQuery(props.trip)}`, { fallbackError: "Couldn’t check who is free" });
  return (
    <AssignList
      {...props}
      kind="driver"
      total={drivers.list.filter((d) => d.is_active).length}
      choices={(search) => driverChoices(drivers.list, busy.data?.busy ?? [], search, props.today)}
      waiting={drivers.loading || (busy.loading && !busy.data)}
      empty={{ title: listEmptyMessage(drivers.error, "No active drivers"), line: "Add one from Drivers first" }}
      searchHint="Try another name or number"
      busyFailed={Boolean(busy.error)}
      onReloadBusy={busy.reload}
    />
  );
}
