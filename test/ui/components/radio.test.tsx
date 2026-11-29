// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import { RadioGroup } from "@ui/components/radio";
import { StatusDot } from "@ui/components/statusDot";
import { Button } from "@ui/components/button";

afterEach(cleanup);

describe("RadioGroup", () => {
  const items = [
    { value: "a", label: "Monthly" },
    { value: "b", label: "Per trip" },
    { value: "c", label: "Contract", disabled: true },
  ];

  it("is a named group of native radios, one checked", () => {
    render(<RadioGroup label="Pay type" items={items} value="b" onValueChange={() => {}} />);
    expect(screen.getByRole("radiogroup", { name: "Pay type" })).toBeInTheDocument();
    expect(screen.getAllByRole("radio")).toHaveLength(3);
    expect(screen.getByRole("radio", { name: "Per trip" })).toBeChecked();
    expect(screen.getByRole("radio", { name: "Monthly" })).not.toBeChecked();
  });

  it("reports the chosen value and skips disabled items", () => {
    const onValueChange = vi.fn();
    render(<RadioGroup label="Pay type" items={items} value="a" onValueChange={onValueChange} />);
    fireEvent.click(screen.getByRole("radio", { name: "Per trip" }));
    expect(onValueChange).toHaveBeenCalledWith("b");
    expect(screen.getByRole("radio", { name: "Contract" })).toBeDisabled();
  });
});

describe("StatusDot", () => {
  it("shows the word, and hides the dot from screen readers", () => {
    const { container } = render(<StatusDot tone="danger">Overdue</StatusDot>);
    expect(screen.getByText("Overdue")).toBeInTheDocument();
    expect(container.querySelector('[aria-hidden="true"]')).not.toBeNull();
  });
});

describe("Button loading", () => {
  it("disables, announces busy and keeps the label", () => {
    render(<Button loading>Save</Button>);
    const button = screen.getByRole("button", { name: /save/i });
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute("aria-busy", "true");
  });

  it("is not busy by default", () => {
    render(<Button>Save</Button>);
    expect(screen.getByRole("button")).not.toHaveAttribute("aria-busy");
  });
});
