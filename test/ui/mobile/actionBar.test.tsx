// @vitest-environment jsdom
import { describe, it, expect, afterEach, beforeAll } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import { ActionBar } from "@ui/mobile/actionBar";

beforeAll(() => {
  Element.prototype.scrollIntoView ??= () => {};
  globalThis.ResizeObserver ??= class {
    observe() {}
    disconnect() {}
    unobserve() {}
  } as unknown as typeof ResizeObserver;
});
afterEach(cleanup);

describe("ActionBar", () => {
  it("lets its buttons share the width when there is nothing to say beside them", () => {
    render(
      <ActionBar testId="bar">
        <button type="button">Add diesel</button>
        <button type="button">Renew insurance</button>
      </ActionBar>,
    );
    const buttons = screen.getByText("Add diesel").parentElement!;
    // No empty summary column takes the space on the left.
    expect(buttons.previousElementSibling).toBeNull();
    const rules = Array.from(document.querySelectorAll("style")).map((s) => s.textContent).join("");
    expect(rules).toMatch(/flex:\s*1 1 0/);
  });

  it("shows the summary, the error and the buttons in order", () => {
    render(
      <ActionBar
        testId="bar"
        summary="2 unsaved changes"
        detail="Tue 8 Dec"
        error="Could not save"
        secondary={<button type="button">Discard</button>}
        primary={<button type="button">Save</button>}
      />,
    );
    expect(screen.getByText("2 unsaved changes")).toBeInTheDocument();
    expect(screen.getByRole("alert")).toHaveTextContent("Could not save");
    const names = screen.getAllByRole("button").map((b) => b.textContent);
    expect(names).toEqual(["Discard", "Save"]);
  });

  it("reserves its height for the page and gives it back when gone", () => {
    const { unmount } = render(<ActionBar summary="x" />);
    expect(document.documentElement.style.getPropertyValue("--m-action-bar")).not.toBe("");
    unmount();
    expect(document.documentElement.style.getPropertyValue("--m-action-bar")).toBe("");
  });

  it("shows only the confirmation when done", () => {
    render(<ActionBar summary="x" done="Saved" primary={<button type="button">Save</button>} />);
    expect(screen.getByRole("status")).toHaveTextContent("Saved");
    expect(screen.queryByRole("button")).toBeNull();
  });
});
