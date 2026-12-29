/* eslint-disable @typescript-eslint/no-require-imports */
/**
 * What the 8:30 job says about each EMI, paper and trip. One "thing" is one
 * saved notification per person, and either its own alert (`own`: late, ends
 * today, due tomorrow) or a line in the morning list.
 *
 *  - `quietTitle`, `quietLine`: the same without rupees, for a person who
 *    turned "Show amounts" off.
 *  - `always`: sent even with "Coming up" off.
 *  - `kind`, `buttons`: names from public/sw.js's fixed lists.
 *  - `metadata`: read by the app, by the Flutter app (with `type`) and by the
 *    job itself to tell what was already sent. Keep the field names.
 *
 * An iPhone shows only the words, so the words must say everything.
 */
const { shortDay } = require("./days");

const ADMINS = { roles: ["superadmin", "admin"] };
const OFFICE = { roles: ["superadmin", "admin", "staff"] };

const rupees = (value) => `₹${Number(value || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
const days = (n) => `${n} day${n === 1 ? "" : "s"}`;
const parts = (...words) => words.filter(Boolean).join(" · ");

/** "TS09UB4521" → "TS 09 UB 4521", as src/ui/utils/spacedPlate.ts writes it. */
function plate(number) {
  if (!number) return "";
  return String(number)
    .replace(/\s+/g, "")
    .replace(/([A-Za-z])(\d)|(\d)([A-Za-z])/g, (_, a, b, c, d) => (a ? `${a} ${b}` : `${c} ${d}`))
    .toUpperCase();
}

const lenderOf = (loan) => loan?.lenders?.name || loan?.loan_type || "Loan";
const loanWords = (loan) => parts(lenderOf(loan), plate(loan?.vehicles?.vehicle_number));

function emi({ installment, loan }, type, checkpoint) {
  return {
    ...ADMINS,
    group: "loans",
    type,
    date: installment.due_date,
    tag: `emi-${installment.id}`,
    body: loanWords(loan),
    link: `/admin/loans/${installment.loan_id}`,
    metadata: {
      loan_id: installment.loan_id,
      installment_id: installment.id,
      ...(checkpoint ? { checkpoint } : {}),
      due_date: installment.due_date,
      amount: Number(installment.amount_remaining) || 0,
      lender: lenderOf(loan),
    },
  };
}

function emiLate({ installment, loan, days: late, checkpoint }) {
  return {
    ...emi({ installment, loan }, "loan_emi_overdue", String(checkpoint)),
    own: true,
    always: true,
    kind: "late",
    buttons: "emi",
    actionPath: `/admin/loans/${installment.loan_id}?pay=${installment.id}`,
    title: `EMI ${rupees(installment.amount_remaining)} is ${days(late)} late`,
    quietTitle: `An EMI is ${days(late)} late`,
  };
}

function emiDue({ installment, loan }) {
  return {
    ...emi({ installment, loan }, "loan_emi_due", "due_tomorrow"),
    own: true,
    kind: "due",
    title: `EMI ${rupees(installment.amount_remaining)} is due tomorrow`,
    quietTitle: "An EMI is due tomorrow",
  };
}

/** Always sent: the job has just recorded a payment nobody confirmed. */
function emiSettledItself({ installment, loan, amount }) {
  return {
    ...emi({ installment, loan }, "loan_emi_auto_settled"),
    always: true,
    news: true,
    kind: "news",
    title: `EMI ${rupees(amount)} was marked paid by itself`,
    quietTitle: "An EMI was marked paid by itself",
    body: `${loanWords(loan)}. Check it if you did not pay`,
    line: `EMI ${rupees(amount)} was marked paid by itself`,
    quietLine: "An EMI was marked paid by itself",
  };
}

function loanClosing({ balance, loan }) {
  return {
    ...ADMINS,
    group: "loans",
    type: "loan_nearing_closure",
    date: balance.final_due_date,
    kind: "news",
    tag: `loan-${balance.loan_id}`,
    title: "Last EMI is close",
    body: `${loanWords(loan)}, ends ${shortDay(balance.final_due_date)}. Collect the NOC`,
    line: `Last EMI, ${lenderOf(loan)} · ${shortDay(balance.final_due_date)}`,
    link: `/admin/loans/${balance.loan_id}`,
    metadata: { loan_id: balance.loan_id, checkpoint: "closure", final_due_date: balance.final_due_date, lender: lenderOf(loan) },
  };
}

/** `left`: days to the end date; below zero once it has passed. */
function paper({ vehicle, docType, endDate, left, threshold }) {
  const number = plate(vehicle.vehicle_number) || `Vehicle ${vehicle.id}`;
  const link = `/admin/vehicles/${vehicle.id}?paper=${docType.key}`;
  const when = left < 0 ? `ended ${left === -1 ? "yesterday" : `${days(-left)} ago`}` : left === 0 ? "ends today" : left === 1 ? "ends tomorrow" : `ends in ${days(left)}`;
  // "FC" keeps its capitals in the middle of a line.
  const name = docType.label === "FC" ? "FC" : docType.label.toLowerCase();
  return {
    ...OFFICE,
    group: "papers",
    type: "document_expiring",
    date: endDate,
    own: left <= 1,
    always: left < 0,
    kind: left < 0 ? "late" : "due",
    buttons: "paper",
    tag: `paper-${vehicle.id}-${docType.key}`,
    title: `${docType.label} ${when}`,
    body: number,
    line: `${number} ${name} · in ${days(left)}`,
    link,
    actionPath: `${link}&renew=1`,
    metadata: { vehicle_id: vehicle.id, doc_type: docType.key, threshold_days: threshold, days_left: left, end_date: endDate, vehicle_number: vehicle.vehicle_number },
  };
}

function trip({ booking, left }) {
  const when = left === 0 ? "is today" : left === 1 ? "is tomorrow" : `is in ${days(left)}`;
  return {
    ...OFFICE,
    group: "trips",
    type: "trip_booking_reminder",
    date: booking.start_date,
    own: left <= 1,
    kind: "trip",
    tag: `trip-${booking.id}`,
    title: `Trip to ${booking.to_location} ${when}`,
    body: parts(booking.customer_name, plate(booking.vehicles?.vehicle_number) || "No vehicle yet"),
    line: `Trip to ${booking.to_location} · in ${days(left)}`,
    link: `/admin/trip-bookings?booking_id=${booking.id}`,
    metadata: {
      booking_id: booking.id,
      days_until: left,
      start_date: booking.start_date,
      customer_name: booking.customer_name,
      from_location: booking.from_location,
      to_location: booking.to_location,
      vehicle_type: booking.vehicle_type,
    },
  };
}

module.exports = { emiDue, emiLate, emiSettledItself, loanClosing, paper, plate, trip };
