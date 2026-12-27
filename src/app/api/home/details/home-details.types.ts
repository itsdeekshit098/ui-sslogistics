/** One date of the "To pay in the next 30 days" list. */
export interface UpcomingPayment {
  kind: "emi" | "interest";
  /** YYYY-MM-DD. */
  date: string;
  /** The lender, or the person a private loan is from. */
  name: string;
  amount: number;
  /** Interest is worked out daily, so an amount ahead of its date is an estimate. */
  about: boolean;
}

/**
 * `GET /api/home/details`: what stands behind the counts of
 * `GET /api/home/summary`, for the desktop Home (names, dates, oldest first).
 * Worked out on the server on every read. For the office only; `money` and
 * `to_close.to_collect` are null for staff, who never see money.
 */
export interface HomeDetails {
  /** Today in India, YYYY-MM-DD. */
  today: string;
  /** Vehicles with a paper past its end date, most papers first. */
  papers_ended: { vehicle_number: string; count: number }[];
  to_close: {
    /** Customers of the trips waiting to be closed, oldest first, each once. */
    customers: string[];
    /** What those trips still owe of their quotes, after the advance. */
    to_collect: number | null;
  };
  vehicles: { maintenance: number; idle: number };
  repairs: {
    open: number;
    /** The one open the longest. */
    oldest: { vehicle_number: string | null; issue: string | null; days_open: number } | null;
  };
  money: {
    oldest_overdue_emi: { lender: string; days_late: number } | null;
    /** Interest on borrowed private loans where a full month or more is unpaid. */
    interest_due: { amount: number; count: number; name: string; funding_id: number } | null;
    next_payments: UpcomingPayment[];
    monthly_emi: number;
    /** This month's pay for every driver, as the Salaries page adds it up. */
    salaries_this_month: number;
  } | null;
}
