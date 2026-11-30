// @vitest-environment jsdom
import { useState } from "react";
import { describe, it, expect, vi, afterEach, beforeAll } from "vitest";
import { render, screen, fireEvent, cleanup, within, waitFor, act } from "@testing-library/react";
import { css } from "styled-components";
import { styleOf } from "@test/uiStyles";
import {
  EnterpriseTable,
  computeSpans,
  defaultCompare,
  moveItem,
  type EnterpriseColumn,
  type EnterpriseTableProps,
} from "@ui/patterns/enterpriseTable";

interface Vehicle {
  id: number;
  name: string;
  city: string;
  status: "Active" | "Idle" | "Service";
  km: number | null;
  children?: Vehicle[];
}

const DATA: Vehicle[] = [
  { id: 1, name: "TN-01", city: "Chennai", status: "Active", km: 120 },
  { id: 2, name: "TN-02", city: "Penukonda", status: "Idle", km: 9 },
  { id: 3, name: "TN-10", city: "Chennai", status: "Service", km: null },
  { id: 4, name: "TN-03", city: "Hosur", status: "Active", km: 45 },
];

const COLUMNS: EnterpriseColumn<Vehicle>[] = [
  { id: "name", header: "Vehicle", accessor: "name" },
  { id: "city", header: "City", accessor: "city" },
  { id: "status", header: "Status", accessor: "status" },
  { id: "km", header: "Distance", accessor: "km", align: "right", tabular: true },
];

function renderTable(props: Partial<EnterpriseTableProps<Vehicle>> = {}) {
  return render(<EnterpriseTable<Vehicle> caption="Fleet" data={DATA} columns={COLUMNS} {...props} />);
}

const bodyRows = () => screen.getAllByRole("row").slice(1);
const names = () =>
  screen
    .getAllByRole("row")
    .slice(1)
    .map((r) => within(r).queryAllByRole("gridcell")[0]?.textContent);
const header = (name: string) => screen.getByRole("columnheader", { name: new RegExp(`^${name}`) });

beforeAll(() => {
  // jsdom lacks these; the library's popovers and the Radix select need them.
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
  window.matchMedia ??= ((query: string) => ({
    matches: false,
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
    onchange: null,
  })) as typeof window.matchMedia;
  Element.prototype.scrollIntoView ??= () => {};
  Element.prototype.hasPointerCapture ??= () => false;
});

afterEach(cleanup);

describe("EnterpriseTable — structure", () => {
  it("is an ARIA grid named by its caption, with a header row and a row per record", () => {
    renderTable();
    const grid = screen.getByRole("grid", { name: "Fleet" });
    expect(grid).toHaveAttribute("aria-rowcount", "5");
    expect(grid).toHaveAttribute("aria-colcount", "4");
    expect(screen.getAllByRole("columnheader")).toHaveLength(4);
    expect(bodyRows()).toHaveLength(4);
    expect(screen.getByText("Penukonda")).toBeInTheDocument();
  });

  it("uses the accessor for plain text and `cell` for custom content", () => {
    renderTable({
      columns: [
        { id: "name", header: "Vehicle", accessor: "name", cell: ({ value, row }) => <b>{`${value}#${row.id}`}</b> },
        { id: "km", header: "Distance", accessor: (r) => (r.km ?? 0) * 2 },
      ],
    });
    expect(screen.getByText("TN-01#1").tagName).toBe("B");
    expect(screen.getByText("240")).toBeInTheDocument();
  });

  it("shows nothing for an empty value and an empty state when there are no rows", () => {
    const { rerender } = renderTable();
    expect(within(bodyRows()[2]).getAllByRole("gridcell")[3]).toHaveTextContent("");
    rerender(<EnterpriseTable<Vehicle> caption="Fleet" data={[]} columns={COLUMNS} />);
    expect(screen.getByText("No results")).toBeInTheDocument();
    rerender(<EnterpriseTable<Vehicle> caption="Fleet" data={[]} columns={COLUMNS} empty={<p>Add a vehicle</p>} />);
    expect(screen.getByText("Add a vehicle")).toBeInTheDocument();
  });

  it("shows skeleton rows (hidden from assistive technology) while loading, and an error in place of rows", () => {
    const { rerender } = renderTable({ loading: true });
    expect(screen.getByRole("grid")).toHaveAttribute("aria-busy", "true");
    expect(screen.getAllByRole("row", { hidden: true }).filter((r) => r.getAttribute("aria-hidden") === "true").length).toBeGreaterThan(0);
    rerender(<EnterpriseTable<Vehicle> caption="Fleet" data={DATA} columns={COLUMNS} error={<span>Could not load</span>} />);
    expect(screen.getByText("Could not load")).toBeInTheDocument();
    expect(screen.queryByText("TN-01")).not.toBeInTheDocument();
  });

  it("calls onRowClick for a click on a row, but not for a click on a control inside it", () => {
    const onRowClick = vi.fn();
    renderTable({ onRowClick, selection: "multi" });
    fireEvent.click(screen.getByText("TN-02"));
    expect(onRowClick).toHaveBeenCalledWith(DATA[1]);
    onRowClick.mockClear();
    fireEvent.click(screen.getByLabelText("Select row 1"));
    expect(onRowClick).not.toHaveBeenCalled();
  });

  it("takes extra rules for a row as a css fragment", () => {
    renderTable({ rowCss: (row) => (row.status === "Idle" ? css`opacity: 0.5;` : undefined) });
    const idle = bodyRows()[1];
    expect(getComputedStyle(idle).opacity).toBe("0.5");
    expect(getComputedStyle(bodyRows()[0]).opacity).not.toBe("0.5");
  });
});

describe("EnterpriseTable — sorting", () => {
  it("cycles ascending, descending, then back to the data order", () => {
    renderTable();
    const sort = within(header("Vehicle")).getByRole("button");
    fireEvent.click(sort);
    expect(header("Vehicle")).toHaveAttribute("aria-sort", "ascending");
    expect(names()).toEqual(["TN-01", "TN-02", "TN-03", "TN-10"]);
    fireEvent.click(sort);
    expect(header("Vehicle")).toHaveAttribute("aria-sort", "descending");
    expect(names()).toEqual(["TN-10", "TN-03", "TN-02", "TN-01"]);
    fireEvent.click(sort);
    expect(header("Vehicle")).toHaveAttribute("aria-sort", "none");
    expect(names()).toEqual(["TN-01", "TN-02", "TN-10", "TN-03"]);
  });

  it("sorts numbers as numbers and puts empty values last in both directions", () => {
    renderTable();
    const sort = within(header("Distance")).getByRole("button");
    fireEvent.click(sort);
    expect(names()).toEqual(["TN-02", "TN-03", "TN-01", "TN-10"]);
    fireEvent.click(sort);
    expect(names()[0]).toBe("TN-01");
    expect(names()[3]).toBe("TN-10");
  });

  it("does not offer sorting on a column without an accessor, or when sortable is false", () => {
    renderTable({
      columns: [
        { id: "name", header: "Vehicle", accessor: "name", sortable: false },
        { id: "actions", header: "Actions", cell: () => "…" },
      ],
    });
    expect(within(header("Vehicle")).queryByRole("button")).toBeNull();
    expect(within(header("Actions")).queryByRole("button")).toBeNull();
    expect(header("Vehicle")).not.toHaveAttribute("aria-sort");
  });

  it("uses a custom comparator", () => {
    renderTable({
      columns: [{ id: "city", header: "City", accessor: "city", sortFn: (a, b) => a.city.length - b.city.length }, COLUMNS[0]],
    });
    fireEvent.click(within(header("City")).getByRole("button"));
    expect(screen.getAllByRole("row")[1]).toHaveTextContent("Hosur");
    expect(screen.getAllByRole("row")[4]).toHaveTextContent("Penukonda");
  });

  it("sorts by several columns with Shift and numbers them", () => {
    renderTable();
    fireEvent.click(within(header("City")).getByRole("button"));
    fireEvent.click(within(header("Vehicle")).getByRole("button"), { shiftKey: true });
    expect(names()).toEqual(["TN-01", "TN-10", "TN-03", "TN-02"]);
    expect(within(header("City")).getByText("1")).toBeInTheDocument();
    expect(within(header("Vehicle")).getByText("2")).toBeInTheDocument();
  });

  it("only reports the sort when manualSorting is on (the server orders the rows)", () => {
    const onSortingChange = vi.fn();
    renderTable({ manualSorting: true, onSortingChange });
    fireEvent.click(within(header("Vehicle")).getByRole("button"));
    expect(onSortingChange).toHaveBeenCalledWith([{ id: "name", desc: false }]);
    expect(names()).toEqual(["TN-01", "TN-02", "TN-10", "TN-03"]);
  });

  it("starts from defaultSorting and follows a controlled sorting", () => {
    const { rerender } = renderTable({ defaultSorting: [{ id: "name", desc: true }] });
    expect(names()[0]).toBe("TN-10");
    rerender(
      <EnterpriseTable<Vehicle> caption="Fleet" data={DATA} columns={COLUMNS} sorting={[{ id: "km", desc: false }]} onSortingChange={() => {}} />,
    );
    expect(names()[0]).toBe("TN-02");
  });
});

describe("EnterpriseTable — filtering", () => {
  const filtered: EnterpriseColumn<Vehicle>[] = [
    COLUMNS[0],
    { ...COLUMNS[1], filter: { type: "text" } },
    {
      ...COLUMNS[2],
      filter: { type: "select", options: ["Active", "Idle", "Service"].map((v) => ({ value: v, label: v })) },
    },
  ];

  it("filters by a text contained in the column", () => {
    renderTable({ columns: filtered });
    fireEvent.click(screen.getByRole("button", { name: "Filter City" }));
    fireEvent.change(screen.getByLabelText("City contains"), { target: { value: "chen" } });
    expect(names()).toEqual(["TN-01", "TN-10"]);
    expect(screen.getByRole("button", { name: "Filter City" })).toHaveAttribute("aria-expanded", "true");
  });

  it("filters by a choice, and clears", () => {
    renderTable({ columns: filtered });
    fireEvent.click(screen.getByRole("button", { name: "Filter Status" }));
    fireEvent.click(screen.getByRole("button", { name: "Idle" }));
    expect(names()).toEqual(["TN-02"]);
    fireEvent.click(screen.getByRole("button", { name: "Clear" }));
    expect(names()).toHaveLength(4);
  });

  it("says nothing matches when a filter leaves no rows", () => {
    renderTable({ columns: filtered });
    fireEvent.click(screen.getByRole("button", { name: "Filter City" }));
    fireEvent.change(screen.getByLabelText("City contains"), { target: { value: "zzz" } });
    expect(screen.getByText("Nothing matches the current filters.")).toBeInTheDocument();
  });

  it("only reports the filter when manualFiltering is on", () => {
    const onColumnFiltersChange = vi.fn();
    renderTable({ columns: filtered, manualFiltering: true, onColumnFiltersChange });
    fireEvent.click(screen.getByRole("button", { name: "Filter City" }));
    fireEvent.change(screen.getByLabelText("City contains"), { target: { value: "x" } });
    expect(onColumnFiltersChange).toHaveBeenCalledWith([{ id: "city", value: "x" }]);
    expect(names()).toHaveLength(4);
  });
});

describe("EnterpriseTable — selection", () => {
  it("selects rows with their checkboxes and shows the bulk bar with the selected records", () => {
    const bulk = vi.fn((rows: Vehicle[], clear: () => void) => (
      <button onClick={clear}>{`Delete ${rows.length}`}</button>
    ));
    renderTable({ selection: "multi", bulkActions: bulk });
    expect(screen.queryByRole("region", { name: "Bulk actions" })).toBeNull();
    fireEvent.click(screen.getByLabelText("Select row 1"));
    fireEvent.click(screen.getByLabelText("Select row 3"));
    const bar = screen.getByRole("region", { name: "Bulk actions" });
    expect(within(bar).getByText("2 selected")).toBeInTheDocument();
    expect(bulk).toHaveBeenLastCalledWith([DATA[0], DATA[2]], expect.any(Function));
    expect(bodyRows()[0]).toHaveAttribute("aria-selected", "true");
    fireEvent.click(within(bar).getByRole("button", { name: "Delete 2" }));
    expect(screen.queryByRole("region", { name: "Bulk actions" })).toBeNull();
  });

  it("selects every row on the page from the header, with a mixed state in between", () => {
    renderTable({ selection: "multi" });
    const all = screen.getByLabelText("Select all rows on this page") as HTMLInputElement;
    fireEvent.click(screen.getByLabelText("Select row 2"));
    expect(all.checked).toBe(false);
    fireEvent.click(all);
    expect(screen.getByText("4 selected")).toBeInTheDocument();
    fireEvent.click(all);
    expect(screen.queryByText(/selected/)).toBeNull();
  });

  it("selects a range with Shift", () => {
    renderTable({ selection: "multi" });
    fireEvent.click(screen.getByLabelText("Select row 1"));
    fireEvent.click(screen.getByLabelText("Select row 4"), { shiftKey: true });
    expect(screen.getByText("4 selected")).toBeInTheDocument();
  });

  it("keeps one row selected at a time in single mode and draws no select-all box", () => {
    renderTable({ selection: "single" });
    expect(screen.queryByLabelText("Select all rows on this page")).toBeNull();
    fireEvent.click(screen.getByLabelText("Select row 1"));
    fireEvent.click(screen.getByLabelText("Select row 2"));
    expect(screen.getByText("1 selected")).toBeInTheDocument();
    expect(bodyRows()[0]).toHaveAttribute("aria-selected", "false");
    expect(bodyRows()[1]).toHaveAttribute("aria-selected", "true");
  });

  it("disables the box of a row that cannot be selected", () => {
    renderTable({ selection: "multi", isRowSelectable: (r) => r.status !== "Service" });
    expect(screen.getByLabelText("Select row 3")).toBeDisabled();
    fireEvent.click(screen.getByLabelText("Select all rows on this page"));
    expect(screen.getByText("3 selected")).toBeInTheDocument();
  });

  it("follows a controlled selection and reports changes", () => {
    const onRowSelectionChange = vi.fn();
    renderTable({ selection: "multi", rowSelection: { "2": true }, onRowSelectionChange });
    expect(screen.getByText("1 selected")).toBeInTheDocument();
    fireEvent.click(screen.getByLabelText("Select row 1"));
    expect(onRowSelectionChange).toHaveBeenCalledWith({ "2": true, "1": true });
  });

  it("toggles the focused row with Space and selects all with Ctrl+A", () => {
    renderTable({ selection: "multi" });
    const cell = within(bodyRows()[1]).getAllByRole("gridcell")[1];
    cell.focus();
    fireEvent.keyDown(cell, { key: " " });
    expect(bodyRows()[1]).toHaveAttribute("aria-selected", "true");
    fireEvent.keyDown(cell, { key: "a", ctrlKey: true });
    expect(screen.getByText("4 selected")).toBeInTheDocument();
  });
});

describe("EnterpriseTable — expansion and nested rows", () => {
  it("opens a detail panel under a row and closes it again", () => {
    renderTable({ renderExpanded: (row) => <p>{`Details of ${row.name}`}</p> });
    expect(screen.queryByText("Details of TN-01")).toBeNull();
    const toggle = within(bodyRows()[0]).getByRole("button", { name: "Expand row" });
    fireEvent.click(toggle);
    expect(screen.getByText("Details of TN-01")).toBeInTheDocument();
    expect(bodyRows()[0]).toHaveAttribute("aria-expanded", "true");
    fireEvent.click(within(bodyRows()[0]).getByRole("button", { name: "Collapse row" }));
    expect(screen.queryByText("Details of TN-01")).toBeNull();
  });

  it("can hold another table in the panel", () => {
    renderTable({
      renderExpanded: (row) => (
        <EnterpriseTable<Vehicle> caption={`Trips of ${row.name}`} data={[DATA[1]]} columns={[COLUMNS[0]]} columnMenu={false} />
      ),
    });
    fireEvent.click(within(bodyRows()[0]).getByRole("button", { name: "Expand row" }));
    expect(screen.getByRole("grid", { name: "Trips of TN-01" })).toBeInTheDocument();
  });

  it("shows child rows indented under their parent", () => {
    const tree: Vehicle[] = [{ ...DATA[0], children: [{ ...DATA[1], id: 11 }] }, DATA[3]];
    renderTable({ data: tree, getSubRows: (r) => r.children });
    expect(bodyRows()).toHaveLength(2);
    fireEvent.click(within(bodyRows()[0]).getByRole("button", { name: "Expand row" }));
    expect(bodyRows()).toHaveLength(3);
    expect(bodyRows()[1]).toHaveAttribute("aria-level", "2");
    expect(bodyRows()[2]).not.toHaveAttribute("aria-level");
    expect(within(bodyRows()[2]).queryByRole("button", { name: /Expand/ })).toBeNull();
  });

  it("starts expanded when asked", () => {
    renderTable({ renderExpanded: () => <p>open</p>, defaultExpanded: { "1": true } });
    expect(screen.getAllByText("open")).toHaveLength(1);
  });
});

describe("EnterpriseTable — pagination", () => {
  const many: Vehicle[] = Array.from({ length: 25 }, (_, i) => ({
    id: i + 1,
    name: `V-${String(i + 1).padStart(2, "0")}`,
    city: "Chennai",
    status: "Active",
    km: i,
  }));

  it("slices the data itself in the browser and moves between pages", () => {
    renderTable({ data: many, pagination: { pageSize: 10 } });
    expect(bodyRows()).toHaveLength(10);
    expect(screen.getByText("Showing 1–10 of 25")).toBeInTheDocument();
    expect(screen.getByText("Page 1 of 3")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Previous page" })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Next page" }));
    expect(screen.getByText("Showing 11–20 of 25")).toBeInTheDocument();
    expect(names()[0]).toBe("V-11");
    fireEvent.click(screen.getByRole("button", { name: "Last page" }));
    expect(bodyRows()).toHaveLength(5);
    expect(screen.getByRole("button", { name: "Next page" })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "First page" }));
    expect(names()[0]).toBe("V-01");
  });

  it("numbers rows with their position in the whole set", () => {
    renderTable({ data: many, pagination: { pageSize: 10 } });
    fireEvent.click(screen.getByRole("button", { name: "Next page" }));
    expect(bodyRows()[0]).toHaveAttribute("aria-rowindex", "12");
    expect(screen.getByRole("grid")).toHaveAttribute("aria-rowcount", "26");
  });

  it("asks the server for page 1 when a filter changes in server mode", () => {
    const onChange = vi.fn();
    const filtered: EnterpriseColumn<Vehicle>[] = [{ ...COLUMNS[0], filter: { type: "text" } }, ...COLUMNS.slice(1)];
    renderTable({
      columns: filtered,
      data: many.slice(0, 10),
      manualFiltering: true,
      pagination: { mode: "server", page: 5, pageSize: 10, total: 95, onChange },
    });
    fireEvent.click(screen.getByRole("button", { name: "Filter Vehicle" }));
    fireEvent.change(screen.getByLabelText("Vehicle contains"), { target: { value: "x" } });
    expect(onChange).toHaveBeenLastCalledWith({ page: 1, pageSize: 10 });
  });

  it("leaves paging to the server in server mode and reports the request", () => {
    const onChange = vi.fn();
    renderTable({ data: many.slice(0, 10), pagination: { mode: "server", page: 2, pageSize: 10, total: 95, onChange } });
    expect(bodyRows()).toHaveLength(10);
    expect(screen.getByText("Showing 11–20 of 95")).toBeInTheDocument();
    expect(screen.getByText("Page 2 of 10")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Next page" }));
    expect(onChange).toHaveBeenCalledWith({ page: 3, pageSize: 10 });
    fireEvent.click(screen.getByRole("button", { name: "Last page" }));
    expect(onChange).toHaveBeenLastCalledWith({ page: 10, pageSize: 10 });
  });

  it("goes back to the first page when a filter changes", async () => {
    renderTable({
      data: many,
      columns: [COLUMNS[0], { ...COLUMNS[1], filter: { type: "text" } }],
      pagination: { pageSize: 10 },
    });
    fireEvent.click(screen.getByRole("button", { name: "Next page" }));
    expect(screen.getByText("Page 2 of 3")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Filter City" }));
    fireEvent.change(screen.getByLabelText("City contains"), { target: { value: "chen" } });
    await waitFor(() => expect(screen.getByText("Page 1 of 3")).toBeInTheDocument());
  });

  it("steps back when the current page no longer exists", async () => {
    const { rerender } = renderTable({ data: many, pagination: { pageSize: 10 } });
    fireEvent.click(screen.getByRole("button", { name: "Last page" }));
    expect(screen.getByText("Page 3 of 3")).toBeInTheDocument();
    rerender(<EnterpriseTable<Vehicle> caption="Fleet" data={many.slice(0, 12)} columns={COLUMNS} pagination={{ pageSize: 10 }} />);
    await waitFor(() => expect(screen.getByText("Page 2 of 2")).toBeInTheDocument());
  });

  it("says there are no rows rather than 'Showing 0–0'", () => {
    renderTable({ data: [], pagination: { pageSize: 10 } });
    expect(screen.getByText("No rows")).toBeInTheDocument();
  });
});

describe("EnterpriseTable — columns", () => {
  it("hides and shows columns from the Columns menu, never hiding the last one", () => {
    renderTable({ columns: COLUMNS.slice(0, 2) });
    fireEvent.click(screen.getByTestId("enterprise-table-columns-button"));
    fireEvent.click(screen.getByRole("checkbox", { name: "City" }));
    expect(screen.queryByRole("columnheader", { name: /City/ })).toBeNull();
    expect(screen.getByRole("checkbox", { name: "Vehicle" })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Reset" }));
    expect(screen.getByRole("columnheader", { name: /City/ })).toBeInTheDocument();
  });

  it("starts with defaultHidden columns hidden, and leaves non-hideable ones out of the menu", () => {
    renderTable({
      columns: [COLUMNS[0], { ...COLUMNS[1], defaultHidden: true }, { ...COLUMNS[2], hideable: false }],
    });
    expect(screen.queryByRole("columnheader", { name: /City/ })).toBeNull();
    fireEvent.click(screen.getByTestId("enterprise-table-columns-button"));
    expect(screen.queryByRole("checkbox", { name: "Status" })).toBeNull();
    expect(screen.getByRole("checkbox", { name: "City" })).not.toBeChecked();
  });

  it("omits the menu when columnMenu is false", () => {
    renderTable({ columnMenu: false });
    expect(screen.queryByTestId("enterprise-table-columns-button")).toBeNull();
  });

  it("pins columns with the right sticky offsets, counting the select box", () => {
    renderTable({
      selection: "multi",
      columns: [
        { id: "name", header: "Vehicle", accessor: "name", pin: "left", size: 120 },
        { id: "city", header: "City", accessor: "city" },
        { id: "km", header: "Distance", accessor: "km", pin: "right", size: 100 },
      ],
    });
    const left = header("Vehicle");
    const right = header("Distance");
    expect(styleOf(left).position).toBe("sticky");
    expect(left.style.getPropertyValue("--et-offset")).toBe("44px");
    expect(right.style.getPropertyValue("--et-offset")).toBe("0px");
    expect(left.style.width).toBe("120px");
    // The select column comes first and sticks at 0.
    expect(screen.getAllByRole("columnheader")[0].style.getPropertyValue("--et-offset")).toBe("0px");
    expect(screen.getAllByRole("columnheader").map((h) => h.textContent)).toEqual(["", "Vehicle", "City", "Distance"]);
  });

  it("resizes a column with the arrow keys within its limits", () => {
    renderTable({ resizable: true, columns: [{ ...COLUMNS[0], size: 200, minSize: 180, maxSize: 230 }, COLUMNS[1]] });
    const handle = screen.getByRole("separator", { name: "Resize Vehicle" });
    expect(handle).toHaveAttribute("aria-valuenow", "200");
    fireEvent.keyDown(handle, { key: "ArrowRight" });
    expect(handle).toHaveAttribute("aria-valuenow", "210");
    fireEvent.keyDown(handle, { key: "ArrowRight", shiftKey: true });
    expect(handle).toHaveAttribute("aria-valuenow", "230");
    fireEvent.keyDown(handle, { key: "ArrowLeft", shiftKey: true });
    fireEvent.keyDown(handle, { key: "ArrowLeft", shiftKey: true });
    expect(handle).toHaveAttribute("aria-valuenow", "180");
    expect(header("Vehicle").style.width).toBe("180px");
    fireEvent.doubleClick(handle);
    expect(handle).toHaveAttribute("aria-valuenow", "200");
  });

  it("offers a resize handle only on resizable columns", () => {
    renderTable({ resizable: true, columns: [{ ...COLUMNS[0], resizable: false }, COLUMNS[1]] });
    expect(screen.queryByRole("separator", { name: "Resize Vehicle" })).toBeNull();
    expect(screen.getByRole("separator", { name: "Resize City" })).toBeInTheDocument();
    cleanup();
    renderTable();
    expect(screen.queryByRole("separator")).toBeNull();
  });

  it("moves a column with Alt+arrow on its header and by dragging it", () => {
    const onColumnOrderChange = vi.fn();
    renderTable({ reorderableColumns: true, onColumnOrderChange });
    const nameHeader = header("Vehicle");
    nameHeader.focus();
    fireEvent.keyDown(nameHeader, { key: "ArrowRight", altKey: true });
    expect(screen.getAllByRole("columnheader").map((h) => h.textContent)).toEqual(["City", "Vehicle", "Status", "Distance"]);
    expect(screen.getByRole("status")).toHaveTextContent("Vehicle moved to position 2 of 4");

    const dt = { setData: vi.fn(), effectAllowed: "" };
    fireEvent.dragStart(header("Distance"), { dataTransfer: dt });
    fireEvent.dragOver(header("City"), { dataTransfer: dt });
    fireEvent.drop(header("City"), { dataTransfer: dt });
    expect(screen.getAllByRole("columnheader").map((h) => h.textContent)).toEqual(["Distance", "City", "Vehicle", "Status"]);
  });

  it("does not let pinned or fixed columns be moved", () => {
    renderTable({ reorderableColumns: true, selection: "multi", columns: [{ ...COLUMNS[0], pin: "left" }, COLUMNS[1], COLUMNS[2]] });
    expect(header("Vehicle")).not.toHaveAttribute("draggable");
    expect(header("City")).toHaveAttribute("draggable", "true");
    const cityHeader = header("City");
    cityHeader.focus();
    fireEvent.keyDown(cityHeader, { key: "ArrowLeft", altKey: true });
    expect(screen.getAllByRole("columnheader").map((h) => h.textContent)).toEqual(["", "Vehicle", "City", "Status"]);
  });
});

describe("EnterpriseTable — footer and spans", () => {
  it("draws a footer from a node or a function of the filtered rows", () => {
    renderTable({
      columns: [
        { id: "name", header: "Vehicle", accessor: "name", footer: "Total" },
        { ...COLUMNS[1], filter: { type: "text" } },
        { ...COLUMNS[3], footer: (rows) => rows.reduce((sum, r) => sum + (r.km ?? 0), 0) },
      ],
    });
    const foot = screen.getAllByRole("rowgroup").at(-1)!;
    expect(foot).toHaveTextContent("Total");
    expect(foot).toHaveTextContent("174");
    fireEvent.click(screen.getByRole("button", { name: "Filter City" }));
    fireEvent.change(screen.getByLabelText("City contains"), { target: { value: "chen" } });
    expect(foot).toHaveTextContent("120");
  });

  it("spans cells over columns and rows and leaves the covered cells out", () => {
    renderTable({
      columns: [
        { id: "city", header: "City", accessor: "city", rowSpan: (row, i, rows) => (i === 0 || rows[i - 1].city !== row.city ? rows.filter((r) => r.city === row.city).length : 1) },
        { id: "name", header: "Vehicle", accessor: "name", colSpan: (row) => (row.status === "Service" ? 2 : 1) },
        { id: "status", header: "Status", accessor: "status" },
      ],
      data: [DATA[0], DATA[2], DATA[1]],
    });
    const rows = bodyRows();
    // Chennai covers rows 1 and 2 → row 2 has no city cell.
    expect(within(rows[0]).getAllByRole("gridcell")[0]).toHaveAttribute("rowspan", "2");
    // TN-10 is "Service": its vehicle cell spans two columns, so the row has that one cell and nothing else.
    expect(within(rows[1]).getAllByRole("gridcell")).toHaveLength(1);
    expect(within(rows[1]).getAllByRole("gridcell")[0]).toHaveAttribute("colspan", "2");
    expect(within(rows[1]).getAllByRole("gridcell")[0]).toHaveTextContent("TN-10");
  });
});

describe("computeSpans", () => {
  const cols = [
    { id: "a", colSpan: (row: { n: number }) => row.n, rowSpan: undefined },
    { id: "b" },
    { id: "c" },
  ];
  it("returns nothing when no column spans", () => {
    expect(computeSpans([{ n: 1 }], [{ id: "a" }, { id: "b" }]).size).toBe(0);
  });
  it("covers the following columns and cuts a span off at the edge", () => {
    const spans = computeSpans([{ n: 2 }, { n: 9 }, { n: 1 }], cols);
    expect(spans.get("0:a")).toEqual({ colSpan: 2, rowSpan: 1, hidden: false });
    expect(spans.get("0:b")).toEqual({ colSpan: 1, rowSpan: 1, hidden: true });
    expect(spans.get("1:a")).toEqual({ colSpan: 3, rowSpan: 1, hidden: false });
    expect(spans.has("2:a")).toBe(false);
  });
  it("covers the cells below a row span, and a span cannot start inside another", () => {
    const spans = computeSpans(["x", "y", "z"], [
      { id: "a", rowSpan: (_r: string, i: number) => (i === 0 ? 2 : 1) },
      { id: "b", colSpan: () => 2 },
      { id: "c" },
    ]);
    expect(spans.get("0:a")).toEqual({ colSpan: 1, rowSpan: 2, hidden: false });
    expect(spans.get("1:a")).toEqual({ colSpan: 1, rowSpan: 1, hidden: true });
    expect(spans.get("0:b")?.colSpan).toBe(2);
    expect(spans.get("0:c")?.hidden).toBe(true);
  });
  it("treats a non-positive or fractional span as 1 and an over-long rowSpan as the rows that remain", () => {
    const spans = computeSpans(["x", "y"], [{ id: "a", rowSpan: () => 9, colSpan: () => 0 }]);
    expect(spans.get("0:a")).toEqual({ colSpan: 1, rowSpan: 2, hidden: false });
  });
});

describe("EnterpriseTable — editing", () => {
  const editable = (over: Partial<NonNullable<EnterpriseColumn<Vehicle>["editable"]>> = {}): EnterpriseColumn<Vehicle>[] => [
    COLUMNS[0],
    { id: "city", header: "City", accessor: "city", editable: { type: "text", onCommit: vi.fn(), ...over } },
    { id: "km", header: "Distance", accessor: "km", editable: { type: "number", onCommit: vi.fn(), ...over } },
    {
      id: "status",
      header: "Status",
      accessor: "status",
      editable: { type: "select", options: [{ value: "Active", label: "Active" }, { value: "Idle", label: "Idle" }], onCommit: vi.fn(), ...over },
    },
  ];
  const cell = (row: number, col: number) => within(bodyRows()[row]).getAllByRole("gridcell")[col];

  it("opens a field on double-click and saves on Enter", async () => {
    const onCommit = vi.fn();
    renderTable({ columns: editable({ onCommit }) });
    fireEvent.doubleClick(cell(0, 1));
    const input = await screen.findByLabelText("Edit City");
    expect(input).toHaveValue("Chennai");
    fireEvent.change(input, { target: { value: "Madurai" } });
    fireEvent.keyDown(input, { key: "Enter" });
    await waitFor(() => expect(onCommit).toHaveBeenCalledWith(DATA[0], "Madurai"));
    await waitFor(() => expect(screen.queryByLabelText("Edit City")).toBeNull());
  });

  it("discards on Escape and does not save an unchanged value", async () => {
    const onCommit = vi.fn();
    renderTable({ columns: editable({ onCommit }) });
    fireEvent.doubleClick(cell(0, 1));
    let input = await screen.findByLabelText("Edit City");
    fireEvent.change(input, { target: { value: "Elsewhere" } });
    fireEvent.keyDown(input, { key: "Escape" });
    expect(screen.queryByLabelText("Edit City")).toBeNull();
    fireEvent.doubleClick(cell(0, 1));
    input = await screen.findByLabelText("Edit City");
    fireEvent.keyDown(input, { key: "Enter" });
    expect(onCommit).not.toHaveBeenCalled();
    expect(screen.queryByLabelText("Edit City")).toBeNull();
  });

  it("opens with Enter or F2 on a focused cell and returns focus to it afterwards", async () => {
    renderTable({ columns: editable() });
    const target = cell(1, 1);
    target.focus();
    fireEvent.keyDown(target, { key: "F2" });
    const input = await screen.findByLabelText("Edit City");
    fireEvent.keyDown(input, { key: "Escape" });
    await waitFor(() => expect(document.activeElement).toBe(cell(1, 1)));
  });

  it("keeps the field open and shows the message when a value is refused", async () => {
    const onCommit = vi.fn();
    renderTable({ columns: editable({ onCommit, validate: (v) => (String(v).length < 3 ? "Too short" : undefined) }) });
    fireEvent.doubleClick(cell(0, 1));
    const input = await screen.findByLabelText("Edit City");
    fireEvent.change(input, { target: { value: "ab" } });
    fireEvent.keyDown(input, { key: "Enter" });
    expect(await screen.findByRole("alert")).toHaveTextContent("Too short");
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(onCommit).not.toHaveBeenCalled();
    fireEvent.change(input, { target: { value: "abc" } });
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("refuses a number that is not a number", async () => {
    renderTable({ columns: editable() });
    fireEvent.doubleClick(cell(0, 2));
    const input = await screen.findByLabelText("Edit Distance");
    fireEvent.change(input, { target: { value: "" } });
    fireEvent.keyDown(input, { key: "Enter" });
    expect(await screen.findByRole("alert")).toHaveTextContent("Enter a number");
  });

  it("saves a number as a number", async () => {
    const onCommit = vi.fn();
    renderTable({ columns: editable({ onCommit }) });
    fireEvent.doubleClick(cell(0, 2));
    const input = await screen.findByLabelText("Edit Distance");
    fireEvent.change(input, { target: { value: "130.5" } });
    fireEvent.keyDown(input, { key: "Enter" });
    await waitFor(() => expect(onCommit).toHaveBeenCalledWith(DATA[0], 130.5));
  });

  it("saves a select as soon as a choice is made", async () => {
    const onCommit = vi.fn();
    renderTable({ columns: editable({ onCommit }) });
    fireEvent.doubleClick(cell(0, 3));
    const select = await screen.findByLabelText("Edit Status");
    fireEvent.change(select, { target: { value: "Idle" } });
    await waitFor(() => expect(onCommit).toHaveBeenCalledWith(DATA[0], "Idle"));
  });

  it("disables the field while a promise is pending and shows its error when it rejects", async () => {
    let reject!: (e: Error) => void;
    const onCommit = vi.fn(() => new Promise<void>((_, r) => (reject = r)));
    renderTable({ columns: editable({ onCommit }) });
    fireEvent.doubleClick(cell(0, 1));
    const input = await screen.findByLabelText("Edit City");
    fireEvent.change(input, { target: { value: "Salem" } });
    fireEvent.keyDown(input, { key: "Enter" });
    await waitFor(() => expect(input).toBeDisabled());
    await act(async () => reject(new Error("Server said no")));
    expect(await screen.findByRole("alert")).toHaveTextContent("Server said no");
    expect(input).not.toBeDisabled();
  });

  it("saves a valid change when the field loses focus", async () => {
    const onCommit = vi.fn();
    renderTable({ columns: editable({ onCommit }) });
    fireEvent.doubleClick(cell(0, 1));
    const input = await screen.findByLabelText("Edit City");
    fireEvent.change(input, { target: { value: "Trichy" } });
    fireEvent.blur(input);
    await waitFor(() => expect(onCommit).toHaveBeenCalledWith(DATA[0], "Trichy"));
  });

  it("shows plain text for a row that is not editable", () => {
    renderTable({ columns: editable({ isEditable: (r) => r.id !== 1 }) });
    fireEvent.doubleClick(cell(0, 1));
    expect(screen.queryByLabelText("Edit City")).toBeNull();
    fireEvent.doubleClick(cell(1, 1));
    expect(screen.getByLabelText("Edit City")).toBeInTheDocument();
  });
});

describe("EnterpriseTable — row order", () => {
  const dt = () => ({ setData: vi.fn(), effectAllowed: "" });

  it("steps over the row that is next on screen when the table is sorted", () => {
    const onRowReorder = vi.fn();
    renderTable({ reorderableRows: true, onRowReorder, defaultSorting: [{ id: "name", desc: true }] });
    // On screen: TN-10, TN-03, TN-02, TN-01 (data indexes 2, 3, 1, 0).
    expect(bodyRows().map((r) => within(r).getAllByRole("gridcell")[1].textContent)).toEqual(["TN-10", "TN-03", "TN-02", "TN-01"]);
    fireEvent.keyDown(screen.getAllByRole("button", { name: /Reorder row/ })[1], { key: "ArrowDown", altKey: true });
    expect(onRowReorder).toHaveBeenCalledWith(3, 1);
    expect(screen.getByRole("status")).toHaveTextContent("Row moved to position 3 of 4");
  });

  it("moves a row with Alt+arrow on its handle and announces it", () => {
    const onRowReorder = vi.fn();
    renderTable({ reorderableRows: true, onRowReorder });
    const handle = screen.getAllByRole("button", { name: /Reorder row/ })[1];
    fireEvent.keyDown(handle, { key: "ArrowDown", altKey: true });
    expect(onRowReorder).toHaveBeenCalledWith(1, 2);
    expect(screen.getByRole("status")).toHaveTextContent("Row moved to position 3 of 4");
    fireEvent.keyDown(screen.getAllByRole("button", { name: /Reorder row/ })[0], { key: "ArrowUp", altKey: true });
    expect(onRowReorder).toHaveBeenCalledTimes(1); // already first
  });

  it("moves a row by dragging its handle onto another row", () => {
    const onRowReorder = vi.fn();
    renderTable({ reorderableRows: true, onRowReorder });
    const handles = screen.getAllByRole("button", { name: /Reorder row/ });
    fireEvent.dragStart(handles[0], { dataTransfer: dt() });
    fireEvent.dragOver(bodyRows()[2], { dataTransfer: dt(), clientY: 0 });
    fireEvent.drop(bodyRows()[2], { dataTransfer: dt() });
    // dropped below row 3 (position 2), so it ends up at index 2.
    expect(onRowReorder).toHaveBeenCalledWith(0, 2);
  });

  it("does nothing when a row is dropped where it already is", () => {
    const onRowReorder = vi.fn();
    renderTable({ reorderableRows: true, onRowReorder });
    const handles = screen.getAllByRole("button", { name: /Reorder row/ });
    fireEvent.dragStart(handles[1], { dataTransfer: dt() });
    fireEvent.dragOver(bodyRows()[1], { dataTransfer: dt(), clientY: 0 });
    fireEvent.drop(bodyRows()[1], { dataTransfer: dt() });
    expect(onRowReorder).not.toHaveBeenCalled();
  });
});

describe("EnterpriseTable — keyboard", () => {
  it("has one tab stop in the grid and moves between cells with the arrow keys", () => {
    renderTable();
    const cells = screen.getAllByRole("gridcell");
    expect(cells.filter((c) => c.tabIndex === 0)).toHaveLength(0); // the header cell holds the tab stop
    expect(screen.getAllByRole("columnheader").filter((c) => c.tabIndex === 0)).toHaveLength(1);

    const first = within(bodyRows()[0]).getAllByRole("gridcell")[0];
    first.focus();
    fireEvent.keyDown(first, { key: "ArrowRight" });
    expect(document.activeElement).toBe(within(bodyRows()[0]).getAllByRole("gridcell")[1]);
    fireEvent.keyDown(document.activeElement!, { key: "ArrowDown" });
    expect(document.activeElement).toBe(within(bodyRows()[1]).getAllByRole("gridcell")[1]);
    fireEvent.keyDown(document.activeElement!, { key: "ArrowUp" });
    fireEvent.keyDown(document.activeElement!, { key: "ArrowUp" });
    expect(document.activeElement).toBe(screen.getAllByRole("columnheader")[1]);
    // Roving: the focused cell is now the tab stop.
    expect((document.activeElement as HTMLElement).tabIndex).toBe(0);
  });

  it("jumps with Home, End, Ctrl+Home, Ctrl+End and PageDown", () => {
    renderTable();
    const start = within(bodyRows()[1]).getAllByRole("gridcell")[1];
    start.focus();
    fireEvent.keyDown(start, { key: "End" });
    expect(document.activeElement).toBe(within(bodyRows()[1]).getAllByRole("gridcell")[3]);
    fireEvent.keyDown(document.activeElement!, { key: "Home" });
    expect(document.activeElement).toBe(within(bodyRows()[1]).getAllByRole("gridcell")[0]);
    fireEvent.keyDown(document.activeElement!, { key: "End", ctrlKey: true });
    expect(document.activeElement).toBe(within(bodyRows()[3]).getAllByRole("gridcell")[3]);
    fireEvent.keyDown(document.activeElement!, { key: "Home", ctrlKey: true });
    expect(document.activeElement).toBe(screen.getAllByRole("columnheader")[0]);
    fireEvent.keyDown(document.activeElement!, { key: "PageDown" });
    expect(document.activeElement).toBe(within(bodyRows()[3]).getAllByRole("gridcell")[0]);
  });

  it("stops at the edges", () => {
    renderTable();
    const first = screen.getAllByRole("columnheader")[0];
    first.focus();
    fireEvent.keyDown(first, { key: "ArrowLeft" });
    fireEvent.keyDown(first, { key: "ArrowUp" });
    expect(document.activeElement).toBe(first);
  });

  it("opens the row with Enter, and sorts from the keyboard on a header", () => {
    const onRowClick = vi.fn();
    renderTable({ onRowClick });
    const cell = within(bodyRows()[2]).getAllByRole("gridcell")[0];
    cell.focus();
    fireEvent.keyDown(cell, { key: "Enter" });
    expect(onRowClick).toHaveBeenCalledWith(DATA[2]);
    const head = header("Vehicle");
    head.focus();
    fireEvent.keyDown(head, { key: "Enter" });
    expect(head).toHaveAttribute("aria-sort", "ascending");
    fireEvent.keyDown(head, { key: " " });
    expect(head).toHaveAttribute("aria-sort", "descending");
  });

  it("ignores keys pressed inside a control in a cell", () => {
    renderTable({ selection: "multi" });
    const box = screen.getByLabelText("Select row 1");
    box.focus();
    fireEvent.keyDown(box, { key: "ArrowRight" });
    expect(document.activeElement).toBe(box);
  });

  it("skips over a cell that a span covers", () => {
    renderTable({
      columns: [
        { id: "name", header: "Vehicle", accessor: "name", colSpan: (r) => (r.id === 1 ? 2 : 1) },
        { id: "city", header: "City", accessor: "city" },
        { id: "status", header: "Status", accessor: "status" },
      ],
    });
    const first = within(bodyRows()[0]).getAllByRole("gridcell")[0];
    first.focus();
    fireEvent.keyDown(first, { key: "ArrowRight" });
    expect(document.activeElement).toBe(within(bodyRows()[0]).getAllByRole("gridcell")[1]);
    expect(document.activeElement).toHaveTextContent("Active");
  });
});

describe("EnterpriseTable — controlled use", () => {
  it("works as a controlled component for a parent that owns the rows", () => {
    function Harness() {
      const [rows, setRows] = useState(DATA);
      return (
        <EnterpriseTable<Vehicle>
          caption="Fleet"
          data={rows}
          columns={COLUMNS}
          reorderableRows
          onRowReorder={(from, to) =>
            setRows((r) => {
              const next = [...r];
              const [item] = next.splice(from, 1);
              next.splice(to, 0, item);
              return next;
            })
          }
        />
      );
    }
    render(<Harness />);
    fireEvent.keyDown(screen.getAllByRole("button", { name: /Reorder row/ })[0], { key: "ArrowDown", altKey: true });
    const second = (r: HTMLElement) => within(r).getAllByRole("gridcell")[1].textContent;
    expect(bodyRows().slice(0, 2).map(second)).toEqual(["TN-02", "TN-01"]);
  });
});

describe("helpers", () => {
  it("defaultCompare orders numbers, text with digits, dates and puts empty values last", () => {
    expect(defaultCompare(2, 10)).toBeLessThan(0);
    expect(defaultCompare("TN-2", "TN-10")).toBeLessThan(0);
    expect(defaultCompare("a", "B")).toBeLessThan(0);
    expect(defaultCompare(new Date(1), new Date(2))).toBeLessThan(0);
    expect(defaultCompare(false, true)).toBeLessThan(0);
    expect(defaultCompare(null, 1)).toBeGreaterThan(0);
    expect(defaultCompare("", "a")).toBeGreaterThan(0);
    expect(defaultCompare(undefined, null)).toBe(0);
  });
  it("moveItem returns a moved copy and clamps", () => {
    const list = ["a", "b", "c"];
    expect(moveItem(list, 0, 2)).toEqual(["b", "c", "a"]);
    expect(moveItem(list, 2, -5)).toEqual(["c", "a", "b"]);
    expect(moveItem(list, 9, 0)).toEqual(list);
    expect(list).toEqual(["a", "b", "c"]);
  });
});
