// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import { Checkbox, CheckboxGroup } from "@ui/components/checkbox";
import { styleOf, isInUiLayer } from "@test/uiStyles";

afterEach(cleanup);

describe("Checkbox", () => {
  it("is a native checkbox named by its label text", () => {
    render(<Checkbox>Remember me</Checkbox>);
    expect(screen.getByRole("checkbox", { name: "Remember me" })).toBeInTheDocument();
  });

  it("uncontrolled: toggles itself and reports the change", () => {
    const onCheckedChange = vi.fn();
    render(<Checkbox onCheckedChange={onCheckedChange}>x</Checkbox>);
    const box = screen.getByRole("checkbox") as HTMLInputElement;
    fireEvent.click(box);
    expect(box.checked).toBe(true);
    expect(onCheckedChange).toHaveBeenLastCalledWith(true);
    fireEvent.click(box);
    expect(onCheckedChange).toHaveBeenLastCalledWith(false);
  });

  it("starts checked with defaultChecked", () => {
    render(<Checkbox defaultChecked>x</Checkbox>);
    expect(screen.getByRole("checkbox")).toBeChecked();
  });

  it("controlled: follows `checked` and only reports", () => {
    const onCheckedChange = vi.fn();
    const { rerender } = render(<Checkbox checked={false} onCheckedChange={onCheckedChange}>x</Checkbox>);
    fireEvent.click(screen.getByRole("checkbox"));
    expect(onCheckedChange).toHaveBeenCalledWith(true);
    expect(screen.getByRole("checkbox")).not.toBeChecked();
    rerender(<Checkbox checked onCheckedChange={onCheckedChange}>x</Checkbox>);
    expect(screen.getByRole("checkbox")).toBeChecked();
  });

  it("shows the indeterminate state through the DOM property", () => {
    const { rerender } = render(<Checkbox indeterminate>x</Checkbox>);
    expect((screen.getByRole("checkbox") as HTMLInputElement).indeterminate).toBe(true);
    rerender(<Checkbox>x</Checkbox>);
    expect((screen.getByRole("checkbox") as HTMLInputElement).indeterminate).toBe(false);
  });

  it("does not toggle when disabled", () => {
    const onCheckedChange = vi.fn();
    render(<Checkbox disabled onCheckedChange={onCheckedChange}>x</Checkbox>);
    fireEvent.click(screen.getByRole("checkbox"));
    expect(onCheckedChange).not.toHaveBeenCalled();
  });

  it("forwards a ref to the input", () => {
    const ref = { current: null as HTMLInputElement | null };
    render(<Checkbox ref={ref}>x</Checkbox>);
    expect(ref.current).toBeInstanceOf(HTMLInputElement);
  });

  it("draws a box that fills with the primary colour when checked, with a focus ring", () => {
    render(<Checkbox>x</Checkbox>);
    const box = screen.getByRole("checkbox");
    expect(isInUiLayer(box)).toBe(true);
    expect(styleOf(box).appearance).toBe("none");
    expect(styleOf(box)["border-color"]).toBe("var(--input)");
    expect(styleOf(box, { state: ":checked" })["background-color"]).toBe("var(--primary)");
    expect(styleOf(box, { state: ":focus-visible" })["box-shadow"]).toContain("var(--ring)");
    expect(styleOf(box).width).toBe("1.25rem");
  });

  it("is smaller at size sm and dims its label when disabled", () => {
    const { rerender } = render(<Checkbox size="sm">x</Checkbox>);
    expect(styleOf(screen.getByRole("checkbox")).width).toBe("1rem");
    rerender(<Checkbox disabled>x</Checkbox>);
    const label = screen.getByRole("checkbox").closest("label") as HTMLElement;
    expect(styleOf(label).opacity).toBe("50%");
    expect(styleOf(label).cursor).toBe("not-allowed");
  });
});

describe("CheckboxGroup as boxes", () => {
  const items = [
    { value: "engine", label: "Engine" },
    { value: "brakes", label: "Brakes" },
    { value: "tyres", label: "Tyres", disabled: true },
  ];

  it("says to pick many, and ticks from anywhere in the box, in the list's own order", () => {
    const onValueChange = vi.fn();
    render(<CheckboxGroup variant="boxes" showLabel label="Skills" items={items} defaultValue={["brakes"]} onValueChange={onValueChange} />);
    expect(screen.getByText("Choose all that apply")).toBeInTheDocument();
    expect(screen.getByRole("group", { name: "Skills. Choose all that apply" })).toBeInTheDocument();
    fireEvent.click(screen.getByText("Engine").closest("label")!);
    expect(onValueChange).toHaveBeenLastCalledWith(["engine", "brakes"]);
    expect(screen.getByRole("checkbox", { name: "Tyres" })).toBeDisabled();
  });

  it("changes only colour when ticked, so nothing moves", () => {
    render(<CheckboxGroup variant="boxes" label="Skills" items={items} defaultValue={["brakes"]} />);
    const on = styleOf(screen.getByText("Brakes").closest("label")!);
    const off = styleOf(screen.getByText("Engine").closest("label")!);
    for (const same of ["padding", "min-height", "border-width", "font-weight", "border"] as const) {
      if (same === "border") expect(on.border.split(" ")[0]).toBe(off.border.split(" ")[0]);
      else expect(on[same]).toBe(off[same]);
    }
    expect(on["background-color"]).toBe("var(--d-selected)");
  });

  it("is one column on a phone and two from 768px", () => {
    render(<CheckboxGroup variant="boxes" label="Skills" items={items} />);
    const grid = screen.getByRole("group");
    expect(styleOf(grid)["grid-template-columns"]).toBe("minmax(0, 1fr)");
    expect(styleOf(grid, { media: "(min-width: 768px)" })["grid-template-columns"]).toBe("repeat(2, minmax(0, 1fr))");
  });
});
