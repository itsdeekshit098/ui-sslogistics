import { type Page } from "@playwright/test";
import { successfulJson } from "./mockEnvelope";

/**
 * Broad catch-all mock for the "did anything break" smoke suite
 * (pages-smoke.spec.ts). These 7 admin pages aren't tested for business
 * logic here — only that they render without crashing now that there's no
 * real backend to answer their on-load fetches. Every GET gets a shape
 * generic enough that a DataTable/list component won't throw on `.map` of
 * undefined; paginated list endpoints get `{ data: [], total: 0 }` nested
 * under `data` (matching the real `apiSuccess({ data, total })` envelope),
 * everything else gets `{}`.
 */

const PAGED_LIST_PATHS = new Set([
  "/api/loans",
  "/api/clients",
  "/api/entities",
  "/api/bank-accounts",
  "/api/vehicles",
  "/api/vehicle-owners",
]);

/** Home's figures for an admin, fixed so screenshots are stable. */
/** What stands behind those counts, for the desktop Home (`GET /api/home/details`). */
export const HOME_DETAILS = {
  today: "2026-12-08",
  papers_ended: [],
  to_close: { customers: ["Anitha Rao"], to_collect: 53500 },
  vehicles: { maintenance: 1, idle: 1 },
  repairs: { open: 1, oldest: { vehicle_number: "TS09UD0456", issue: "Clutch", days_open: 36 } },
  money: {
    oldest_overdue_emi: { lender: "State Bank of India", days_late: 44 },
    interest_due: null,
    next_payments: [
      { kind: "emi", date: "2026-12-15", name: "HDFC Bank", amount: 52900, about: false },
      { kind: "interest", date: "2026-12-20", name: "Ramesh Gupta", amount: 6000, about: true },
    ],
    monthly_emi: 161650,
    salaries_this_month: 84250.5,
  },
};

export const HOME_SUMMARY = {
  today: "2026-12-08",
  today_stats: {
    trips_on_road: 1,
    drivers_marked: 4,
    drivers_to_mark: 8,
    vehicles_active: 6,
    vehicles_total: 8,
    vehicles_papers_due: 1,
    diesel_litres_month: 1240,
  },
  needs_you: {
    trips_to_close: 1,
    drivers_unmarked: 4,
    bookings_without_driver: 1,
    documents_expiring: 1,
    documents_expired: 0,
    emis_overdue: 1,
  },
  money: {
    clients_owe: 506751,
    clients_with_dues: 5,
    loans_outstanding: 5539150,
    emis_overdue_amount: 41300,
    emis_due_this_month: 3,
  },
  coming_up: [
    { id: 1, customer_name: "Anitha Rao", from_location: "Kukatpally", to_location: "Tirupati", start_date: "2026-12-12", end_date: "2026-12-14", vehicle_number: "TS09UB4521", driver_name: "Ravi Kumar" },
    { id: 2, customer_name: "Kakatiya Textiles", from_location: "Warangal", to_location: "Hyderabad", start_date: "2026-12-18", end_date: null, vehicle_number: null, driver_name: null },
  ],
  next_without_driver: { id: 2, customer_name: "Kakatiya Textiles", from_location: "Warangal", to_location: "Hyderabad", start_date: "2026-12-18", end_date: null, vehicle_number: null, driver_name: null },
};

const PLAIN_ARRAY_LIST_PATHS = new Set(["/api/lenders", "/api/lookups"]);

export async function installSmokeMocks(page: Page): Promise<void> {
  await page.route("**/api/**", async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    const path = url.pathname;
    const method = request.method();

    if (path === "/api/auth/session" && method === "GET") {
      return route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify(
          successfulJson({
            id: "mock-user",
            email: "mock@example.test",
            // superadmin so /admin/settings' superadmin-only sub-fetches
            // (maintenance mode, app version) succeed too.
            role: "superadmin",
            displayName: "Mock Admin",
          }),
        ),
      });
    }

    if (path === "/api/activity-log" && method === "GET") {
      return route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify(
          successfulJson({ data: [], total: 0, page: 1, limit: 30, totalPages: 0 }),
        ),
      });
    }

    // Both are polled by a real browser EventSource (the maintenance banner
    // and the notification bell) — an EventSource aborts with a console
    // error if the response isn't actually text/event-stream, so these two
    // need the real content type even in a mock.
    if (path === "/api/system/maintenance-stream" && method === "GET") {
      return route.fulfill({
        status: 200,
        contentType: "text/event-stream",
        body: `data: ${JSON.stringify({ maintenanceMode: false, message: null })}\n\n`,
      });
    }

    if (path === "/api/notifications/stream" && method === "GET") {
      return route.fulfill({
        status: 200,
        contentType: "text/event-stream",
        body: "",
      });
    }

    if (path === "/api/admin/settings/maintenance" && method === "GET") {
      return route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify(
          successfulJson({ maintenanceMode: false, message: null }),
        ),
      });
    }

    if (path === "/api/admin/settings/app-version" && method === "GET") {
      return route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify(
          successfulJson({ minAndroidVersionCode: null, message: null }),
        ),
      });
    }

    if (path === "/api/loans/calendar" && method === "GET") {
      return route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify(successfulJson({ data: [] })),
      });
    }

    // The owners route answers a plain array unless a page is asked for
    // (the vehicle form and list read it whole).
    if (path === "/api/vehicle-owners" && method === "GET" && !url.searchParams.has("page")) {
      return route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify(successfulJson([])),
      });
    }

    if (PAGED_LIST_PATHS.has(path) && method === "GET") {
      return route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify(successfulJson({ data: [], total: 0 })),
      });
    }

    if (path === "/api/driver-attendance" && method === "GET") {
      const month = url.searchParams.get("month");
      const when = month ? { month } : { date: url.searchParams.get("date") ?? "2026-06-15" };
      return route.fulfill({ json: successfulJson({ ...when, today: "2026-06-15", editable: false, drivers: [] }) });
    }

    if (path === "/api/home/details" && method === "GET") {
      return route.fulfill({ json: successfulJson(HOME_DETAILS) });
    }

    if (path === "/api/home/summary" && method === "GET") {
      return route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify(successfulJson(HOME_SUMMARY)),
      });
    }

    if (path === "/api/vehicles/all" && method === "GET") {
      return route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify(successfulJson([])),
      });
    }

    if (PLAIN_ARRAY_LIST_PATHS.has(path) && method === "GET") {
      return route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify(successfulJson({ data: [] })),
      });
    }

    if (path.startsWith("/api/")) {
      return route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify(successfulJson({})),
      });
    }

    throw new Error(`Unexpected non-API request passed to API mock: ${request.url()}`);
  });
}
