// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach, beforeAll } from "vitest";
import { render, screen, cleanup, within, fireEvent } from "@testing-library/react";
import { styleOf } from "@test/uiStyles";
import { EnterpriseTable, type EnterpriseColumn } from "@ui/patterns/enterpriseTable";

vi.mock("@ui/hooks/useIsMobile", () => ({ useIsMobile: () => true }));

interface Row {
  id: number;
  name: string;
  city: string;
  km: number;
}
const DATA: Row[] = [{ id: 1, name: "TN-01", city: "Chennai", km: 120 }];
const COLUMNS: EnterpriseColumn<Row>[] = [
  { id: "name", header: "Vehicle", accessor: "name", pin: "left", size: 170 },
  { id: "city", header: "City", accessor: "city" },
  { id: "km", header: "Distance", accessor: "km", pin: "right", size: 120 },
];

beforeAll(() => {
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});
afterEach(cleanup);

describe("EnterpriseTable on a phone", () => {
  it("does not pin the caller's columns (they would fill the screen), but keeps the select box pinned", () => {
    render(<EnterpriseTable<Row> caption="Fleet" data={DATA} columns={COLUMNS} selection="multi" />);
    const headers = screen.getAllByRole("columnheader");
    expect(styleOf(headers[0]).position).toBe("sticky"); // the select column
    const name = screen.getByRole("columnheader", { name: /Vehicle/ });
    const km = screen.getByRole("columnheader", { name: /Distance/ });
    expect(styleOf(name).position).not.toBe("sticky");
    expect(styleOf(km).position).not.toBe("sticky");
    // The columns keep their order (right-pinned Distance stays last).
    expect(screen.getAllByRole("columnheader").map((h) => h.textContent)).toEqual(["", "Vehicle", "City", "Distance"]);
  });

  it("keeps a detail panel inside the visible width", () => {
    render(<EnterpriseTable<Row> caption="Fleet" data={DATA} columns={COLUMNS} renderExpanded={() => <p>detail</p>} defaultExpanded={{ "1": true }} />);
    const panel = screen.getByText("detail").parentElement!;
    expect(styleOf(panel).position).toBe("sticky");
    expect(styleOf(panel).left).toBe("0");
    expect(within(screen.getByRole("grid")).getByText("detail")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Collapse row" }));
    expect(screen.queryByText("detail")).toBeNull();
  });

  it("shows a plain list as cards, with the mobile roles and the actions sheet", () => {
    const onEdit = vi.fn();
    const columns: EnterpriseColumn<Row>[] = [
      { id: "name", header: "Vehicle", accessor: "name" },
      { id: "city", header: "City", accessor: "city", mobile: "subtitle" },
      { id: "km", header: "Distance", accessor: "km" },
    ];
    render(
      <EnterpriseTable<Row>
        caption="Fleet"
        data={DATA}
        columns={columns}
        rowActions={[{ key: "edit", label: "Edit", onClick: onEdit }]}
      />,
    );
    expect(screen.queryByRole("grid")).toBeNull();
    const card = screen.getByRole("listitem");
    expect(within(card).getByText("TN-01")).toBeTruthy();
    expect(within(card).getByText("Chennai")).toBeTruthy();
    expect(within(card).getByText("Distance")).toBeTruthy();
    fireEvent.click(within(card).getByRole("button", { name: "Actions" }));
    fireEvent.click(screen.getByRole("menuitem", { name: /Edit/ }));
    expect(onEdit).toHaveBeenCalledWith(DATA[0]);
  });

  it("keeps the grid on a phone when the table selects rows", () => {
    render(<EnterpriseTable<Row> caption="Fleet" data={DATA} columns={COLUMNS} selection="multi" />);
    expect(screen.getByRole("grid")).toBeTruthy();
  });
});
