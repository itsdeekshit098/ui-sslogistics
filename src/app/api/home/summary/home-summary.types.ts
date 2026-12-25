/** One booking in Home's "Coming up". */
export interface HomeUpcomingTrip {
  id: number;
  customer_name: string;
  from_location: string;
  to_location: string;
  start_date: string;
  end_date: string | null;
  vehicle_number: string | null;
  driver_name: string | null;
}

/**
 * `GET /api/home/summary`: every figure on the phone Home, worked out on the
 * server. A figure a role may not see is `null` (not 0), so a client can tell
 * "none" from "not yours": trips and vehicles are hidden from drivers,
 * attendance to mark is for admins (only they can mark), and `money` is for
 * admins only.
 */
export interface HomeSummary {
  /** Today in India, YYYY-MM-DD. */
  today: string;
  today_stats: {
    trips_on_road: number | null;
    drivers_marked: number | null;
    drivers_to_mark: number | null;
    vehicles_active: number | null;
    vehicles_total: number | null;
    /** Vehicles with a dated paper (FC, insurance, permit, pollution, road tax) that has ended or ends in the next 30 days (each vehicle once). */
    vehicles_papers_due: number | null;
    diesel_litres_month: number;
  };
  needs_you: {
    /** Confirmed trips that started before today and are not closed. */
    trips_to_close: number | null;
    /** Active monthly drivers with no mark today. */
    drivers_unmarked: number | null;
    /** Confirmed upcoming bookings with no driver. */
    bookings_without_driver: number | null;
    /** Dated papers ending in the next 30 days. */
    documents_expiring: number | null;
    documents_expired: number | null;
    /** Overdue EMIs across active loans. */
    emis_overdue: number | null;
  };
  money: {
    clients_owe: number;
    clients_with_dues: number;
    loans_outstanding: number;
    emis_overdue_amount: number;
    emis_due_this_month: number;
  } | null;
  /** The next three confirmed bookings from today; null for drivers. */
  coming_up: HomeUpcomingTrip[] | null;
  /** The soonest of `bookings_without_driver`, for Home's Assign button; null when there is none. */
  next_without_driver?: HomeUpcomingTrip | null;
}
