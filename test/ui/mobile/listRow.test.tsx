// @vitest-environment jsdom
import { describe, it, expect, afterEach, vi } from "vitest";
import { render, screen, cleanup, fireEvent } from "@testing-library/react";
import { ListRow, ListRowSkeleton } from "@ui/mobile/listRow";
import { Badge } from "@ui/components/badge";
import { styleOf, isInUiLayer } from "@test/uiStyles";

afterEach(cleanup);

describe("ListRow", () => {
  it("shows the title and drops blank lines, keeping at most three", () => {
    render(<ListRow title="Srinivas Goud" lines={["Medchal", "", null, "Monthly", "TS 09", "Extra"]} />);
    expect(screen.getByText("Srinivas Goud")).toBeInTheDocument();
    expect(screen.getByText("Medchal")).toBeInTheDocument();
    expect(screen.getByText("TS 09")).toBeInTheDocument();
    expect(screen.queryByText("Extra")).toBeNull();
  });

  it("colours a line by tone and clamps free text", () => {
    render(<ListRow title="t" lines={[{ content: "Overdue", tone: "danger" }, { content: "A long note", clamp: true }]} />);
    expect(styleOf(screen.getByText("Overdue")).color).toBe("var(--destructive-subtle-foreground)");
    expect(styleOf(screen.getByText("A long note"))["-webkit-line-clamp"]).toBe("2");
  });

  it("is a link with href and a button with onClick", () => {
    const onClick = vi.fn();
    const { rerender } = render(<ListRow title="Loan" href="/admin/loans/1" />);
    expect(screen.getByRole("link")).toHaveAttribute("href", "/admin/loans/1");
    rerender(<ListRow title="Loan" onClick={onClick} />);
    fireEvent.click(screen.getByRole("button"));
    expect(onClick).toHaveBeenCalledOnce();
  });

  it("is a radio button when it is one choice of a list", () => {
    const onClick = vi.fn();
    render(
      <div role="radiogroup">
        <ListRow title="Ravi" selected onClick={onClick} />
        <ListRow title="Imran" selected={false} onClick={onClick} />
      </div>,
    );
    expect(screen.getByRole("radio", { name: "Ravi" })).toBeChecked();
    fireEvent.click(screen.getByRole("radio", { name: "Imran" }));
    expect(onClick).toHaveBeenCalledOnce();
  });

  it("puts actions and the call button beside the row, never inside its link", () => {
    render(
      <ListRow
        title="EMI overdue"
        href="/admin/loans/1"
        actions={<button type="button">Pay</button>}
        callHref="tel:+919999999999"
        callLabel="Ravi"
      />,
    );
    const link = screen.getAllByRole("link")[0];
    expect(link).not.toContainElement(screen.getByRole("button", { name: "Pay" }));
    const call = screen.getByRole("link", { name: "Call Ravi" });
    expect(call).toHaveAttribute("href", "tel:+919999999999");
    expect(link).not.toContainElement(call);
  });

  it("draws nothing for an empty call link", () => {
    render(<ListRow title="x" callHref={null} />);
    expect(screen.queryByRole("link", { name: /call/i })).toBeNull();
  });

  it("takes a badge as a node or as label and variant", () => {
    const { rerender } = render(<ListRow title="x" badge={{ label: "Paid", variant: "success-subtle" }} />);
    expect(screen.getByText("Paid")).toBeInTheDocument();
    rerender(<ListRow title="x" badge={<Badge>Booked</Badge>} />);
    expect(screen.getByText("Booked")).toBeInTheDocument();
  });

  it("shows initials when there is no icon", () => {
    render(<ListRow title="Srinivas Goud" initials="Srinivas Goud" />);
    expect(screen.getByText("SG")).toBeInTheDocument();
  });

  it("stops taps when disabled", () => {
    render(<ListRow title="x" href="/a" disabled testId="row" />);
    expect(screen.queryByRole("link")).toBeNull();
    expect(screen.getByTestId("row")).toHaveAttribute("aria-disabled", "true");
  });

  it("reads its sizes and colours from the phone tokens", () => {
    render(<ListRow title="Title" amount="₹41,300" />);
    expect(isInUiLayer(screen.getByText("Title"))).toBe(true);
    expect(styleOf(screen.getByText("Title"))["font-size"]).toBe("var(--m-text-row)");
    expect(styleOf(screen.getByText("₹41,300"))["white-space"]).toBe("nowrap");
  });
});

describe("ListRow menu variant", () => {
  it("keeps the 64px row (the sheet draws no divider; checked in the e2e screenshots)", () => {
    const { container } = render(
      <>
        <ListRow variant="menu" title="Book a trip" onClick={() => {}} />
        <ListRow variant="menu" title="Add diesel fill" onClick={() => {}} />
      </>,
    );
    const main = container.querySelector("button") as HTMLElement;
    expect(styleOf(main)["min-height"]).toBe("var(--m-row-min)");
  });
});

describe("ListRowSkeleton", () => {
  it("draws a row's shape, hidden from screen readers, with one placeholder per line", () => {
    const { container } = render(<ListRowSkeleton lines={2} data-testid="row-loading" />);
    const row = screen.getByTestId("row-loading");
    expect(row).toHaveAttribute("aria-hidden", "true");
    expect(row).toHaveAttribute("data-ui", "list-row");
    expect(container.querySelectorAll("[data-ui='skeleton']")).toHaveLength(4);
  });
});
