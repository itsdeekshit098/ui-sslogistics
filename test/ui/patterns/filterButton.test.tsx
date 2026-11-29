// @vitest-environment jsdom
import { describe, it, expect, afterEach, vi } from "vitest";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import { FilterButton } from "@ui/patterns/filterButton";

afterEach(cleanup);

describe("FilterButton", () => {
  it("shows the number of filters only when some are on", () => {
    const { rerender, container } = render(<FilterButton count={0} />);
    expect(container.querySelector('[data-ui="filter-count"]')).toBeNull();
    rerender(<FilterButton count={3} />);
    expect(container.querySelector('[data-ui="filter-count"]')).toHaveTextContent("3");
  });

  it("keeps a name when the words are hidden, and opens on click", () => {
    const open = vi.fn();
    render(<FilterButton showLabel="never" onClick={open} />);
    fireEvent.click(screen.getByRole("button", { name: "Filters" }));
    expect(open).toHaveBeenCalledOnce();
  });
});
