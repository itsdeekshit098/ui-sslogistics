// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CopyButton } from "@ui/components/copyButton";
import { NameLink, TwoLine } from "@ui/components/twoLine";
import { ListCard, ListFoot, ListPager } from "@ui/patterns/listCard";
import { FactList, FactRow, FigureBar, FigureBox, RecordBox } from "@ui/patterns/recordParts";
import { RowMenu } from "@ui/patterns/rowMenu";

afterEach(cleanup);
vi.stubGlobal("matchMedia", (query: string) => ({ matches: false, media: query, addEventListener: () => {}, removeEventListener: () => {} }));

describe("desktop list parts", () => {
  it("shows page buttons only for a list longer than the smallest page", () => {
    const { rerender } = render(<ListCard><ListPager total={10}>pages</ListPager><ListFoot>Foot</ListFoot></ListCard>);
    expect(screen.queryByText("pages")).toBeNull();
    expect(screen.getByText("Foot")).toBeInTheDocument();
    rerender(<ListCard><ListPager total={11}>pages</ListPager></ListCard>);
    expect(screen.getByText("pages")).toBeInTheDocument();
  });

  it("opens a row's menu, leaves out items that are not allowed, and names the row", async () => {
    const edit = vi.fn();
    render(<RowMenu name="Ravi Kumar" items={[{ key: "edit", label: "Edit details", onSelect: edit }, false]} />);
    fireEvent.click(screen.getByRole("button", { name: /Ravi Kumar/ }));
    const items = await screen.findAllByRole("menuitem");
    expect(items).toHaveLength(1);
    fireEvent.click(items[0]);
    expect(edit).toHaveBeenCalledOnce();
  });

  it("has no menu when nothing is allowed", () => {
    render(<RowMenu name="Ravi Kumar" items={[false, null]} />);
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("opens the record from its name, by a click or a link", () => {
    const open = vi.fn();
    render(<TwoLine top={<NameLink onClick={open}>Anitha Rao</NameLink>} sub="9848012345" />);
    fireEvent.click(screen.getByRole("button", { name: "Anitha Rao" }));
    expect(open).toHaveBeenCalledOnce();
    render(<NameLink href="/admin/vehicles/3">TS 09 UB 4521</NameLink>);
    expect(screen.getByRole("link", { name: "TS 09 UB 4521" })).toHaveAttribute("href", "/admin/vehicles/3");
  });

  it("copies the value it was given", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal("navigator", { ...navigator, clipboard: { writeText } });
    render(<CopyButton value="9848012345" label="Copy number" />);
    fireEvent.click(screen.getByRole("button", { name: "Copy number" }));
    expect(writeText).toHaveBeenCalledWith("9848012345");
  });

  it("shows a record, its facts and its sums, leaving out empty lines", () => {
    render(
      <>
        <RecordBox title="Kukatpally → Tirupati" sub="12 – 14 Dec" />
        <FactList><FactRow icon={null} title="Anitha Rao" sub="9848012345" /></FactList>
        <FigureBox lines={[{ label: "Price agreed", value: "₹42,000" }, false]} />
        <FigureBar items={[{ label: "Profit", value: "₹17,600", tone: "success" }]} />
      </>,
    );
    for (const text of ["Kukatpally → Tirupati", "Anitha Rao", "₹42,000", "₹17,600"]) expect(screen.getByText(text)).toBeInTheDocument();
    expect(screen.getAllByRole("definition").length).toBeGreaterThan(0);
  });
});
