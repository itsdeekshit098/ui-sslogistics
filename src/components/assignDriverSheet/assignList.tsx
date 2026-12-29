"use client";

import { useRef, useState, type ReactNode } from "react";
import { callApi } from "@/lib/callApi";
import { useSavedToast } from "@/hooks/useSavedToast";
import { BookingClash, bookAnywayBody, clashesOf } from "@/components/bookingClash";
import type { TripClash } from "@/components/tripBookingsPage/tripBookingsPage.types";
import { Alert } from "@ui/components/alert";
import { BottomSheet } from "@ui/components/bottomSheet";
import { Button } from "@ui/components/button";
import { Input } from "@ui/components/input";
import { ListRow, ListRowSkeleton } from "@ui/mobile/listRow";
import { SectionCard } from "@ui/mobile/sectionCard";
import { Body } from "./assignDriverSheet.styled";
import type { AssignSheetProps, AssignTrip } from "./assignDriverSheet.types";
import { tripDaysLabel } from "./assignDriverSheet.utils";

/** With more to choose from than this, a search box saves scrolling. */
const SEARCH_FROM = 9;

export interface AssignChoice {
  id: number;
  title: string;
  /** What is known about it, or the trip it is on. */
  line: string | null;
  /** The line is a warning (on another trip, in maintenance). */
  warn: boolean;
  /** The square's picture when `title` is not a person's name. */
  icon?: ReactNode;
}

interface AssignListProps extends Omit<AssignSheetProps, "trip"> {
  trip: AssignTrip;
  /** The word for one of them: "driver" or "vehicle". It names the field saved too. */
  kind: "driver" | "vehicle";
  /** How many there are before any search. */
  total: number;
  /** Those matching the search: free on the trip's days, then already on a trip. */
  choices: (search: string) => { free: AssignChoice[]; taken: AssignChoice[] };
  waiting: boolean;
  /** What an empty list says, with no search typed. */
  empty: { title: string; line: string };
  searchHint: string;
  /** Who is busy could not be read. */
  busyFailed: boolean;
  onReloadBusy: () => void;
}

/**
 * Chooses the driver or the vehicle for one booking and changes nothing else
 * on it. Those already on a trip those days are listed last, with the trip,
 * and can still be chosen: saving then asks first, as a booking does.
 */
export function AssignList({ trip, today, onClose, onSaved, kind, total, choices, waiting, empty, searchHint, busyFailed, onReloadBusy }: AssignListProps) {
  const saved = useSavedToast();
  const Kind = kind === "driver" ? "Driver" : "Vehicle";
  const [picked, setPicked] = useState<number | null>(null);
  const [search, setSearch] = useState("");
  const [saving, setSaving] = useState(false);
  // Set at once: a second tap can land before the button is drawn as busy.
  const sending = useRef(false);
  const [error, setError] = useState<string | null>(null);
  // Trips the picked one already has those days, from the server.
  const [clashes, setClashes] = useState<TripClash[]>([]);
  const { free, taken } = choices(search);

  const save = async (bookAnyway = false) => {
    if (picked === null || sending.current) return;
    sending.current = true;
    setSaving(true);
    setError(null);
    const result = await callApi("/api/trip-bookings", {
      method: "PUT",
      body: { id: trip.id, [`${kind}_id`]: picked, ...(bookAnyway ? bookAnywayBody(clashes) : {}) },
      fallbackError: `Couldn’t save the ${kind}`,
    });
    if (!result.ok) {
      const inTheWay = clashesOf(result);
      setClashes(inTheWay);
      if (inTheWay.length === 0) setError(result.error);
      sending.current = false;
      setSaving(false);
      return;
    }
    saved(`${Kind} assigned`);
    await onSaved();
    onClose();
  };

  /** Back to the list with nothing picked, checked afresh: it may have been booked since the list opened. */
  const chooseAnother = () => {
    setClashes([]);
    setPicked(null);
    onReloadBusy();
  };

  const rows = (list: AssignChoice[], busy: boolean) =>
    list.map(({ id, title, line, warn, icon }) => (
      <ListRow
        key={id}
        icon={icon}
        initials={icon ? undefined : title}
        tone={busy || warn ? "warning" : "success"}
        title={title}
        lines={[warn ? { content: line, tone: "warning" } : line]}
        selected={picked === id}
        disabled={saving}
        onClick={() => setPicked(id)}
        testId={`assign-${kind}-${id}`}
      />
    ));

  return (
    <>
      <BottomSheet
        open
        onClose={() => !saving && onClose()}
        title={`Choose a ${kind}`}
        description={`${tripDaysLabel(trip, today)} · ${trip.from_location} → ${trip.to_location}`}
        footer={
          <Button size="lg" fullWidth disabled={picked === null} loading={saving} onClick={() => void save()} data-testid={`assign-${kind}-save`}>
            Assign {kind}
          </Button>
        }
      >
        <Body data-testid={`assign-${kind}-sheet`}>
          {error && (
            <Alert tone="danger" scrollIntoView>
              {error}
            </Alert>
          )}
          {busyFailed && (
            <Alert
              tone="warning"
              action={
                <Button size="sm" variant="tonal" onClick={onReloadBusy}>
                  Try again
                </Button>
              }
            >
              Couldn’t check {kind === "driver" ? "who" : "which"} is on another trip. Check before you pick.
            </Alert>
          )}
          {total >= SEARCH_FROM && (
            <Input type="search" aria-label={`Search ${kind}s`} placeholder={`Search ${kind}s`} value={search} disabled={saving} onChange={(e) => setSearch(e.target.value)} />
          )}
          {waiting ? (
            <SectionCard variant="list" aria-busy="true">
              <ListRowSkeleton />
              <ListRowSkeleton />
              <ListRowSkeleton />
            </SectionCard>
          ) : free.length + taken.length === 0 ? (
            <SectionCard variant="list">
              <ListRow title={search.trim() ? `No ${kind} matches` : empty.title} lines={[search.trim() ? searchHint : empty.line]} />
            </SectionCard>
          ) : (
            <Body role="radiogroup" aria-label={Kind}>
              {free.length > 0 && (
                <SectionCard title={busyFailed ? `${Kind}s` : "Free then"} variant="list">
                  {rows(free, false)}
                </SectionCard>
              )}
              {taken.length > 0 && (
                <SectionCard title="On another trip" variant="list">
                  {rows(taken, true)}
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
