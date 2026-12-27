import { describe, expect, it } from "vitest";
import { bookAnywayBody, clashDays, clashesOf, clashGroups, clashRow, clashTitle, clashWhy, whoIsBusy } from "@/components/bookingClash/bookingClash.utils";
import type { TripClash } from "@/components/tripBookingsPage/tripBookingsPage.types";

const clash: TripClash = {
  id: 1, busy: "vehicle", status: "confirmed", customer_name: "Anitha Rao", from_location: "Kukatpally", to_location: "Tirupati",
  start_date: "2026-12-12", end_date: "2026-12-14", vehicles: { vehicle_number: "TS08UA7733" }, drivers: { name: "Ravi Teja" },
};

describe("the words of a double booking", () => {
  it("names the vehicle as on its plate", () => {
    expect(clashTitle([clash])).toBe("TS 08 UA 7733 is booked");
    expect(clashTitle([{ ...clash, vehicles: null }])).toBe("This vehicle is booked");
  });

  it("says one day or both ends", () => {
    expect(clashDays("2026-12-13", null)).toBe("Sun 13 Dec");
    expect(clashDays("2026-12-13", "2026-12-13")).toBe("Sun 13 Dec");
    expect(clashDays("2026-12-12", "2026-12-14")).toBe("Sat 12 Dec to Mon 14 Dec");
  });

  it("describes the trip, with or without a driver or customer", () => {
    expect(clashRow(clash)).toEqual({ route: "Kukatpally → Tirupati", lines: ["Sat 12 Dec to Mon 14 Dec", "Anitha Rao", "Driver Ravi Teja"] });
    expect(clashRow({ ...clash, customer_name: null, drivers: null })).toMatchObject({ lines: ["Sat 12 Dec to Mon 14 Dec", "No driver yet"] });
  });

  it("names the driver, or says both are busy", () => {
    const driver: TripClash = { ...clash, id: 2, busy: "driver", drivers: { name: "Narsimha Chary" } };
    expect(clashTitle([driver])).toBe("Narsimha Chary is on another trip");
    expect(clashTitle([{ ...driver, drivers: null }])).toBe("This driver is on another trip");
    expect(clashTitle([clash, driver])).toBe("Vehicle and driver are busy");
    expect(clashTitle([{ ...clash, busy: "both" }])).toBe("Vehicle and driver are busy");
  });

  it("says why it asks", () => {
    const driver: TripClash = { ...clash, busy: "driver" };
    expect(clashWhy([clash], true)).toBe("This vehicle already has a trip on that day. Book anyway only if it can do both.");
    expect(clashWhy([clash, clash], false)).toBe("This vehicle already has 2 trips on these days. Book anyway only if it can do them all.");
    expect(clashWhy([driver], true)).toBe("This driver already has a trip on that day. Book anyway only if they can drive both.");
    expect(clashWhy([{ ...clash, busy: "both" }], false)).toBe("Both already have a trip on these days. Book anyway only if they can do both.");
  });

  it("tells whoever the title doesn't: the vehicle under a driver's trip, both under a shared one", () => {
    expect(clashRow({ ...clash, busy: "driver" }).lines.at(-1)).toBe("TS 08 UA 7733");
    expect(clashRow({ ...clash, busy: "driver", vehicles: null }).lines.at(-1)).toBe("No vehicle yet");
    expect(clashRow({ ...clash, busy: "both" }).lines.slice(-2)).toEqual(["TS 08 UA 7733", "Driver Ravi Teja"]);
  });

  it("puts trips under whoever they keep busy, and needs no heading for one kind", () => {
    const driver: TripClash = { ...clash, id: 2, busy: "driver", vehicles: { vehicle_number: "TS09AB1234" }, drivers: { name: "Narsimha Chary" } };
    expect(clashGroups([driver, clash]).map((g) => [g.heading, g.trips.map((t) => t.id)])).toEqual([["TS 08 UA 7733", [1]], ["Narsimha Chary", [2]]]);
    expect(clashGroups([clash])).toEqual([{ key: "vehicle", heading: null, trips: [clash] }]);
  });
});

describe("asking and answering", () => {
  it("reads the trips only from the two 'already booked' answers", () => {
    expect(clashesOf({ code: "VEHICLE_ALREADY_BOOKED", details: { clashes: [clash] } })).toEqual([clash]);
    expect(clashesOf({ code: "DRIVER_ALREADY_BOOKED", details: { clashes: [clash] } })).toEqual([clash]);
    expect(clashesOf({ code: "OTHER", details: { clashes: [clash] } })).toEqual([]);
    expect(clashesOf({ code: "DRIVER_ALREADY_BOOKED" })).toEqual([]);
  });

  it("says yes to the trips on screen and no others", () => {
    expect(bookAnywayBody([clash, { ...clash, id: 2, busy: "both" }])).toEqual({ allow_double_booking: true, seen_clashes: [{ id: 1, busy: "vehicle" }, { id: 2, busy: "both" }] });
  });

  it("knows which of the two is busy", () => {
    expect(whoIsBusy([clash])).toEqual({ vehicle: true, driver: false });
    expect(whoIsBusy([{ ...clash, busy: "driver" }])).toEqual({ vehicle: false, driver: true });
    expect(whoIsBusy([{ ...clash, busy: "both" }])).toEqual({ vehicle: true, driver: true });
  });
});
