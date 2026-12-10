// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach, beforeEach } from "vitest";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import { styleOf, hasLockedRule } from "@test/uiStyles";
import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalTitle,
  ModalBody,
  ModalFooter,
} from "@ui/components/modal";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

// Each reading of the clock is a second later, so a backdrop click is never
// taken for the tail of the click that opened the dialog.
beforeEach(() => {
  let now = 1_000_000;
  vi.spyOn(Date, "now").mockImplementation(() => (now += 1_000));
});

describe("Modal", () => {
  it("renders nothing when closed", () => {
    render(
      <Modal open={false} onOpenChange={vi.fn()}>
        <ModalContent>
          <ModalTitle>Title</ModalTitle>
        </ModalContent>
      </Modal>,
    );
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("renders the dialog when open", () => {
    render(
      <Modal open onOpenChange={vi.fn()}>
        <ModalContent>
          <ModalTitle>My Modal</ModalTitle>
        </ModalContent>
      </Modal>,
    );
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByText("My Modal")).toBeInTheDocument();
  });

  it("clicking the overlay closes the modal by default", () => {
    const onOpenChange = vi.fn();
    render(
      <Modal open onOpenChange={onOpenChange}>
        <ModalContent>
          <ModalTitle>T</ModalTitle>
        </ModalContent>
      </Modal>,
    );
    fireEvent.click(document.querySelector('[data-ui="modal-overlay"]')!);
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("disableBackdropClose prevents the overlay click from closing", () => {
    const onOpenChange = vi.fn();
    render(
      <Modal open onOpenChange={onOpenChange} disableBackdropClose>
        <ModalContent>
          <ModalTitle>T</ModalTitle>
        </ModalContent>
      </Modal>,
    );
    fireEvent.click(document.querySelector('[data-ui="modal-overlay"]')!);
    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it("clicking inside the modal content does not close it (stopPropagation)", () => {
    const onOpenChange = vi.fn();
    render(
      <Modal open onOpenChange={onOpenChange}>
        <ModalContent>
          <ModalTitle>T</ModalTitle>
        </ModalContent>
      </Modal>,
    );
    fireEvent.click(screen.getByRole("dialog"));
    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it("the close (X) button calls onOpenChange(false)", () => {
    const onOpenChange = vi.fn();
    render(
      <Modal open onOpenChange={onOpenChange}>
        <ModalContent>
          <ModalTitle>T</ModalTitle>
        </ModalContent>
      </Modal>,
    );
    fireEvent.click(screen.getByLabelText("Close"));
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("pressing Escape closes the modal", () => {
    const onOpenChange = vi.fn();
    render(
      <Modal open onOpenChange={onOpenChange}>
        <ModalContent>
          <ModalTitle>T</ModalTitle>
        </ModalContent>
      </Modal>,
    );
    fireEvent.keyDown(window, { key: "Escape" });
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("disableEscapeClose prevents Escape from closing", () => {
    const onOpenChange = vi.fn();
    render(
      <Modal open onOpenChange={onOpenChange} disableEscapeClose>
        <ModalContent>
          <ModalTitle>T</ModalTitle>
        </ModalContent>
      </Modal>,
    );
    fireEvent.keyDown(window, { key: "Escape" });
    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it("Escape closes only the topmost modal, the one opened last", () => {
    const onOuterChange = vi.fn();
    const onInnerChange = vi.fn();
    function Both({ inner }: { inner: boolean }) {
      return (
        <>
          <Modal open onOpenChange={onOuterChange}>
            <ModalContent>
              <ModalTitle>Outer</ModalTitle>
            </ModalContent>
          </Modal>
          <Modal open={inner} onOpenChange={onInnerChange} nested>
            <ModalContent>
              <ModalTitle>Inner</ModalTitle>
            </ModalContent>
          </Modal>
        </>
      );
    }
    const { rerender } = render(<Both inner={false} />);
    rerender(<Both inner />);
    // A parent re-render with a fresh callback must not move the outer modal in front.
    rerender(<Both inner />);
    fireEvent.keyDown(window, { key: "Escape" });
    expect(onInnerChange).toHaveBeenCalledWith(false);
    expect(onOuterChange).not.toHaveBeenCalled();
  });

  it("gives each open modal its own title id, so stacked dialogs are named correctly", () => {
    render(
      <>
        <Modal open onOpenChange={vi.fn()}>
          <ModalContent>
            <ModalTitle>Edit</ModalTitle>
          </ModalContent>
        </Modal>
        <Modal open onOpenChange={vi.fn()} nested>
          <ModalContent>
            <ModalTitle>Confirm</ModalTitle>
          </ModalContent>
        </Modal>
      </>,
    );
    const [edit, confirm] = screen.getAllByRole("dialog");
    expect(edit).toHaveAccessibleName("Edit");
    expect(confirm).toHaveAccessibleName("Confirm");
    expect(document.querySelectorAll("#modal-title")).toHaveLength(0);
  });

  it("ignores a backdrop click that is the tail of the double click that opened it", () => {
    vi.spyOn(Date, "now").mockReturnValue(1_000_000);
    const onOpenChange = vi.fn();
    render(
      <Modal open onOpenChange={onOpenChange}>
        <ModalContent>
          <ModalTitle>T</ModalTitle>
        </ModalContent>
      </Modal>,
    );
    fireEvent.click(document.querySelector('[data-ui="modal-overlay"]')!);
    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it("a drag that starts inside the dialog and ends on the backdrop does not close it", () => {
    const onOpenChange = vi.fn();
    render(
      <Modal open onOpenChange={onOpenChange}>
        <ModalContent>
          <ModalTitle>T</ModalTitle>
        </ModalContent>
      </Modal>,
    );
    const overlay = document.querySelector('[data-ui="modal-overlay"]')!;
    fireEvent.mouseDown(screen.getByRole("dialog"));
    fireEvent.click(overlay); // the browser's click lands on the common ancestor
    expect(onOpenChange).not.toHaveBeenCalled();
    // The next, genuine click on the backdrop still closes it.
    fireEvent.click(overlay);
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("renders header/body/footer slots", () => {
    render(
      <Modal open onOpenChange={vi.fn()}>
        <ModalContent>
          <ModalHeader>
            <ModalTitle>Head</ModalTitle>
          </ModalHeader>
          <ModalBody>Body text</ModalBody>
          <ModalFooter>Footer text</ModalFooter>
        </ModalContent>
      </Modal>,
    );
    expect(screen.getByText("Head")).toBeInTheDocument();
    expect(screen.getByText("Body text")).toBeInTheDocument();
    expect(screen.getByText("Footer text")).toBeInTheDocument();
  });
});

describe("Modal styles", () => {
  const narrow = "(max-width: 639.98px)";

  function open(nested = false) {
    render(
      <Modal open onOpenChange={() => {}} nested={nested}>
        <ModalContent style={{ maxWidth: "700px" }}>
          <ModalHeader>
            <ModalTitle>Title</ModalTitle>
          </ModalHeader>
          <ModalBody>Body</ModalBody>
          <ModalFooter>Foot</ModalFooter>
        </ModalContent>
      </Modal>,
    );
    return {
      overlay: document.querySelector('[data-ui="modal-overlay"]') as HTMLElement,
      content: screen.getByRole("dialog"),
    };
  }

  it("dims the page with a blurred overlay and centres the dialog", () => {
    const { overlay } = open();
    const css = styleOf(overlay);
    expect(css.position).toBe("fixed");
    expect(css["background-color"]).toBe("var(--overlay-background)");
    expect(css["align-items"]).toBe("center");
    expect(css["z-index"]).toBe("var(--z-modal-overlay)");
    expect(overlay.getAttribute("style")).toBeNull();
  });

  it("raises a nested modal above its parent", () => {
    const { overlay } = open(true);
    expect(styleOf(overlay)["z-index"]).toBe("var(--z-modal-nested-overlay)");
  });

  it("locks its styles against a caller's classes, as the old inline styles were", () => {
    const { overlay, content } = open();
    expect(hasLockedRule(overlay)).toBe(true);
    expect(hasLockedRule(content)).toBe(true);
    // A caller's own `style` prop is still the thing that adjusts it.
    expect(content.style.maxWidth).toBe("700px");
  });

  it("is a bordered card capped at 85% of the viewport height", () => {
    const { content } = open();
    const css = styleOf(content);
    expect(css["max-width"]).toBe("var(--modal-max-width, 512px)");
    expect(css["max-height"]).toBe("85vh");
    expect(css["background-color"]).toBe("var(--card)");
    expect(css["box-shadow"]).toBe("var(--modal-shadow)");
  });

  it("becomes a bottom sheet below 640px, beating a caller's maxWidth", () => {
    const { overlay, content } = open();
    expect(styleOf(overlay, { media: narrow })["align-items"]).toContain("flex-end");
    const sheet = styleOf(content, { media: narrow });
    expect(sheet["max-width"]).toBe("100%!important");
    expect(sheet["border-radius"]).toContain("var(--m-radius-sheet)");
    expect(styleOf(content, { media: narrow, state: "::before" }).width).toBe("2.5rem");
  });

  it("sizes the header, title, body and footer", () => {
    open();
    expect(styleOf(screen.getByText("Title"))["font-size"]).toBe("1.25rem");
    // The text sits in the body's card (a white card on a phone, nothing on desktop); the body scrolls.
    expect(styleOf(screen.getByText("Body").parentElement!)["overflow-y"]).toBe("auto");
    expect(styleOf(screen.getByText("Foot"))["justify-content"]).toBe("flex-end");
    expect(screen.getByText("Foot")).toHaveAttribute("data-ui", "modal-footer");
  });

  it("makes the close target 40px on phones", () => {
    open();
    const close = screen.getByRole("button", { name: "Close" });
    expect(styleOf(close, { media: narrow }).width).toBe("2.5rem");
    expect(styleOf(close, { state: ":hover" }).opacity).toBe("1");
  });
});
describe("Modal, ready-made layout", () => {
  it("draws its own header, body and footer from `title` and the actions", () => {
    const onSave = vi.fn();
    const onOpenChange = vi.fn();
    render(
      <Modal
        open
        onOpenChange={onOpenChange}
        title="Add driver"
        description="Fill in the details"
        primaryAction={{ label: "Save", onClick: onSave }}
        secondaryAction={{ label: "Cancel" }}
      >
        <p>Form here</p>
      </Modal>,
    );
    expect(screen.getByRole("dialog", { name: "Add driver" })).toBeInTheDocument();
    expect(screen.getByText("Fill in the details")).toBeInTheDocument();
    expect(screen.getByText("Form here")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(onSave).toHaveBeenCalledTimes(1);
    expect(onOpenChange).not.toHaveBeenCalled(); // the primary action does not close by default

    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(onOpenChange).toHaveBeenCalledWith(false); // the secondary one does
  });

  it("`closes` overrides which action closes the modal", () => {
    const onOpenChange = vi.fn();
    render(
      <Modal open onOpenChange={onOpenChange} title="T" primaryAction={{ label: "Done", closes: true }}>
        x
      </Modal>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Done" }));
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("danger tone makes the primary action destructive and shows an alert icon", () => {
    render(
      <Modal open onOpenChange={vi.fn()} title="Delete?" tone="danger" primaryAction={{ label: "Delete" }}>
        x
      </Modal>,
    );
    const title = screen.getByRole("heading", { name: "Delete?" });
    expect(title.querySelector("svg")).not.toBeNull();
    expect(screen.getByRole("button", { name: "Delete" })).toBeInTheDocument();
  });

  it("shows an error as an alert above the body", () => {
    render(
      <Modal open onOpenChange={vi.fn()} title="T" error="Could not save">
        body
      </Modal>,
    );
    expect(screen.getByRole("alert")).toHaveTextContent("Could not save");
  });

  it("while busy, nothing closes it and the actions are disabled", () => {
    const onOpenChange = vi.fn();
    render(
      <Modal open busy onOpenChange={onOpenChange} title="T" primaryAction={{ label: "Save" }} secondaryAction={{ label: "Cancel" }}>
        x
      </Modal>,
    );
    fireEvent.click(document.querySelector('[data-ui="modal-overlay"]')!);
    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    fireEvent.keyDown(window, { key: "Escape" });
    expect(onOpenChange).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Save" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Cancel" })).toBeDisabled();
  });

  it("calls onClose after the modal asks to close", () => {
    const onClose = vi.fn();
    render(
      <Modal open onOpenChange={vi.fn()} onClose={onClose} title="T">
        x
      </Modal>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("`hideCloseButton` removes the X, `footerStart` sits at the left of the footer", () => {
    render(
      <Modal open onOpenChange={vi.fn()} title="T" hideCloseButton footerStart={<span>Left</span>} primaryAction={{ label: "OK" }}>
        x
      </Modal>,
    );
    expect(screen.queryByRole("button", { name: "Close" })).toBeNull();
    expect(screen.getByText("Left")).toBeInTheDocument();
  });

  it("sets the width from `size` or `width`, and the height from `height`", () => {
    const { rerender } = render(
      <Modal open onOpenChange={vi.fn()} title="T" size="lg">x</Modal>,
    );
    const dialog = () => screen.getByRole("dialog");
    expect(dialog().style.getPropertyValue("--modal-max-width")).toBe("720px");
    rerender(<Modal open onOpenChange={vi.fn()} title="T" size="lg" width={640} height="50vh">x</Modal>);
    expect(dialog().style.getPropertyValue("--modal-max-width")).toBe("640px");
    expect(dialog().style.getPropertyValue("--modal-height")).toBe("50vh");
  });

  it("`placement=\"right\"` makes a side panel", () => {
    render(<Modal open onOpenChange={vi.fn()} title="T" placement="right">x</Modal>);
    expect(screen.getByRole("dialog")).toHaveAttribute("data-placement", "right");
    expect(styleOf(document.querySelector('[data-ui="modal-overlay"]')!)["justify-content"]).toBe("flex-end");
  });

  it("holds the page still while open and gives focus back to the opener on close", () => {
    const opener = document.createElement("button");
    document.body.appendChild(opener);
    opener.focus();
    const { rerender } = render(<Modal open onOpenChange={vi.fn()} title="T">x</Modal>);
    expect(document.body.style.overflow).toBe("hidden");
    rerender(<Modal open={false} onOpenChange={vi.fn()} title="T">x</Modal>);
    expect(document.body.style.overflow).toBe("");
    expect(document.activeElement).toBe(opener);
    opener.remove();
  });

  it("two stacked modals keep the page locked until the last one closes", () => {
    const { rerender } = render(
      <>
        <Modal open onOpenChange={vi.fn()} title="A">a</Modal>
        <Modal open nested onOpenChange={vi.fn()} title="B">b</Modal>
      </>,
    );
    rerender(
      <>
        <Modal open onOpenChange={vi.fn()} title="A">a</Modal>
        <Modal open={false} nested onOpenChange={vi.fn()} title="B">b</Modal>
      </>,
    );
    expect(document.body.style.overflow).toBe("hidden");
    cleanup();
    expect(document.body.style.overflow).toBe("");
  });
});

describe("Modal with something typed into it", () => {
  const typed = () => {
    const onOpenChange = vi.fn();
    render(
      <Modal open onOpenChange={onOpenChange}>
        <ModalContent>
          <ModalTitle>Booking</ModalTitle>
          <input aria-label="Customer" />
        </ModalContent>
      </Modal>,
    );
    fireEvent.input(screen.getByLabelText("Customer"), { target: { value: "Ravi" } });
    return onOpenChange;
  };
  const backdrop = () => document.querySelector('[data-ui="modal-overlay"]') as HTMLElement;

  it("asks before an outside click throws it away", () => {
    const onOpenChange = typed();
    fireEvent.click(backdrop());
    expect(screen.getByText("Discard your changes?")).toBeInTheDocument();
    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it("keeps the dialog on Keep editing, closes it on Discard", () => {
    const onOpenChange = typed();
    fireEvent.keyDown(document, { key: "Escape" });
    fireEvent.click(screen.getByRole("button", { name: "Keep editing" }));
    expect(screen.queryByText("Discard your changes?")).toBeNull();
    expect(onOpenChange).not.toHaveBeenCalled();

    fireEvent.keyDown(document, { key: "Escape" });
    fireEvent.click(screen.getByRole("button", { name: "Discard" }));
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("closes at once from the × button", () => {
    const onOpenChange = typed();
    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });
});

describe("Modal after a refused save", () => {
  it("brings the first wrong field into view", async () => {
    const scrolled = vi.fn();
    render(
      <Modal open onOpenChange={vi.fn()}>
        <ModalContent>
          <ModalTitle>Entry</ModalTitle>
          <input aria-label="Vehicle" aria-invalid="true" />
          <input aria-label="Driver" aria-invalid="true" />
          <ModalFooter>
            <button type="button">Save</button>
          </ModalFooter>
        </ModalContent>
      </Modal>,
    );
    const first = screen.getByLabelText("Vehicle");
    first.scrollIntoView = scrolled;
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    await vi.waitFor(() => expect(first).toHaveFocus());
    expect(scrolled).toHaveBeenCalled();
  });

  it("picks the field highest on screen when the sheet reorders its sections", async () => {
    render(
      <Modal open onOpenChange={vi.fn()}>
        <ModalContent>
          <ModalTitle>Entry</ModalTitle>
          <input aria-label="Owner" aria-invalid="true" />
          <input aria-label="Number" aria-invalid="true" />
          <ModalFooter>
            <button type="button">Save</button>
          </ModalFooter>
        </ModalContent>
      </Modal>,
    );
    const at = (top: number) => () => ({ top }) as DOMRect;
    screen.getByLabelText("Owner").getBoundingClientRect = at(600);
    screen.getByLabelText("Number").getBoundingClientRect = at(100);
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    await vi.waitFor(() => expect(screen.getByLabelText("Number")).toHaveFocus());
  });

  it("scrolls to a wrong search dropdown without opening it", async () => {
    const scrolled = vi.fn();
    render(
      <Modal open onOpenChange={vi.fn()}>
        <ModalContent>
          <ModalTitle>Entry</ModalTitle>
          <input role="combobox" aria-expanded="false" aria-controls="lender-list" aria-label="Lender" aria-invalid="true" />
          <ModalFooter>
            <button type="button">Save</button>
          </ModalFooter>
        </ModalContent>
      </Modal>,
    );
    const field = screen.getByLabelText("Lender");
    field.scrollIntoView = scrolled;
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    await vi.waitFor(() => expect(scrolled).toHaveBeenCalled());
    expect(field).not.toHaveFocus();
  });
});
