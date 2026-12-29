/** Whole days between two YYYY-MM-DD dates, for the daily job. No clock and no time zone: only `todayInIndia` reads the time. */
const DAY_MS = 86_400_000;

function todayInIndia(now = new Date()) {
  return now.toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
}

const at = (date) => Date.parse(`${String(date).slice(0, 10)}T00:00:00Z`);

function daysBetween(from, to) {
  return Math.round((at(to) - at(from)) / DAY_MS);
}

function addDays(date, days) {
  return new Date(at(date) + days * DAY_MS).toISOString().slice(0, 10);
}

/** "7 Feb" */
function shortDay(date) {
  return new Date(at(date)).toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "UTC" });
}

module.exports = { addDays, daysBetween, shortDay, todayInIndia };
