/* eslint-disable @typescript-eslint/no-require-imports */
// The trips part of the 8:30 job (scripts/morning-alerts.js): confirmed
// bookings that start in 3 days, tomorrow or today. It sends nothing itself.
const { trip } = require("./lib/alertWords");
const { addDays, daysBetween } = require("./lib/days");

// Days before the start date at which the office is told. 0 is the day itself.
const THRESHOLDS = [3, 1, 0];

/** `today` is India's date. A failed read throws: the job then says so, and the other checks go on. */
async function checkTrips(supabase, today) {
  const { data, error } = await supabase
    .from("trip_bookings")
    .select("id, customer_name, from_location, to_location, start_date, vehicle_type, vehicles (vehicle_number)")
    .eq("status", "confirmed")
    .in("start_date", THRESHOLDS.map((days) => addDays(today, days)));
  if (error) throw new Error(`Failed to load trip bookings: ${error.message}`);
  return (data || []).map((booking) => trip({ booking, left: daysBetween(today, booking.start_date) }));
}

module.exports = { checkTrips };
