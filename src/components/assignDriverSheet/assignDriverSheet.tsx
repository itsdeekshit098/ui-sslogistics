"use client";

import { useRef, useState } from "react";
import { callApi } from "@/lib/callApi";
import { listEmptyMessage, useStoredList } from "@/hooks/useStoredList";
import { useLoadData } from "@/hooks/useLoadData";
import { useSavedToast } from "@/hooks/useSavedToast";
import { driversList } from "@/store/lists";
import { BookingClash, bookAnywayBody, clashesOf } from "@/components/bookingClash";
import type { BusyDriver, TripClash } from "@/components/tripBookingsPage/tripBookingsPage.types";
import { Alert } from "@ui/components/alert";
import { BottomSheet } from "@ui/components/bottomSheet";
import { Button } from "@ui/components/button";
import { Input } from "@ui/components/input";
import { ListRow, ListRowSkeleton } from "@ui/mobile/listRow";
import { SectionCard } from "@ui/mobile/sectionCard";
import { Body } from "./assignDriverSheet.styled";
import type { AssignDriverSheetProps, AssignTrip } from "./assignDriverSheet.types";
import { driverChoices, tripDaysLabel, type DriverChoice } from "./assignDriverSheet.utils";

/** With more drivers than this, a search box saves scrolling. */
const SEARCH_FROM = 9;

/**
 * Chooses the driver for one booking and changes nothing else on it. The
 * server says who is already on a trip those days; they are listed last, with
 * the trip, and can still be chosen: saving then asks first, as a booking does.
 */
export function AssignDriverSheet({ trip, ...rest }: AssignDriverSheetProps) {
  // Keyed, so another trip starts with nobody picked.
  return trip ? <AssignDriver key={trip.id} trip={trip} {...rest} /> : null;
}

function AssignDriver({ trip, today, onClose, onSaved }: AssignDriverSheetProps & { trip: AssignTrip }) {
  const saved = useSavedToast();
  const drivers = useStoredList(driversList);
  const days = new URLSearchParams({ start_date: trip.start_date, except_id: String(trip.id) });
  if (trip.end_date) days.set("end_date", trip.end_date);
  const busy = useLoadData<{ busy: BusyDriver[] }>(`/api/trip-bookings/busy-drivers?${days}`, { fallbackError: "Couldn’t check who is free" });

  const [picked, setPicked] = useState<number | null>(null);
  const [search, setSearch] = useState("");
  const [saving, setSaving] = useState(false);
  // Set at once: a second tap can land before the button is drawn as busy.
  const sending = useRef(false);
  const [error, setError] = useState<string | null>(null);
  // Trips the picked driver already has those days, from the server.
  const [clashes, setClashes] = useState<TripClash[]>([]);

  const active = drivers.list.filter((d) => d.is_active);
  const { free, taken } = driverChoices(drivers.list, busy.data?.busy ?? [], search, today);
  const waiting = drivers.loading || (busy.loading && !busy.data);

  const save = async (bookAnyway = false) => {
    if (picked === null || sending.current) return;
    sending.current = true;
    setSaving(true);
    setError(null);
    const result = await callApi("/api/trip-bookings", {
      method: "PUT",
      body: { id: trip.id, driver_id: picked, ...(bookAnyway ? bookAnywayBody(clashes) : {}) },
      fallbackError: "Couldn’t save the driver",
    });
    if (!result.ok) {
      const inTheWay = clashesOf(result);
      setClashes(inTheWay);
      if (inTheWay.length === 0) setError(result.error);
      sending.current = false;
      setSaving(false);
      return;
    }
    saved("Driver assigned");
    await onSaved();
    onClose();
  };

  /** Back to the list with nobody picked, checked afresh: the driver may have been booked since it opened. */
  const chooseAnother = () => {
    setClashes([]);
    setPicked(null);
    busy.reload();
  };

  const rows = (choices: DriverChoice[]) =>
    choices.map(({ driver, line, busy: taken }) => (
      <ListRow
        key={driver.id}
        initials={driver.name}
        tone={taken ? "warning" : "success"}
        title={driver.name}
        lines={[taken ? { content: line, tone: "warning" } : line]}
        selected={picked === driver.id}
        disabled={saving}
        onClick={() => setPicked(driver.id)}
        testId={`assign-driver-${driver.id}`}
      />
    ));

  return (
    <>
      <BottomSheet
        open
        onClose={() => !saving && onClose()}
        title="Choose a driver"
        description={`${tripDaysLabel(trip, today)} · ${trip.from_location} → ${trip.to_location}`}
        footer={
          <Button size="lg" fullWidth disabled={picked === null} loading={saving} onClick={() => void save()} data-testid="assign-driver-save">
            Assign driver
          </Button>
        }
      >
        <Body data-testid="assign-driver-sheet">
          {error && (
            <Alert tone="danger" scrollIntoView>
              {error}
            </Alert>
          )}
          {busy.error && (
            <Alert
              tone="warning"
              action={
                <Button size="sm" variant="tonal" onClick={busy.reload}>
                  Try again
                </Button>
              }
            >
              Couldn’t check who is on another trip. Check before you pick.
            </Alert>
          )}
          {active.length >= SEARCH_FROM && (
            <Input type="search" aria-label="Search drivers" placeholder="Search drivers" value={search} disabled={saving} onChange={(e) => setSearch(e.target.value)} />
          )}
          {waiting ? (
            <SectionCard variant="list" aria-busy="true">
              <ListRowSkeleton />
              <ListRowSkeleton />
              <ListRowSkeleton />
            </SectionCard>
          ) : free.length + taken.length === 0 ? (
            <SectionCard variant="list">
              <ListRow title={search.trim() ? "No driver matches" : listEmptyMessage(drivers.error, "No active drivers")} lines={[search.trim() ? "Try another name or number" : "Add one from Drivers first"]} />
            </SectionCard>
          ) : (
            <Body role="radiogroup" aria-label="Driver">
              {free.length > 0 && (
                <SectionCard title={busy.error ? "Drivers" : "Free then"} variant="list">
                  {rows(free)}
                </SectionCard>
              )}
              {taken.length > 0 && (
                <SectionCard title="On another trip" variant="list">
                  {rows(taken)}
                </SectionCard>
              )}
            </Body>
          )}
        </Body>
      </BottomSheet>
      <BookingClash
        clashes={clashes}
        startDate={trip.start_date}
        endDate={trip.end_date}
        saving={saving}
        onClose={() => setClashes([])}
        onChooseAnother={chooseAnother}
        onBookAnyway={() => void save(true)}
      />
    </>
  );
}
