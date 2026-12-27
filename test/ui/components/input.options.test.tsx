// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from "vitest";
import { useState } from "react";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import { Input } from "@ui/components/input";
import { styleOf } from "@test/uiStyles";

afterEach(cleanup);

describe("Input options", () => {
  it("a plain Input is still the bare input element", () => {
    render(<Input aria-label="plain" className="mine" />);
    const input = screen.getByLabelText("plain");
    expect(input.tagName).toBe("INPUT");
    expect(input).toHaveAttribute("data-ui", "input");
    expect(input).toHaveClass("mine");
  });

  it("prefix and suffix sit inside the field, which a box draws", () => {
    render(<Input aria-label="rate" prefix="₹" suffix="per km" className="box" inputClassName="field" />);
    const input = screen.getByLabelText("rate");
    const box = input.parentElement!;
    expect(box).toHaveAttribute("data-ui", "input");
    expect(box).toHaveClass("box");
    expect(input).toHaveClass("field");
    expect(box.textContent).toBe("₹per km");
    expect(styleOf(box)["border-radius"]).toBeDefined();
  });

  it("a clearable search field hides the browser's own ×, so only ours shows", () => {
    render(
      <>
        <Input type="search" aria-label="ours" clearable />
        <Input type="search" aria-label="native" icon={<i />} />
      </>,
    );
    const nativeClear = { state: "::-webkit-search-cancel-button" };
    expect(styleOf(screen.getByLabelText("ours"), nativeClear).display).toBe("none");
    expect(styleOf(screen.getByLabelText("native"), nativeClear).display).toBeUndefined();
  });

  it("the clear button empties a controlled field through its own onChange", () => {
    const onClear = vi.fn();
    function Harness() {
      const [value, setValue] = useState("TN 38");
      return <Input aria-label="search" clearable onClear={onClear} value={value} onChange={(e) => setValue(e.target.value)} />;
    }
    render(<Harness />);
    fireEvent.click(screen.getByRole("button", { name: "Clear" }));
    expect((screen.getByLabelText("search") as HTMLInputElement).value).toBe("");
    expect(onClear).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("button", { name: "Clear" })).toBeNull();
  });

  it("the clear button appears in an uncontrolled field once something is typed", () => {
    render(<Input aria-label="search" clearable />);
    expect(screen.queryByRole("button", { name: "Clear" })).toBeNull();
    fireEvent.change(screen.getByLabelText("search"), { target: { value: "abc" } });
    fireEvent.click(screen.getByRole("button", { name: "Clear" }));
    expect((screen.getByLabelText("search") as HTMLInputElement).value).toBe("");
  });

  it("no clear button on a disabled or read-only field", () => {
    render(<Input aria-label="a" clearable disabled defaultValue="x" />);
    expect(screen.queryByRole("button", { name: "Clear" })).toBeNull();
  });

  it("forwards the ref to the input itself", () => {
    const ref = { current: null as HTMLInputElement | null };
    render(<Input aria-label="r" icon={<svg />} ref={ref} />);
    expect(ref.current).toBe(screen.getByLabelText("r"));
  });
});
