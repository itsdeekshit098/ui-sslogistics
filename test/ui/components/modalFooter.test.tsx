// @vitest-environment jsdom
import { describe, it, expect, afterEach, vi } from "vitest";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import { Modal, ModalContent, ModalFooter, ModalTitle } from "@ui/components/modal";

afterEach(cleanup);

function Dialog({ saving, close, save }: { saving: boolean; close: (open: boolean) => void; save: () => void }) {
  return (
    <Modal open onOpenChange={close}>
      <ModalContent>
        <ModalTitle>Edit</ModalTitle>
        <ModalFooter secondaryAction={{ label: "Cancel" }} primaryAction={{ label: "Save", onClick: save, loading: saving }} />
      </ModalContent>
    </Modal>
  );
}

describe("ModalFooter actions", () => {
  it("saves without closing, and Cancel closes", () => {
    const close = vi.fn();
    const save = vi.fn();
    render(<Dialog saving={false} close={close} save={save} />);
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(save).toHaveBeenCalledOnce();
    expect(close).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(close).toHaveBeenCalledWith(false);
  });

  it("holds the dialog open while saving", () => {
    const close = vi.fn();
    const { rerender } = render(<Dialog saving close={close} save={() => {}} />);
    expect(screen.getByRole("button", { name: "Cancel" })).toBeDisabled();
    fireEvent.keyDown(document, { key: "Escape" });
    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(close).not.toHaveBeenCalled();

    rerender(<Dialog saving={false} close={close} save={() => {}} />);
    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(close).toHaveBeenCalledWith(false);
  });
});
