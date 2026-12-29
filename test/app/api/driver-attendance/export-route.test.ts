import { beforeEach, describe, expect, it, vi } from "vitest";
import { requireStrictAdminAuth } from "@test/authMock";
import { ADMIN_USER, forbiddenError } from "@test/fixtures";

const loadMonth = vi.fn();
vi.mock("@/app/api/driver-attendance/driver-attendance.data", () => ({ loadMonth: (...a: unknown[]) => loadMonth(...a) }));

import { GET } from "@/app/api/driver-attendance/export/route";

const get = (query: string) => GET(new Request(`http://localhost/api/driver-attendance/export${query}`));

beforeEach(() => {
  loadMonth.mockReset();
  requireStrictAdminAuth.mockReset().mockResolvedValue(ADMIN_USER);
});

describe("GET /api/driver-attendance/export", () => {
  it("is for admins only", async () => {
    requireStrictAdminAuth.mockRejectedValue(forbiddenError());
    expect((await get("?month=2026-06")).status).toBe(403);
    expect(loadMonth).not.toHaveBeenCalled();
  });

  it.each(["", "?month=", "?month=2026-13", "?month=June", "?month=2026-6"])("refuses the month in %j", async (query) => {
    expect((await get(query)).status).toBe(400);
    expect(loadMonth).not.toHaveBeenCalled();
  });

  it("answers 500 when the month can't be read, not an empty sheet", async () => {
    loadMonth.mockRejectedValue(new Error("database down"));
    vi.spyOn(console, "error").mockImplementation(() => {});
    expect((await get("?month=2026-06")).status).toBe(500);
  });

  it("gives a row per driver with the totals, then a column per day of that month", async () => {
    loadMonth.mockResolvedValue({
      drivers: [
        {
          name: '=cmd("x"), Ravi', place: null, shift_count: 2,
          totals: { shifts: 2, days_present: 1, full_days: 1, absent: 1, leave: 0, holiday: 0 },
          days: { "2026-02-01": { shifts: ["A", "B"], status: null }, "2026-02-28": { shifts: [], status: "ABSENT" } },
        },
      ],
    });
    const res = await get("?month=2026-02");
    expect(res.headers.get("Content-Disposition")).toContain("driver_attendance_2026-02.csv");
    // text() drops the mark Excel needs to read names, so look at the bytes.
    const bytes = new Uint8Array(await res.arrayBuffer());
    expect([...bytes.slice(0, 3)]).toEqual([0xef, 0xbb, 0xbf]);
    const [header, row, ...rest] = new TextDecoder().decode(bytes).split("\r\n");
    expect(rest).toEqual([]);
    expect(header.split(",").slice(0, 10)).toEqual(["Driver", "Place", "Shifts per day", "Days present", "Full days", "Shifts", "Absent", "Leave", "Holiday", "1"]);
    expect(header.split(",").at(-1)).toBe("28");
    // A name that is a formula is written as text.
    expect(row).toMatch(/^"'=cmd\(""x""\), Ravi",/);
    expect(row).toContain(",2,1,1,2,1,0,0,");
    expect(row.split(",").at(-1)).not.toBe("");
  });
});
