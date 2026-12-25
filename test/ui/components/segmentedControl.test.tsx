// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach, beforeEach } from "vitest";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import { SegmentedControl } from "@ui/components/segmentedControl";
import { styleOf, isInUiLayer } from "@test/uiStyles";

const items = [
  { key: "all", label: "All" },
  { key: "active", label: "Active", count: 3 },
  { key: "closed", label: "Closed" },
];

afterEach(cleanup);

describe("SegmentedControl", () => {
  it("marks the selected item with aria-checked", () => {
    render(<SegmentedControl items={items} value="active" onValueChange={vi.fn()} />);
    expect(screen.getByRole("radio", { name: /active/i })).toHaveAttribute("aria-checked", "true");
    expect(screen.getByRole("radio", { name: /all/i })).toHaveAttribute("aria-checked", "false");
  });

  it("renders a count badge when provided", () => {
    render(<SegmentedControl items={items} value="all" onValueChange={vi.fn()} />);
    expect(screen.getByText("3")).toBeInTheDocument();
  });

  it("clicking an item calls onValueChange with its key", () => {
    const onValueChange = vi.fn();
    render(<SegmentedControl items={items} value="all" onValueChange={onValueChange} />);
    fireEvent.click(screen.getByRole("radio", { name: /closed/i }));
    expect(onValueChange).toHaveBeenCalledWith("closed");
  });

  it("ArrowRight wraps from the last item to the first", () => {
    const onValueChange = vi.fn();
    render(<SegmentedControl items={items} value="closed" onValueChange={onValueChange} />);
    fireEvent.keyDown(screen.getByRole("radio", { name: /closed/i }), { key: "ArrowRight" });
    expect(onValueChange).toHaveBeenCalledWith("all");
  });

  it("ArrowLeft wraps from the first item to the last", () => {
    const onValueChange = vi.fn();
    render(<SegmentedControl items={items} value="all" onValueChange={onValueChange} />);
    fireEvent.keyDown(screen.getByRole("radio", { name: /all/i }), { key: "ArrowLeft" });
    expect(onValueChange).toHaveBeenCalledWith("closed");
  });

  it("Home/End select the first/last item regardless of current position", () => {
    const onValueChange = vi.fn();
    render(<SegmentedControl items={items} value="active" onValueChange={onValueChange} />);
    fireEvent.keyDown(screen.getByRole("radio", { name: /active/i }), { key: "End" });
    expect(onValueChange).toHaveBeenLastCalledWith("closed");
    fireEvent.keyDown(screen.getByRole("radio", { name: /active/i }), { key: "Home" });
    expect(onValueChange).toHaveBeenLastCalledWith("all");
  });

  it("disabled disables every button and prevents clicks' default styling from implying interactivity", () => {
    render(<SegmentedControl items={items} value="all" onValueChange={vi.fn()} disabled />);
    for (const item of items) {
      expect(screen.getByRole("radio", { name: new RegExp(item.label, "i") })).toBeDisabled();
    }
  });

  it("an unrecognized key does nothing", () => {
    const onValueChange = vi.fn();
    render(<SegmentedControl items={items} value="all" onValueChange={onValueChange} />);
    fireEvent.keyDown(screen.getByRole("radio", { name: /all/i }), { key: "Escape" });
    expect(onValueChange).not.toHaveBeenCalled();
  });
});

describe("SegmentedControl styles", () => {
  const phone = "(max-width: 767.98px)";
  const items = [
    { key: "all", label: "All", count: 5 },
    { key: "open", label: "Open" },
  ];

  it("is a grey track on desktop, and the phone design's 36px track on phones", () => {
    render(<SegmentedControl items={items} value="all" onValueChange={() => {}} />);
    const group = screen.getByRole("radiogroup");
    expect(isInUiLayer(group)).toBe(true);
    expect(styleOf(group)["background-color"]).toBe("var(--muted)");
    expect(styleOf(group, { media: phone })["background-color"]).toBe("var(--m-seg-track)");
    const segment = styleOf(screen.getByRole("radio", { name: "Open" }), { media: phone });
    expect(segment["min-height"]).toBe("calc(var(--m-seg-height) - 0.375rem)");
    expect(segment["font-size"]).toBe("var(--m-text-secondary)");
  });

  it("marks the selected segment", () => {
    render(<SegmentedControl items={items} value="all" onValueChange={() => {}} />);
    const selected = screen.getByRole("radio", { name: /all/i });
    expect(styleOf(selected)["background-color"]).toBe("var(--card)");
    expect(styleOf(selected, { media: phone })["background-color"]).toBeUndefined();
    expect(styleOf(screen.getByRole("radio", { name: "Open" })).color).toBe("var(--muted-foreground)");
  });

  it("dims every segment when disabled", () => {
    render(<SegmentedControl items={items} value="all" onValueChange={() => {}} disabled />);
    expect(styleOf(screen.getByRole("radio", { name: "Open" }), { state: ":disabled" }).opacity).toBe("60%");
  });

  describe("sliding card (phones)", () => {
    const segs = [
      { key: "all", label: "All" },
      { key: "active", label: "Active", count: 3 },
      { key: "closed", label: "Closed" },
    ];
    const widths: Record<string, [number, number]> = { all: [4, 60], active: [64, 90], closed: [154, 70] };
    let spy: ReturnType<typeof vi.spyOn>;
    beforeEach(() => {
      spy = vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
        const key = this.id.replace("seg-", "");
        const [left, width] = widths[key] ?? [0, 230];
        return { left, width, top: 0, height: 36, right: left + width, bottom: 36, x: left, y: 0, toJSON() {} } as DOMRect;
      });
    });
    afterEach(() => spy.mockRestore());

    it("sits under the selected segment without sliding on first draw", () => {
      render(<SegmentedControl idPrefix="seg" items={segs} value="active" onValueChange={vi.fn()} />);
      const track = screen.getByRole("radiogroup");
      expect(track).toHaveAttribute("data-thumb", "still");
      const thumb = track.querySelector<HTMLElement>('[aria-hidden="true"]')!;
      expect(thumb.style.getPropertyValue("--seg-x")).toBe("64px");
      expect(thumb.style.getPropertyValue("--seg-w")).toBe("90px");
    });

    it("slides to a newly picked segment", () => {
      const { rerender } = render(<SegmentedControl idPrefix="seg" items={segs} value="all" onValueChange={vi.fn()} />);
      rerender(<SegmentedControl idPrefix="seg" items={segs} value="closed" onValueChange={vi.fn()} />);
      const track = screen.getByRole("radiogroup");
      expect(track).toHaveAttribute("data-thumb", "on");
      const thumb = track.querySelector<HTMLElement>('[aria-hidden="true"]')!;
      expect(thumb.style.getPropertyValue("--seg-x")).toBe("154px");
      expect(thumb.style.getPropertyValue("--seg-w")).toBe("70px");
    });

    it("is drawn on phones only, and stops sliding when motion is reduced", () => {
      render(<SegmentedControl idPrefix="seg" items={segs} value="all" onValueChange={vi.fn()} />);
      const thumb = screen.getByRole("radiogroup").querySelector<HTMLElement>('[aria-hidden="true"]')!;
      const css = Array.from(document.querySelectorAll("style")).map((n) => n.textContent).join("");
      const cls = thumb.className.split(" ").pop()!;
      expect(css).toMatch(new RegExp(`min-width: ?768px\\)\\{\\.${cls}\\{display: ?none`));
      expect(css).toContain("prefers-reduced-motion");
    });
  });
});

describe("SegmentedControl waiting count", () => {
  it("draws only the marked count as a yellow badge", () => {
    render(
      <SegmentedControl
        items={[{ key: "a", label: "Upcoming", count: 4 }, { key: "b", label: "To close", count: 2, countTone: "warning" }]}
        value="a"
        onValueChange={vi.fn()}
      />,
    );
    expect(styleOf(screen.getByText("2"))["background-color"]).toContain("--warning-subtle");
    expect(styleOf(screen.getByText("4"))["background-color"]).toBeUndefined();
  });
});
