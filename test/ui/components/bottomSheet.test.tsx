// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen, fireEvent, cleanup, waitFor } from "@testing-library/react";
import { BottomSheet } from "@ui/components/bottomSheet";
import { styleOf, isInUiLayer } from "@test/uiStyles";

afterEach(cleanup);

describe("BottomSheet", () => {
  it("renders nothing when closed", () => {
    render(
      <BottomSheet open={false} onClose={vi.fn()} title="Sheet">
        <div>Body</div>
      </BottomSheet>,
    );
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("renders the dialog with its title and content once mounted", async () => {
    render(
      <BottomSheet open onClose={vi.fn()} title="Sheet title">
        <div>Body content</div>
      </BottomSheet>,
    );
    await waitFor(() => expect(screen.getByRole("dialog")).toBeInTheDocument());
    expect(screen.getByText("Sheet title")).toBeInTheDocument();
    expect(screen.getByText("Body content")).toBeInTheDocument();
  });

  it("clicking the backdrop calls onClose", async () => {
    const onClose = vi.fn();
    render(
      <BottomSheet open onClose={onClose} title="Sheet">
        <div>Body</div>
      </BottomSheet>,
    );
    await waitFor(() => expect(screen.getByRole("dialog")).toBeInTheDocument());
    fireEvent.click(document.querySelector('[data-ui="bottom-sheet-backdrop"]')!);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("clicking the close button calls onClose", async () => {
    const onClose = vi.fn();
    render(
      <BottomSheet open onClose={onClose} title="Sheet">
        <div>Body</div>
      </BottomSheet>,
    );
    await waitFor(() => expect(screen.getByRole("dialog")).toBeInTheDocument());
    fireEvent.click(screen.getByLabelText("Close"));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("pressing Escape calls onClose", async () => {
    const onClose = vi.fn();
    render(
      <BottomSheet open onClose={onClose} title="Sheet">
        <div>Body</div>
      </BottomSheet>,
    );
    await waitFor(() => expect(screen.getByRole("dialog")).toBeInTheDocument());
    fireEvent.keyDown(window, { key: "Escape" });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("moves focus into the sheet while open", async () => {
    render(
      <BottomSheet open onClose={vi.fn()} title="Sheet">
        <div>Body</div>
      </BottomSheet>,
    );
    await waitFor(() => expect(screen.getByRole("dialog")).toHaveFocus());
  });
});

describe("BottomSheet styles", () => {
  it("is fixed to the bottom edge with a rounded top and a dimmed backdrop beneath it", async () => {
    render(<BottomSheet open onClose={() => {}} title="Sheet">x</BottomSheet>);
    const panel = await screen.findByRole("dialog");
    expect(isInUiLayer(panel)).toBe(true);
    const css = styleOf(panel);
    expect(css.position).toBe("fixed");
    expect(css.bottom).toBe("0");
    expect(css["max-height"]).toBe("92dvh");
    expect(css["border-top-left-radius"]).toBe("var(--m-radius-sheet)");
    // v2: the sheet is the page's grey; its parts sit on it in white cards.
    expect(css["background-color"]).toBe("var(--background)");
    const backdrop = document.querySelector('[data-ui="bottom-sheet-backdrop"]')!;
    expect(styleOf(backdrop)["background-color"]).toBe("var(--overlay-background)");
    expect(Number(styleOf(backdrop)["z-index"])).toBeLessThan(Number(css["z-index"]));
    expect(panel.getAttribute("style")).toBeNull();
  });

  it("stacks below the modal overlay, so a confirm dialog opened from it shows on top", async () => {
    render(<BottomSheet open onClose={() => {}} title="Sheet">x</BottomSheet>);
    const panel = await screen.findByRole("dialog");
    expect(Number(styleOf(panel)["z-index"])).toBeLessThan(50);
  });
});

describe("BottomSheet close button", () => {
  it("is the 40px round white × every phone sheet has, on the header's edge", async () => {
    render(<BottomSheet open onClose={() => {}} title="Sheet">x</BottomSheet>);
    const close = await screen.findByRole("button", { name: "Close" });
    const css = styleOf(close);
    expect(css.height).toBe("var(--space-10)");
    expect(css.width).toBe("var(--space-10)");
    expect(css["border-radius"]).toBe("9999px");
    expect(css["background-color"]).toBe("var(--card)");
    expect(css["margin-right"]).toBeUndefined();
  });
});

describe("BottomSheet over a modal", () => {
  it("is raised above the modal it was opened from, and not otherwise", async () => {
    const { rerender } = render(<BottomSheet open onClose={() => {}} title="Alone">x</BottomSheet>);
    expect(await screen.findByRole("dialog")).not.toHaveAttribute("data-over-modal");

    const ui = (open: boolean) => (
      <>
        <div data-ui="modal-content" />
        <BottomSheet open={open} onClose={() => {}} title="Menu">x</BottomSheet>
      </>
    );
    rerender(ui(false));
    rerender(ui(true));
    await waitFor(() => expect(screen.getByRole("dialog")).toHaveAttribute("data-over-modal"));
    expect(document.querySelector('[data-ui="bottom-sheet-backdrop"]')).toHaveAttribute("data-over-modal");
  });
});
