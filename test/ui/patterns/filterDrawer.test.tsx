// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach, beforeEach } from "vitest";
import { render, screen, fireEvent, cleanup, waitFor } from "@testing-library/react";
import { FilterDrawer } from "@ui/patterns/filterDrawer";
import { styleOf, hasLockedRule } from "@test/uiStyles";

const screenIs = (phone: boolean) =>
  vi.stubGlobal("matchMedia", vi.fn().mockReturnValue({ matches: phone, addEventListener: vi.fn(), removeEventListener: vi.fn() }));

beforeEach(() => screenIs(false));
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("FilterDrawer", () => {
  it("renders nothing when closed", () => {
    render(
      <FilterDrawer open={false} onClose={vi.fn()} onApply={vi.fn()}>
        <div>Fields</div>
      </FilterDrawer>,
    );
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("renders the dialog with title and children once mounted", async () => {
    render(
      <FilterDrawer open onClose={vi.fn()} onApply={vi.fn()} title="My Filters">
        <div>Field A</div>
      </FilterDrawer>,
    );
    await waitFor(() => expect(screen.getByRole("dialog")).toBeInTheDocument());
    expect(screen.getByRole("dialog")).toHaveAttribute("aria-label", "My Filters");
    expect(screen.getByText("Field A")).toBeInTheDocument();
  });

  it("clicking the backdrop calls onClose", async () => {
    const onClose = vi.fn();
    render(
      <FilterDrawer open onClose={onClose} onApply={vi.fn()}>
        <div>Fields</div>
      </FilterDrawer>,
    );
    await waitFor(() => expect(screen.getByRole("dialog")).toBeInTheDocument());
    // The backdrop is the dialog's preceding sibling under the portal root.
    const dialog = screen.getByRole("dialog");
    fireEvent.click(dialog.previousElementSibling!);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("clicking the X button calls onClose", async () => {
    const onClose = vi.fn();
    render(
      <FilterDrawer open onClose={onClose} onApply={vi.fn()}>
        <div>Fields</div>
      </FilterDrawer>,
    );
    await waitFor(() => expect(screen.getByRole("dialog")).toBeInTheDocument());
    fireEvent.click(screen.getByLabelText("Close filters"));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("clicking the footer Close button calls onClose", async () => {
    const onClose = vi.fn();
    render(
      <FilterDrawer open onClose={onClose} onApply={vi.fn()}>
        <div>Fields</div>
      </FilterDrawer>,
    );
    await waitFor(() => expect(screen.getByRole("dialog")).toBeInTheDocument());
    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("the main button calls onApply (not onClose)", async () => {
    const onClose = vi.fn();
    const onApply = vi.fn();
    render(
      <FilterDrawer open onClose={onClose} onApply={onApply}>
        <div>Fields</div>
      </FilterDrawer>,
    );
    await waitFor(() => expect(screen.getByRole("dialog")).toBeInTheDocument());
    fireEvent.click(screen.getByRole("button", { name: "Show results" }));
    expect(onApply).toHaveBeenCalledTimes(1);
    expect(onClose).not.toHaveBeenCalled();
  });

  it("pressing Escape calls onClose", async () => {
    const onClose = vi.fn();
    render(
      <FilterDrawer open onClose={onClose} onApply={vi.fn()}>
        <div>Fields</div>
      </FilterDrawer>,
    );
    await waitFor(() => expect(screen.getByRole("dialog")).toBeInTheDocument());
    fireEvent.keyDown(window, { key: "Escape" });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("defaults the title to 'Filters'", async () => {
    render(
      <FilterDrawer open onClose={vi.fn()} onApply={vi.fn()}>
        <div>Fields</div>
      </FilterDrawer>,
    );
    await waitFor(() => expect(screen.getByRole("dialog")).toBeInTheDocument());
    expect(screen.getByRole("dialog")).toHaveAttribute("aria-label", "Filters");
  });
});

describe("FilterDrawer buttons and focus", () => {
  const props = { open: true, onClose: vi.fn(), onApply: vi.fn(), onClear: vi.fn() };

  it("offers Clear all in place of Close when there is something to clear", async () => {
    render(<FilterDrawer {...props}>fields</FilterDrawer>);
    fireEvent.click(await screen.findByRole("button", { name: "Clear all" }));
    expect(props.onClear).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("button", { name: "Close" })).toBeNull();
  });

  it("keeps the phone's words on a phone", async () => {
    screenIs(true);
    render(<FilterDrawer {...props}>fields</FilterDrawer>);
    expect(await screen.findByRole("button", { name: "Apply Filters" })).toBeInTheDocument();
  });

  it("takes the focus, keeps Tab inside, and gives the focus back when it closes", async () => {
    const page = (open: boolean) => (
      <>
        <button>Filters</button>
        <FilterDrawer {...props} open={open}>
          <input aria-label="Vehicle" />
        </FilterDrawer>
      </>
    );
    const { rerender } = render(page(false));
    const opener = screen.getByRole("button", { name: "Filters" });
    opener.focus();
    rerender(page(true));
    const dialog = await screen.findByRole("dialog");
    await waitFor(() => expect(dialog).toHaveFocus());
    const last = screen.getByRole("button", { name: "Show results" });
    last.focus();
    fireEvent.keyDown(last, { key: "Tab" });
    expect(screen.getByLabelText("Close filters")).toHaveFocus();
    fireEvent.keyDown(screen.getByLabelText("Close filters"), { key: "Tab", shiftKey: true });
    expect(last).toHaveFocus();
    rerender(page(false));
    await waitFor(() => expect(opener).toHaveFocus());
  });
});

describe("FilterDrawer styles", () => {
  it("is a pop-up in the middle of the page that locks its layout", async () => {
    render(<FilterDrawer open onClose={() => {}} onApply={() => {}}>fields</FilterDrawer>);
    const panel = await screen.findByRole("dialog");
    expect(hasLockedRule(panel)).toBe(true);
    const css = styleOf(panel);
    expect(css["max-width"]).toBe("45rem");
    expect(css.margin).toBe("auto");
    expect(css["border-radius"]).toBe("var(--d-radius-card)");
    expect(css["background-color"]).toBe("var(--card)");
    expect(panel.getAttribute("style")).toBeNull();
  });

  it("turns into a bottom sheet on phones", async () => {
    render(<FilterDrawer open onClose={() => {}} onApply={() => {}}>fields</FilterDrawer>);
    const panel = await screen.findByRole("dialog");
    const phone = styleOf(panel, { media: "(max-width: 767.98px)" });
    expect(phone["max-width"]).toBe("100%!important");
    expect(phone["max-height"]).toBe("85dvh");
  });

  it("still exports the deprecated field layout objects the forms use", async () => {
    const { fieldGroup, fieldLabel } = await import("@ui/patterns/filterDrawer");
    expect(fieldGroup.display).toBe("flex");
    expect(fieldLabel.fontWeight).toBe(600);
  });
});