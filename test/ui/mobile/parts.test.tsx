// @vitest-environment jsdom
import { describe, it, expect, afterEach, vi } from "vitest";
import { render, screen, cleanup, fireEvent } from "@testing-library/react";
import { SectionCard } from "@ui/mobile/sectionCard";
import { TileGrid } from "@ui/mobile/tileGrid";
import { StatTiles } from "@ui/mobile/statTiles";
import { HeroBrand, HeroHeader, HeroOverlap } from "@ui/mobile/heroHeader";
import { SearchLauncher } from "@ui/mobile/searchLauncher";
import { SummaryCard } from "@ui/mobile/summaryCard";
import { DaysTile } from "@ui/mobile/daysTile";
import { IconTile } from "@ui/mobile/iconTile";
import { styleOf } from "@test/uiStyles";

afterEach(cleanup);

describe("SectionCard", () => {
  it("has a heading, a meta and an action", () => {
    render(
      <SectionCard title="Needs you today" meta={<b>5</b>} action={<a href="/x">See all</a>}>
        body
      </SectionCard>,
    );
    expect(screen.getByRole("heading", { level: 2, name: "Needs you today" })).toBeInTheDocument();
    expect(screen.getByText("5")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "See all" })).toBeInTheDocument();
  });

  it("puts rows in a card of their own in the list variant", () => {
    render(
      <SectionCard title="Money" variant="list" testId="s">
        <p>row</p>
      </SectionCard>,
    );
    const card = screen.getByText("row").parentElement as Element;
    expect(styleOf(card)["border-radius"]).toBe("var(--m-radius-card)");
    expect(styleOf(screen.getByTestId("s"))["background-color"]).toBeUndefined();
  });
});

describe("DaysTile", () => {
  it("says the days in words for a screen reader", () => {
    render(
      <>
        <DaysTile days={1} tone="danger" meaning="late" />
        <DaysTile days={6} meaning="to go" />
        <DaysTile days={0} meaning="to go" />
      </>,
    );
    expect(screen.getAllByRole("img").map((t) => [t.getAttribute("aria-label"), t.textContent])).toEqual([
      ["1 day late", "1day"],
      ["6 days to go", "6days"],
      ["Today", "Today"],
    ]);
  });
});

describe("TileGrid", () => {
  it("draws a tile per item with counts, links and buttons", () => {
    const onClick = vi.fn();
    render(
      <TileGrid
        currentId="v"
        items={[
          { id: "v", label: "Vehicles", icon: <span />, href: "/v", count: 2 },
          { id: "d", label: "Diesel", icon: <span />, onClick },
        ]}
      />,
    );
    expect(screen.getByRole("link", { name: /Vehicles/ })).toHaveAttribute("aria-current", "page");
    expect(screen.getByLabelText("2 need attention")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Diesel" }));
    expect(onClick).toHaveBeenCalledOnce();
  });

  it("shares the width evenly", () => {
    render(<TileGrid columns={3} items={[]} data-testid="g" />);
    expect(styleOf(screen.getByTestId("g"))["grid-template-columns"]).toBe("repeat(3, minmax(0, 1fr))");
  });
});

describe("StatTiles", () => {
  it("shows the figures, or placeholders while loading", () => {
    const stats = [{ id: "t", label: "Trips", value: "1", unit: "on road", href: "/t" }];
    const { rerender } = render(<StatTiles stats={stats} />);
    expect(screen.getByRole("link", { name: /Trips\s*1\s*on road/ })).toBeInTheDocument();
    rerender(<StatTiles stats={stats} loading />);
    expect(screen.queryByText("on road")).toBeNull();
    expect(screen.getByText("Trips")).toBeInTheDocument();
  });
});

describe("HeroHeader", () => {
  it("has the title as the page heading and the brand, actions and children", () => {
    render(
      <>
        <HeroHeader overlap brand={<HeroBrand name="SS Logistics" subtitle="Sri Srinivasa" />} actions={<button type="button">Bell</button>} eyebrow="Tue, 8 Dec" title="Good afternoon">
          <SearchLauncher placeholder="Search trips" href="/search" />
        </HeroHeader>
        <HeroOverlap>card</HeroOverlap>
      </>,
    );
    expect(screen.getByRole("heading", { level: 1, name: "Good afternoon" })).toBeInTheDocument();
    expect(screen.getByText("SS Logistics")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Search trips" })).toHaveAttribute("href", "/search");
    expect(styleOf(screen.getByRole("banner"))["background-color"]).toBe("var(--m-hero-bg)");
  });
});

describe("SearchLauncher", () => {
  it("is a button without href", () => {
    const onClick = vi.fn();
    render(<SearchLauncher placeholder="Search drivers" onClick={onClick} />);
    fireEvent.click(screen.getByRole("button", { name: "Search drivers" }));
    expect(onClick).toHaveBeenCalledOnce();
  });
});

describe("SummaryCard", () => {
  it("shows the figure, the stats and the overdue line", () => {
    render(
      <SummaryCard
        label="Loans left to pay"
        value="₹55,39,150"
        stats={[{ id: "a", label: "Monthly EMI", value: "₹1,67,300" }]}
        alert="1 EMI overdue · ₹41,300"
      />,
    );
    expect(screen.getByText("₹55,39,150")).toBeInTheDocument();
    expect(screen.getByText("Monthly EMI")).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("1 EMI overdue");
    expect(styleOf(screen.getByText("₹55,39,150"))["white-space"]).toBe("nowrap");
  });

  it("hides the alert while loading", () => {
    render(<SummaryCard label="x" value="1" alert="late" loading />);
    expect(screen.queryByRole("status")).toBeNull();
  });
});

describe("IconTile", () => {
  it("draws initials and reads the tone's tint", () => {
    render(<IconTile initials="Hansi T" tone="violet" data-testid="t" />);
    expect(screen.getByText("HT")).toBeInTheDocument();
    expect(styleOf(screen.getByTestId("t"))["background-color"]).toBe("var(--violet-subtle)");
  });
});
