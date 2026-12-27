// @vitest-environment jsdom
import { useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { RangeCalendar, nextRange, rangeCount, rangeLabel, type DateRange } from "@ui/mobile/rangeCalendar";
import { DateRangeField } from "@ui/mobile/dateRangeField";

const TODAY = "2026-12-08";

beforeEach(() => {
  vi.stubGlobal("matchMedia", () => ({ matches: true, addEventListener() {}, removeEventListener() {} }));
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("nextRange", () => {
  const range = { start: "2026-12-12", end: "2026-12-12" };
  it("starts, ends, and starts again", () => {
    expect(nextRange(null, "2026-12-12", false)).toEqual({ range, ending: true });
    expect(nextRange(range, "2026-12-14", true)).toEqual({ range: { start: "2026-12-12", end: "2026-12-14" }, ending: false });
    expect(nextRange(range, "2026-12-12", true)).toEqual({ range, ending: false });
    expect(nextRange(range, "2026-12-10", true)).toEqual({ range: { start: "2026-12-10", end: "2026-12-10" }, ending: true });
    // Reopened on a saved range: the first tap is a new first day.
    expect(nextRange(range, "2026-12-14", false)).toEqual({ range: { start: "2026-12-14", end: "2026-12-14" }, ending: true });
  });
});

describe("rangeLabel and rangeCount", () => {
  it.each([
    ["2026-12-12", "2026-12-14", "Sat 12 – Mon 14 Dec", "3 days"],
    ["2026-12-20", "2026-12-20", "Sun 20 Dec", "One day"],
    ["2026-11-30", "2026-12-01", "Mon 30 Nov – Tue 1 Dec", "2 days"],
    ["2027-01-02", "2027-01-02", "Sat 2 Jan 2027", "One day"],
    ["2026-12-31", "2027-01-01", "Thu 31 Dec 2026 – Fri 1 Jan 2027", "2 days"],
  ])("%s to %s", (start, end, label, count) => {
    expect(rangeLabel({ start, end }, TODAY)).toBe(label);
    expect(rangeCount({ start, end })).toBe(count);
  });
});

function Harness({ initial = null as DateRange | null }) {
  const [value, setValue] = useState(initial);
  return <RangeCalendar value={value} onValueChange={setValue} today={TODAY} max="2026-12-28" />;
}

describe("RangeCalendar", () => {
  it("marks the days between the two taps, starting weeks on Monday", () => {
    render(<Harness />);
    expect(screen.getAllByRole("columnheader")[0]).toHaveAccessibleName("Mon");
    fireEvent.click(screen.getByRole("button", { name: /12 December 2026/ }));
    fireEvent.click(screen.getByRole("button", { name: /14 December 2026/ }));
    expect(screen.getAllByRole("button", { pressed: true })).toHaveLength(3);
    expect(screen.getByRole("button", { name: /29 December 2026/ })).toBeDisabled();
  });

  it("shows no days of other months, moves by month and by key", () => {
    render(<Harness initial={{ start: "2026-12-12", end: "2026-12-12" }} />);
    expect(screen.queryByRole("button", { name: /30 November/ })).toBeNull();
    fireEvent.keyDown(screen.getByRole("grid"), { key: "ArrowDown" });
    expect(screen.getByRole("button", { name: /19 December 2026/ })).toHaveFocus();
    fireEvent.click(screen.getByRole("button", { name: "Previous month" }));
    expect(screen.getByRole("grid")).toHaveAccessibleName("November 2026");
  });
});

describe("DateRangeField", () => {
  it("takes the days only when they are accepted", () => {
    const onValueChange = vi.fn();
    render(<DateRangeField aria-label="Trip dates" value={null} onValueChange={onValueChange} today={TODAY} title="When is the trip?" />);
    fireEvent.click(screen.getByRole("button", { name: "Trip dates" }));
    const sheet = screen.getByRole("dialog");
    expect(within(sheet).getByRole("button", { name: "Use these dates" })).toBeDisabled();
    fireEvent.click(within(sheet).getByRole("button", { name: /12 December 2026/ }));
    expect(within(sheet).getByText("One day")).toBeInTheDocument();
    fireEvent.click(within(sheet).getByRole("button", { name: /14 December 2026/ }));
    expect(within(sheet).getByText("Sat 12 – Mon 14 Dec")).toBeInTheDocument();
    expect(onValueChange).not.toHaveBeenCalled();
    fireEvent.click(within(sheet).getByRole("button", { name: "Use these dates" }));
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith({ start: "2026-12-12", end: "2026-12-14" });
  });
});
