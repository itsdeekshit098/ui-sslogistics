/** The booking a driver or vehicle is being chosen for. */
export interface AssignTrip {
  id: number;
  from_location: string;
  to_location: string;
  start_date: string;
  end_date: string | null;
}

/** Choosing a vehicle also needs what was booked. */
export interface AssignVehicleTrip extends AssignTrip {
  vehicle_type: string;
  seating_capacity: number | null;
}

export interface AssignSheetProps<T extends AssignTrip = AssignTrip> {
  /** Null keeps the sheet closed. */
  trip: T | null;
  /** Today in India, from the server or `todayInIndia()`. */
  today: string;
  onClose: () => void;
  /** Called once the choice is saved, before the sheet closes. */
  onSaved: () => void | Promise<void>;
}
