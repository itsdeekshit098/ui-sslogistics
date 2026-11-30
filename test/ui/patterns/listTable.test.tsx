// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach, beforeAll } from "vitest";
import { render, screen, fireEvent, cleanup, within } from "@testing-library/react";
vi.mock("@ui/hooks/useIsMobile", () => ({ useIsMobile: () => false }));
import { ListTable } from "@ui/patterns/enterpriseTable";
import { EnterpriseTable, type EnterpriseColumn } from "@ui/patterns/enterpriseTable";

interface Row {
  id: number;
  name: string;
  km: number;
}
const DATA: Row[] = [
  { id: 1, name: "TN-01", km: 120 },
  { id: 2, name: "TN-02", km: 80 },
];

beforeAll(() => {
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});
afterEach(cleanup);

describe("ListTable (DataTable props on the grid)", () => {
  const columns = [
    { key: "name", header: "Vehicle", cell: (r: Row) => r.name, sortable: true },
    { key: "km", header: "Distance", cell: (r: Row, i: number) => `${r.km} km #${i}`, align: "right" as const, width: "8rem" },
  ];

  it("draws each column's cell with the row and its index", () => {
    render(<ListTable<Row> caption="Fleet" columns={columns} data={DATA} rowKey={(r) => r.id} />);
    expect(screen.getByRole("grid", { name: "Fleet" })).toBeTruthy();
    expect(screen.getByText("120 km #0")).toBeTruthy();
    expect(screen.getByText("80 km #1")).toBeTruthy();
    expect(screen.getByRole("columnheader", { name: "Distance" }).getAttribute("data-col-id")).toBe("km");
  });

  it("is not sortable unless the caller handles sorting", () => {
    render(<ListTable<Row> caption="Fleet" columns={columns} data={DATA} rowKey={(r) => r.id} />);
    expect(screen.queryByRole("button", { name: /Vehicle/ })).toBeNull();
  });

  it("reports a sort through onSort and shows the caller's sortState", () => {
    const onSort = vi.fn();
    render(
      <ListTable<Row>
        caption="Fleet"
        columns={columns}
        data={DATA}
        rowKey={(r) => r.id}
        sortState={{ key: "name", direction: "asc" }}
        onSort={onSort}
      />,
    );
    expect(screen.getByRole("columnheader", { name: /Vehicle/ }).getAttribute("aria-sort")).toBe("ascending");
    fireEvent.click(screen.getByRole("button", { name: /Vehicle/ }));
    expect(onSort).toHaveBeenCalledWith("name", "desc");
  });

  it("opens a row on click, but not when a row action is clicked", () => {
    const onRowClick = vi.fn();
    const onEdit = vi.fn();
    render(
      <ListTable<Row>
        caption="Fleet"
        columns={columns}
        data={DATA}
        rowKey={(r) => r.id}
        onRowClick={onRowClick}
        rowActions={[{ key: "edit", label: "Edit", onClick: onEdit, hidden: (r) => r.id === 2 }]}
      />,
    );
    expect(screen.getByRole("columnheader", { name: "Actions" })).toBeTruthy();
    expect(screen.getAllByRole("button", { name: "Edit" })).toHaveLength(1);
    fireEvent.click(screen.getByRole("button", { name: "Edit" }));
    expect(onEdit).toHaveBeenCalledWith(DATA[0]);
    expect(onRowClick).not.toHaveBeenCalled();
    fireEvent.click(screen.getByText("TN-02"));
    expect(onRowClick).toHaveBeenCalledWith(DATA[1]);
  });

  it("shows the empty message and the loading state", () => {
    const { rerender } = render(<ListTable<Row> caption="Fleet" columns={columns} data={[]} rowKey={(r) => r.id} emptyMessage="No vehicles" />);
    expect(screen.getByText("No vehicles")).toBeTruthy();
    rerender(<ListTable<Row> caption="Fleet" columns={columns} data={[]} rowKey={(r) => r.id} loading />);
    expect(screen.getByRole("grid").getAttribute("aria-busy")).toBe("true");
  });

  it("hides the actions when showActions is false", () => {
    render(<ListTable<Row> caption="Fleet" columns={columns} data={DATA} rowKey={(r) => r.id} showActions={false} rowActions={[{ key: "edit", label: "Edit", onClick: () => {} }]} />);
    expect(screen.queryByRole("button", { name: "Edit" })).toBeNull();
  });

  it("pins a column marked `pin` and moves it to the front", () => {
    const pinned = [columns[0], { ...columns[1], pin: "left" as const }];
    render(<ListTable<Row> caption="Fleet" columns={pinned} data={DATA} rowKey={(r) => r.id} enterprise={{ fit: false }} />);
    expect(screen.getAllByRole("columnheader").map((h) => h.getAttribute("data-col-id"))).toEqual(["km", "name"]);
  });

  it("passes grid-only props through `enterprise`", () => {
    render(<ListTable<Row> caption="Fleet" columns={columns} data={DATA} rowKey={(r) => r.id} enterprise={{ selection: "multi" }} />);
    expect(screen.getAllByRole("checkbox").length).toBe(3);
  });
});

describe("EnterpriseTable row actions", () => {
  const cols: EnterpriseColumn<Row>[] = [{ id: "name", header: "Vehicle", accessor: "name" }];
  it("pins an actions column at the right and ignores mobile-only actions", () => {
    render(
      <EnterpriseTable<Row>
        caption="Fleet"
        data={DATA}
        columns={cols}
        rowActions={[
          { key: "edit", label: "Edit", onClick: () => {} },
          { key: "more", label: "More", onClick: () => {}, mobileOnly: true },
        ]}
      />,
    );
    const headers = screen.getAllByRole("columnheader");
    expect(headers[headers.length - 1].textContent).toBe("Actions");
    const row = screen.getAllByRole("row")[1];
    expect(within(row).queryByRole("button", { name: "More" })).toBeNull();
  });
});
