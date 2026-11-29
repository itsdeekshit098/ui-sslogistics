// @vitest-environment jsdom
import { describe, it, expect, afterEach, vi } from "vitest";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import { PeriodStepper } from "@ui/patterns/periodStepper";

afterEach(cleanup);

describe("PeriodStepper", () => {
  it("steps back and on, and can block one side", () => {
    const back = vi.fn();
    const on = vi.fn();
    render(
      <PeriodStepper onPrevious={back} onNext={on} nextDisabled previousLabel="Previous month" nextLabel="Next month">
        Oct 2026
      </PeriodStepper>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Previous month" }));
    expect(back).toHaveBeenCalledOnce();
    expect(screen.getByRole("button", { name: "Next month" })).toBeDisabled();
    expect(screen.getByText("Oct 2026")).toBeInTheDocument();
  });

  it("disables both while busy", () => {
    render(<PeriodStepper onPrevious={() => {}} onNext={() => {}} disabled>now</PeriodStepper>);
    for (const button of screen.getAllByRole("button")) expect(button).toBeDisabled();
  });
});
