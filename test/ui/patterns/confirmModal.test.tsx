// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach, beforeEach } from "vitest";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import { ConfirmModal } from "@ui/patterns/confirmModal";
import { styleOf, hasLockedRule } from "@test/uiStyles";

const screenIs = (narrow: boolean) =>
  vi.stubGlobal("matchMedia", vi.fn().mockReturnValue({ matches: narrow, addEventListener: vi.fn(), removeEventListener: vi.fn() }));

beforeEach(() => screenIs(false));
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const base = { isOpen: true, onClose: vi.fn(), onConfirm: vi.fn(), title: "Delete loan", description: "Cannot be undone." };

describe("ConfirmModal", () => {
  it("shows the title and description and fires the right callbacks", () => {
    const onClose = vi.fn();
    const onConfirm = vi.fn();
    render(<ConfirmModal {...base} onClose={onClose} onConfirm={onConfirm} confirmText="Delete" />);
    expect(screen.getByText("Delete loan")).toBeInTheDocument();
    fireEvent.click(screen.getByTestId("components-confirmModal-confirmModal-button-2"));
    expect(onConfirm).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByTestId("components-confirmModal-confirmModal-button-1"));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("disables both buttons while loading and shows a spinner in the confirm button", () => {
    render(<ConfirmModal {...base} isLoading />);
    expect(screen.getByTestId("components-confirmModal-confirmModal-button-1")).toBeDisabled();
    const confirm = screen.getByTestId("components-confirmModal-confirmModal-button-2");
    expect(confirm).toBeDisabled();
    expect(confirm.querySelector("svg")).not.toBeNull();
  });

  it("stays open on Escape while loading, so a refusal is not lost", () => {
    const onClose = vi.fn();
    const { rerender } = render(<ConfirmModal {...base} onClose={onClose} isLoading />);
    fireEvent.keyDown(document, { key: "Escape" });
    expect(onClose).not.toHaveBeenCalled();
    rerender(<ConfirmModal {...base} onClose={onClose} />);
    fireEvent.keyDown(document, { key: "Escape" });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("shows an error as an alert", () => {
    render(<ConfirmModal {...base} error="Network down" />);
    expect(screen.getByRole("alert")).toHaveTextContent("Network down");
  });

  it("is a narrow dialog whose width is locked against caller classes", () => {
    render(<ConfirmModal {...base} />);
    const dialog = screen.getByRole("dialog");
    expect(hasLockedRule(dialog)).toBe(true);
    expect(dialog.getAttribute("style")).toBeNull();
  });

  it("shows what the action touches above the words, when given", () => {
    render(<ConfirmModal {...base} facts={[{ label: "Client", value: "Kakatiya Textiles" }, { label: "Advance", value: "₹5,000" }]} />);
    expect(screen.getByTestId("confirm-facts")).toHaveTextContent("ClientKakatiya TextilesAdvance₹5,000");
    expect(screen.getByRole("dialog", { name: "Delete loan" })).toBeInTheDocument();
  });

  it("keeps the centred layout with two equal buttons below 768px", () => {
    screenIs(true);
    render(<ConfirmModal {...base} />);
    expect(styleOf(screen.getByTestId("components-confirmModal-confirmModal-button-1")).flex).toBe("1");
  });

  it("fills the destructive button with red", () => {
    render(<ConfirmModal {...base} />);
    expect(styleOf(screen.getByTestId("components-confirmModal-confirmModal-button-2"))["background-color"]).toBe("var(--destructive)");
  });
});

describe("ConfirmModal on a phone", () => {
  const phone = {
    title: "Cancel this booking?",
    name: "Warangal → Hyderabad",
    lines: ["Fri 18 Dec · Kakatiya Textiles", null],
    warning: "You received ₹5,000 as advance.",
    text: "It moves to Cancelled.",
    confirmText: "Cancel booking",
  };
  it("shows the record, the warning, what will happen, and a red button that names the action", () => {
    screenIs(true);
    const onClose = vi.fn();
    const onConfirm = vi.fn();
    render(<ConfirmModal {...base} onClose={onClose} onConfirm={onConfirm} phone={phone} />);
    expect(screen.getByRole("dialog", { name: "Cancel this booking?" })).toBeInTheDocument();
    expect(screen.getByTestId("confirm-record")).toHaveTextContent("Warangal → HyderabadFri 18 Dec · Kakatiya Textiles");
    expect(screen.getByRole("alert")).toHaveTextContent("You received ₹5,000 as advance.");
    expect(screen.getByText("It moves to Cancelled.")).toBeInTheDocument();
    expect(screen.queryByText("Cannot be undone.")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Cancel booking" }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole("button", { name: "Keep it" }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("locks while saving and keeps a refusal on screen", () => {
    screenIs(true);
    const onClose = vi.fn();
    const { rerender } = render(<ConfirmModal {...base} onClose={onClose} phone={phone} isLoading />);
    expect(screen.getByRole("button", { name: "Keep it" })).toBeDisabled();
    expect(screen.getByRole("button", { name: /Cancel booking/ })).toBeDisabled();
    fireEvent.keyDown(document, { key: "Escape" });
    expect(onClose).not.toHaveBeenCalled();
    rerender(<ConfirmModal {...base} onClose={onClose} phone={{ ...phone, warning: null }} error="Already completed" />);
    expect(screen.getByRole("alert")).toHaveTextContent("Already completed");
  });

  it("shows the same words on a wider screen, with the record in a box", () => {
    render(<ConfirmModal {...base} confirmText="Delete" phone={phone} />);
    expect(screen.getByRole("dialog", { name: phone.title })).toBeInTheDocument();
    expect(screen.getByTestId("confirm-record")).toHaveTextContent(phone.name);
    expect(screen.getByRole("button", { name: "Keep it" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: phone.confirmText })).toBeInTheDocument();
  });

  it("lets a wider screen say it differently", () => {
    render(<ConfirmModal {...base} phone={{ ...phone, keepText: "Keep booking", wideText: "It moves to Cancelled." }} />);
    expect(screen.getByRole("button", { name: "Keep booking" })).toBeInTheDocument();
    expect(screen.getByText("It moves to Cancelled.")).toBeInTheDocument();
  });

  it("keeps the dialog as it was on a phone when no phone words are given", () => {
    screenIs(true);
    render(<ConfirmModal {...base} />);
    expect(screen.getByRole("button", { name: "Cancel" })).toBeInTheDocument();
  });
});
