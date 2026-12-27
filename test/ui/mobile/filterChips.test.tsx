// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach, beforeEach } from "vitest";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import { FilterChips } from "@ui/mobile/filterChips";
import { styleOf } from "@test/uiStyles";

const screenIs = (phone: boolean) =>
  vi.stubGlobal("matchMedia", vi.fn().mockReturnValue({ matches: phone, addEventListener: vi.fn(), removeEventListener: vi.fn() }));

beforeEach(() => screenIs(false));
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});
const desktop = { media: "(min-width: 768px)" };
const items = [
  { key: "all", label: "All", count: 8 },
  { key: "idle", label: "Idle", count: 0 },
  { key: "active", label: "Active" },
];

describe("FilterChips", () => {
  it("reads as one phrase and reports the one picked", () => {
    const onChange = vi.fn();
    render(<FilterChips label="Show" items={items} value="all" onChange={onChange} />);
    expect(screen.getByRole("button", { name: "All 8" })).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(screen.getByRole("button", { name: "Idle 0" }));
    expect(onChange).toHaveBeenCalledWith("idle");
    expect(screen.getByRole("button", { name: "Active" })).toBeInTheDocument();
  });

  it("is round on a phone; a 36px box with 6px corners and a lighter count from 768px", () => {
    render(<FilterChips label="Show" items={items} value="all" onChange={() => {}} />);
    const chip = screen.getByRole("button", { name: "All 8" });
    expect(styleOf(chip)["border-radius"]).toBe("var(--m-radius-pill)");
    expect(styleOf(chip, desktop)["border-radius"]).toBe("var(--d-radius-control)");
    expect(styleOf(chip, desktop).height).toBe("var(--d-chip)");
    expect(styleOf(screen.getByText("8")).opacity).toBe("0.78");
  });

  it("draws the name and count as one run of text on a phone", () => {
    screenIs(true);
    render(<FilterChips label="Show" items={items} value="all" onChange={() => {}} />);
    expect(screen.getByText("All 8").tagName).toBe("BUTTON");
  });
});
