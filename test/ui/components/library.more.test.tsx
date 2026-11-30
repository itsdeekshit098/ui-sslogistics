// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Checkbox, CheckboxGroup } from "@ui/components/checkbox";
import { MultiSelect } from "@ui/components/multiSelect";
import { RadioGroup } from "@ui/components/radio";
import { SegmentedControl } from "@ui/components/segmentedControl";
import { Select, SelectTrigger, SelectValue } from "@ui/components/select";
import { pageItems } from "@ui/components/pagination";

afterEach(cleanup);

const FLEET = [
  { id: "a", name: "TN 38 BX 4021" },
  { id: "b", name: "TN 38 CD 1187" },
  { id: "c", name: "KA 01 AB 7733", retired: true },
];

function Picker(props: Partial<Parameters<typeof MultiSelect<(typeof FLEET)[number]>>[0]>) {
  return (
    <MultiSelect
      aria-label="Vehicles"
      options={FLEET}
      getOptionLabel={(v) => v.name}
      getOptionValue={(v) => v.id}
      getOptionDisabled={(v) => Boolean(v.retired)}
      {...props}
    />
  );
}

describe("MultiSelect", () => {
  it("ticks several, keeps the list open and reports them in list order", () => {
    const onValueChange = vi.fn();
    render(<Picker onValueChange={onValueChange} />);
    fireEvent.click(screen.getByRole("button", { name: "Vehicles" }));
    fireEvent.click(screen.getByRole("option", { name: "TN 38 CD 1187" }));
    fireEvent.click(screen.getByRole("option", { name: "TN 38 BX 4021" }));
    expect(onValueChange).toHaveBeenLastCalledWith(["a", "b"], [FLEET[0], FLEET[1]]);
    expect(screen.getByRole("button", { name: "Vehicles" })).toHaveTextContent("TN 38 BX 4021, TN 38 CD 1187");
  });

  it("selects all that can be picked, counts them past maxLabels, and clears", () => {
    render(<Picker maxLabels={1} />);
    fireEvent.click(screen.getByRole("button", { name: "Vehicles" }));
    fireEvent.click(screen.getByRole("button", { name: "Select all" }));
    expect(screen.getByRole("button", { name: "Vehicles" })).toHaveTextContent("2 selected");
    expect(screen.getByRole("option", { name: "KA 01 AB 7733" })).toHaveAttribute("aria-selected", "false");
    fireEvent.click(screen.getByRole("button", { name: "Clear selection" }));
    expect(screen.getByRole("button", { name: "Vehicles" })).toHaveTextContent("Select…");
  });

  it("searches ignoring spaces and picks with the keyboard", () => {
    const onValueChange = vi.fn();
    render(<Picker onValueChange={onValueChange} />);
    fireEvent.click(screen.getByRole("button", { name: "Vehicles" }));
    const search = screen.getByRole("combobox");
    fireEvent.change(search, { target: { value: "cd11" } });
    expect(screen.getAllByRole("option")).toHaveLength(1);
    fireEvent.keyDown(search, { key: "Enter" });
    expect(onValueChange).toHaveBeenLastCalledWith(["b"], [FLEET[1]]);
  });
});

describe("Checkbox and Radio options", () => {
  it("does not change a read-only box", () => {
    const onCheckedChange = vi.fn();
    render(<Checkbox readOnly onCheckedChange={onCheckedChange}>Locked</Checkbox>);
    const box = screen.getByRole("checkbox", { name: "Locked" });
    fireEvent.click(box);
    expect(box).not.toBeChecked();
    expect(onCheckedChange).not.toHaveBeenCalled();
  });

  it("keeps the group's values in item order and shows the error", () => {
    const onValueChange = vi.fn();
    render(
      <CheckboxGroup
        label="Papers"
        error="Pick one"
        defaultValue={["fc"]}
        onValueChange={onValueChange}
        items={[
          { value: "rc", label: "RC" },
          { value: "fc", label: "FC" },
        ]}
      />,
    );
    fireEvent.click(screen.getByRole("checkbox", { name: "RC" }));
    expect(onValueChange).toHaveBeenCalledWith(["rc", "fc"]);
    expect(screen.getByRole("alert")).toHaveTextContent("Pick one");
  });

  it("describes a radio by its hint without adding it to the name", () => {
    render(<RadioGroup label="Pay" value="m" onValueChange={() => {}} showLabel items={[{ value: "m", label: "Monthly", hint: "Paid on the 1st" }]} />);
    expect(screen.getByRole("radio", { name: "Monthly" })).toHaveAccessibleDescription("Paid on the 1st");
  });
});

describe("SegmentedControl, Select and page numbers", () => {
  it("skips a disabled segment with the arrow keys", () => {
    const onValueChange = vi.fn();
    render(
      <SegmentedControl
        value="a"
        onValueChange={onValueChange}
        items={[
          { key: "a", label: "A" },
          { key: "b", label: "B", disabled: true },
          { key: "c", label: "C" },
        ]}
      />,
    );
    fireEvent.keyDown(screen.getByRole("radio", { name: "A" }), { key: "ArrowRight" });
    expect(onValueChange).toHaveBeenCalledWith("c");
  });

  it("marks a loading select as busy", () => {
    render(
      <Select>
        <SelectTrigger aria-label="Owner" loading icon={<svg />}>
          <SelectValue placeholder="Pick" />
        </SelectTrigger>
      </Select>,
    );
    expect(screen.getByRole("combobox", { name: "Owner" })).toHaveAttribute("aria-busy", "true");
  });

  it("draws the same page buttons as before by default, and more when asked", () => {
    expect(pageItems(1, 20)).toEqual([1, 2, 3, 4, 5, "...", 20]);
    expect(pageItems(4, 20)).toEqual([1, 2, 3, 4, 5, "...", 20]);
    expect(pageItems(10, 20)).toEqual([1, "...", 9, 10, 11, "...", 20]);
    expect(pageItems(17, 20)).toEqual([1, "...", 16, 17, 18, 19, 20]);
    expect(pageItems(10, 20, 9)).toEqual([1, "...", 8, 9, 10, 11, 12, "...", 20]);
    expect(pageItems(3, 5)).toEqual([1, 2, 3, 4, 5]);
  });
});
