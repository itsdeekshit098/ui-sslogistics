// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { addItemsFor, isTyping, looksLikePlate, searchChoices, timeAgo } from "@/components/layout/desktopHeader/desktopHeader.utils";

const ids = (list: { id: string }[]) => list.map((i) => i.id);

describe("addItemsFor", () => {
  it("offers an admin everything, staff no money, a driver nothing but diesel", () => {
    expect(ids(addItemsFor("admin"))).toEqual(["booking", "completed", "diesel", "repair", "attendance", "emi", "client", "advance"]);
    for (const money of ["emi", "client", "advance"]) expect(ids(addItemsFor("staff"))).not.toContain(money);
    expect(ids(addItemsFor("driver")).filter((id) => id !== "diesel")).toEqual([]);
    expect(addItemsFor(null)).toEqual([]);
  });
});

describe("search", () => {
  it("knows a plate from a name", () => {
    for (const plate of ["TS09", "ts 09 ub", " KA01AB1234"]) expect(looksLikePlate(plate)).toBe(true);
    for (const other of ["Ravi", "T1", "Kakatiya 9", ""]) expect(looksLikePlate(other)).toBe(false);
  });

  it("offers Vehicles first for a plate, and only the role's lists", () => {
    expect(ids(searchChoices("admin", "Ravi"))[0]).toBe("trips");
    expect(ids(searchChoices("admin", "TS09"))[0]).toBe("vehicles");
    expect(ids(searchChoices("staff", "x"))).not.toContain("loans");
  });
});

it("isTyping is true inside a field and what stands for one", () => {
  document.body.innerHTML = '<input id="a"><div role="combobox"><span id="b"></span></div><button id="c"></button>';
  const at = (id: string) => isTyping(document.getElementById(id));
  expect([at("a"), at("b"), at("c"), isTyping(null)]).toEqual([true, true, false, false]);
});

it("timeAgo reads like speech", () => {
  const now = Date.parse("2026-12-24T12:00:00Z");
  const ago = (minutes: number) => timeAgo(new Date(now - minutes * 60_000).toISOString(), now);
  expect([ago(0), ago(-3), ago(1), ago(59), ago(60), ago(23 * 60 + 59), ago(24 * 60), ago(5 * 24 * 60)]).toEqual([
    "just now", "just now", "1 minute ago", "59 minutes ago", "1 hour ago", "23 hours ago", "1 day ago", "5 days ago",
  ]);
});
