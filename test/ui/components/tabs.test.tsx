// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach, beforeEach } from "vitest";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import { Tabs, tabPanelProps } from "@ui/components/tabs";
import { styleOf, isInUiLayer } from "@test/uiStyles";

const items = [
  { key: "a", label: "All" },
  { key: "b", label: "Active" },
  { key: "c", label: "Closed", disabled: true },
];

beforeEach(() => {
  vi.stubGlobal("ResizeObserver", class {
    observe() {}
    disconnect() {}
  });
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("Tabs", () => {
  it("marks the active tab as selected and others not", () => {
    render(<Tabs items={items} value="a" onValueChange={vi.fn()} />);
    expect(screen.getByRole("tab", { name: "All" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("tab", { name: "Active" })).toHaveAttribute("aria-selected", "false");
  });

  it("clicking an enabled tab calls onValueChange", () => {
    const onValueChange = vi.fn();
    render(<Tabs items={items} value="a" onValueChange={onValueChange} />);
    fireEvent.click(screen.getByRole("tab", { name: "Active" }));
    expect(onValueChange).toHaveBeenCalledWith("b");
  });

  it("clicking a disabled tab does not call onValueChange", () => {
    const onValueChange = vi.fn();
    render(<Tabs items={items} value="a" onValueChange={onValueChange} />);
    fireEvent.click(screen.getByRole("tab", { name: "Closed" }));
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it("ArrowRight from the active tab moves focus to the next enabled tab, skipping disabled", () => {
    render(<Tabs items={items} value="b" onValueChange={vi.fn()} />);
    const active = screen.getByRole("tab", { name: "Active" });
    fireEvent.keyDown(active, { key: "ArrowRight" });
    // Only "a" and "b" are enabled; wraps from b back to a.
    expect(screen.getByRole("tab", { name: "All" })).toHaveFocus();
  });

  it("ArrowLeft wraps to the last enabled tab", () => {
    render(<Tabs items={items} value="a" onValueChange={vi.fn()} />);
    const active = screen.getByRole("tab", { name: "All" });
    fireEvent.keyDown(active, { key: "ArrowLeft" });
    expect(screen.getByRole("tab", { name: "Active" })).toHaveFocus();
  });

  it("Home/End move focus to the first/last enabled tab", () => {
    render(<Tabs items={items} value="a" onValueChange={vi.fn()} />);
    const active = screen.getByRole("tab", { name: "All" });
    fireEvent.keyDown(active, { key: "End" });
    expect(screen.getByRole("tab", { name: "Active" })).toHaveFocus();
    fireEvent.keyDown(screen.getByRole("tab", { name: "Active" }), { key: "Home" });
    expect(screen.getByRole("tab", { name: "All" })).toHaveFocus();
  });

  it("Enter/Space on a focused tab calls onValueChange for that tab's index", () => {
    const onValueChange = vi.fn();
    render(<Tabs items={items} value="a" onValueChange={onValueChange} />);
    fireEvent.keyDown(screen.getByRole("tab", { name: "All" }), { key: "Enter" });
    expect(onValueChange).toHaveBeenCalledWith("a");
  });

  it("only the active tab is in the natural tab order", () => {
    render(<Tabs items={items} value="a" onValueChange={vi.fn()} />);
    expect(screen.getByRole("tab", { name: "All" })).toHaveAttribute("tabIndex", "0");
    expect(screen.getByRole("tab", { name: "Active" })).toHaveAttribute("tabIndex", "-1");
  });

  it("renders a badge when provided", () => {
    render(
      <Tabs
        items={[{ key: "a", label: "All", badge: 5 }]}
        value="a"
        onValueChange={vi.fn()}
      />,
    );
    expect(screen.getByText("5")).toBeInTheDocument();
  });
});

describe("Tabs extras", () => {
  const plain = [
    { key: "a", label: "Alpha" },
    { key: "b", label: "Beta", href: "/beta" },
  ];

  it("renders a tab with an href as a link and selects it in place on a plain click", () => {
    const onValueChange = vi.fn();
    render(<Tabs items={plain} value="a" onValueChange={onValueChange} />);
    const link = screen.getByRole("tab", { name: "Beta" });
    expect(link.tagName).toBe("A");
    expect(link).toHaveAttribute("href", "/beta");
    expect(fireEvent.click(link)).toBe(false);
    expect(onValueChange).toHaveBeenCalledWith("b");
  });

  it("leaves a ctrl or cmd click on a link tab to the browser", () => {
    const onValueChange = vi.fn();
    render(<Tabs items={plain} value="a" onValueChange={onValueChange} />);
    fireEvent.click(screen.getByRole("tab", { name: "Beta" }), { metaKey: true });
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it("shows no scroll buttons while every tab fits", () => {
    render(<Tabs items={plain} value="a" onValueChange={() => {}} />);
    expect(screen.queryByRole("button", { name: /scroll tabs/i })).toBeNull();
  });

  it("gives a panel the ids its tab points at", () => {
    expect(tabPanelProps("b", "loans")).toEqual({
      role: "tabpanel",
      id: "loans-panel-b",
      "aria-labelledby": "loans-tab-b",
    });
  });
});

describe("Tabs styles", () => {
  const items = [
    { key: "a", label: "Alpha", badge: 3 },
    { key: "b", label: "Beta", badge: 2, badgeTone: "danger" as const },
    { key: "c", label: "Gamma", disabled: true },
  ];

  it("underlines the selected tab, with no grey track", () => {
    render(<Tabs items={items} value="a" onValueChange={() => {}} />);
    const active = screen.getByRole("tab", { name: /alpha/i });
    expect(isInUiLayer(active)).toBe(true);
    expect(styleOf(active)["box-shadow"]).toBe("inset 0 -2px 0 var(--primary)");
    expect(styleOf(active).color).toBe("var(--primary)");
    expect(styleOf(screen.getByRole("tab", { name: /beta/i })).color).toBe("var(--muted-foreground)");
    expect(styleOf(screen.getByRole("tablist"))["background-color"]).toBeUndefined();
  });

  it("draws the line under the bar unless the container already has one", () => {
    const { rerender } = render(<Tabs items={items} value="a" onValueChange={() => {}} />);
    const frame = () => screen.getByRole("tablist").parentElement as HTMLElement;
    expect(styleOf(frame())["border-bottom"]).toBe("1px solid var(--border)");
    rerender(<Tabs items={items} value="a" divider={false} onValueChange={() => {}} />);
    expect(styleOf(frame())["border-bottom"]).toBeUndefined();
  });

  it("colours a badge by its tone", () => {
    render(<Tabs items={items} value="a" onValueChange={() => {}} />);
    expect(styleOf(screen.getByText("2"))["background-color"]).toBe("var(--destructive-subtle)");
  });

  it("dims a disabled tab", () => {
    render(<Tabs items={items} value="a" onValueChange={() => {}} />);
    const disabled = screen.getByRole("tab", { name: /gamma/i });
    expect(styleOf(disabled, { state: ":disabled" }).opacity).toBe("50%");
  });
});
