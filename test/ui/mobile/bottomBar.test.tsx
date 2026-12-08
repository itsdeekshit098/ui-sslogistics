// @vitest-environment jsdom
import { describe, it, expect, afterEach, vi } from "vitest";
import { render, screen, cleanup, fireEvent } from "@testing-library/react";
import { BottomBar } from "@ui/mobile/bottomBar";
import { styleOf } from "@test/uiStyles";

afterEach(cleanup);

const items = [
  { id: "home", label: "Home", icon: <span />, href: "/admin", active: true, testId: "tab-home" },
  { id: "trips", label: "Trips", icon: <span />, href: "/trips", count: 3 },
  { id: "att", label: "Attendance", icon: <span />, href: "/att" },
  { id: "more", label: "More", icon: <span />, onClick: vi.fn(), expanded: false },
];

describe("BottomBar", () => {
  it("draws the tabs with the centre action in the middle", () => {
    const onCentre = vi.fn();
    render(<BottomBar items={items} centreAction={{ label: "Add new", icon: <span />, onClick: onCentre }} />);
    const nav = screen.getByRole("navigation", { name: "Main" });
    const controls = Array.from(nav.querySelectorAll("a, button")).map((el) => el.textContent || el.getAttribute("aria-label"));
    expect(controls).toEqual(["Home", "Trips3", "Add new", "Attendance", "More"]);
    fireEvent.click(screen.getByRole("button", { name: "Add new" }));
    expect(onCentre).toHaveBeenCalledOnce();
  });

  it("marks the current tab and reads out counts", () => {
    render(<BottomBar items={items} />);
    expect(screen.getByTestId("tab-home")).toHaveAttribute("aria-current", "page");
    expect(screen.getByLabelText("3 need attention")).toBeInTheDocument();
  });

  it("uses even columns and the bar tokens", () => {
    render(<BottomBar items={items} centreAction={{ label: "Add new", icon: <span /> }} />);
    const css = styleOf(screen.getByRole("navigation"));
    expect(css["grid-template-columns"]).toBe("repeat(5, minmax(0, 1fr))");
    expect(css["background-color"]).toBe("var(--m-nav-bg)");
    expect(css.height).toBe("var(--m-nav-height)");
    expect(css["border-radius"]).toBe("var(--m-nav-radius)");
  });

  it("says whether the centre sheet is open", () => {
    render(<BottomBar items={items} centreAction={{ label: "Add new", icon: <span />, expanded: true }} />);
    expect(screen.getByRole("button", { name: "Add new" })).toHaveAttribute("aria-expanded", "true");
  });
});
