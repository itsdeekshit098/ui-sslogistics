import { formatCurrency } from "@/lib/format";
import { FigureLines } from "@ui/patterns/recordParts";
import { plateText } from "@ui/utils/spacedPlate";
import type { TripBookingFormData } from "@/components/tripBookingsPage/tripBookingsPage.types";
import { shortDay, tripDays } from "@/components/tripBookingsPage/tripBookingsPhone.utils";
import { Aside, AsideNote, AsideRule, AsideTitle } from "./tripBookingModal.styled";

/** Beside the booking form on a desktop: the trip so far, and what is left to collect. */
export function BookingAside({ form, vehicle, driver }: { form: TripBookingFormData; vehicle?: string; driver?: string }) {
  const from = form.fromLocation.trim();
  const to = form.toLocation.trim();
  const price = form.quotedAmount === "" ? null : Number(form.quotedAmount);
  const advance = Number(form.advanceAmount || 0);
  const days = form.startDate ? tripDays(form.startDate, form.endDate || null) : 0;
  return (
    <Aside as="aside" aria-label="This trip" data-testid="booking-aside">
      <AsideTitle level={3}>{from || to ? `${from || "…"} → ${to || "…"}` : "New trip"}</AsideTitle>
      {form.startDate ? (
        <FigureLines
          lines={[
            { label: "Days", value: days === 1 ? shortDay(form.startDate) : `${days} days` },
            { label: "Vehicle", value: vehicle ? plateText(vehicle) : "Not yet" },
            { label: "Driver", value: driver ?? "Not yet" },
          ]}
        />
      ) : (
        <AsideNote>Name, places, dates and vehicle type are needed. The rest can wait.</AsideNote>
      )}
      <AsideRule />
      <FigureLines
        lines={[
          { label: "Price agreed", value: price == null ? "—" : formatCurrency(price) },
          { label: "Advance", value: formatCurrency(advance) },
          { label: "Balance to collect", value: price == null ? "—" : formatCurrency(Math.max(price - advance, 0)) },
        ]}
      />
    </Aside>
  );
}
