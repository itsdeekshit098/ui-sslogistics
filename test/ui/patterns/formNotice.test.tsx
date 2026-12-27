// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { FormNotice } from "@ui/patterns/formNotice";

afterEach(cleanup);

describe("FormNotice", () => {
  it("draws nothing when nothing is wrong", () => {
    const { container } = render(<FormNotice />);
    expect(container).toBeEmptyDOMElement();
  });

  it("counts what needs fixing, one or many, before any server message", () => {
    const { rerender } = render(<FormNotice problems={1} error="No" />);
    expect(screen.getByRole("alert")).toHaveTextContent("1 thing needs fixing before you can save.");
    rerender(<FormNotice problems={2} />);
    expect(screen.getByRole("alert")).toHaveTextContent("2 things need fixing before you can save.");
  });

  it("shows the server's words, with no button unless a retry is given", () => {
    render(<FormNotice error="This driver is not active." />);
    expect(screen.getByRole("alert")).toHaveTextContent("This driver is not active.");
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("says nothing typed is lost when offline, and locks the button while trying again", () => {
    const onRetry = vi.fn();
    const { rerender } = render(<FormNotice offline onRetry={onRetry} />);
    expect(screen.getByRole("alert")).toHaveTextContent("What you typed is still here.");
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(onRetry).toHaveBeenCalledOnce();
    rerender(<FormNotice offline onRetry={onRetry} retrying />);
    expect(screen.getByRole("button", { name: "Saving…" })).toBeDisabled();
  });
});
