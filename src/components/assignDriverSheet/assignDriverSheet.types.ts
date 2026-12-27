/** The booking a driver is being chosen for. */
export interface AssignTrip {
  id: number;
  from_location: string;
  to_location: string;
  start_date: string;
  end_date: string | null;
}

export interface AssignDriverSheetProps {
  /** Null keeps the sheet closed. */
  trip: AssignTrip | null;
  /** Today in India, from the server or `todayInIndia()`. */
  today: string;
  onClose: () => void;
  /** Called once the driver is saved, before the sheet closes. */
  onSaved: () => void | Promise<void>;
}
