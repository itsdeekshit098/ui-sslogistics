import type { TripClash } from "@/components/tripBookingsPage/tripBookingsPage.types";

export interface BookingClashProps {
  /** The trips in the way, from the server's 409. The dialog is open while there are any. */
  clashes: TripClash[];
  startDate: string;
  endDate: string | null;
  /** The booking is being saved anyway. */
  saving: boolean;
  /** Back to the form, nothing changed. */
  onClose: () => void;
  onChooseAnother: () => void;
  onBookAnyway: () => void;
}
