// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import { ErrorState } from "@ui/patterns/errorState";
import { styleOf, isInUiLayer } from "@test/uiStyles";

const screenSize = vi.hoisted(() => ({ phone: true }));
vi.mock("@ui/hooks/useIsMobile", () => ({ useIsMobile: () => screenSize.phone }));

afterEach(() => {
  cleanup();
  screenSize.phone = true;
});

describe("ErrorState", () => {
  it("renders default title and description", () => {
    render(<ErrorState />);
    expect(screen.getByTestId("error-state-title")).toHaveTextContent("Something went wrong");
    expect(screen.getByTestId("error-state-description")).toHaveTextContent(
      /couldn.t load the data/i,
    );
  });

  it("has its own words on desktop, and no spinning icon until it is trying", () => {
    screenSize.phone = false;
    const { container, rerender } = render(<ErrorState onRetry={() => {}} />);
    expect(screen.getByTestId("error-state-title")).toHaveTextContent("The list did not load");
    expect(screen.getByTestId("error-state-description")).toHaveTextContent("Your data is safe. Check the internet and try again.");
    expect(screen.getByTestId("error-state-retry-btn")).toHaveTextContent("Try again");
    expect(container.querySelector("button svg")).toBeNull();
    rerender(<ErrorState onRetry={() => {}} retrying />);
    expect(container.querySelector("button svg")).not.toBeNull();
  });

  it("renders custom title/description when given", () => {
    render(<ErrorState title="Load failed" description="Try later." />);
    expect(screen.getByTestId("error-state-title")).toHaveTextContent("Load failed");
    expect(screen.getByTestId("error-state-description")).toHaveTextContent("Try later.");
  });

  it("does not render a retry button when onRetry is not provided", () => {
    render(<ErrorState />);
    expect(screen.queryByTestId("error-state-retry-btn")).toBeNull();
  });

  it("renders a retry button and calls onRetry when clicked", () => {
    const onRetry = vi.fn();
    render(<ErrorState onRetry={onRetry} />);
    fireEvent.click(screen.getByTestId("error-state-retry-btn"));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("shows 'Retrying...' and disables the button while retrying", () => {
    render(<ErrorState onRetry={vi.fn()} retrying />);
    const btn = screen.getByTestId("error-state-retry-btn");
    expect(btn).toBeDisabled();
    expect(btn).toHaveTextContent("Retrying...");
  });

  it("uses a custom retryLabel when not retrying", () => {
    render(<ErrorState onRetry={vi.fn()} retryLabel="Reload" />);
    expect(screen.getByTestId("error-state-retry-btn")).toHaveTextContent("Reload");
  });
});

describe("ErrorState styles", () => {
  it("is a centred column in the ui layer", () => {
    render(<ErrorState />);
    const root = screen.getByTestId("error-state");
    expect(isInUiLayer(root)).toBe(true);
    expect(styleOf(root)["flex-direction"]).toBe("column");
    expect(root.getAttribute("style")).toBeNull();
  });

  it("tints the icon tile with the destructive colour", () => {
    render(<ErrorState />);
    const box = screen.getByTestId("error-state").firstElementChild as HTMLElement;
    expect(styleOf(box)["background-color"]).toContain("var(--destructive) 10%");
  });

  it("spins the retry icon only while retrying", () => {
    const { container, rerender } = render(<ErrorState onRetry={() => {}} />);
    const icon = () => container.querySelector("button svg") as SVGElement;
    expect(styleOf(icon()).animation).toBeUndefined();
    rerender(<ErrorState onRetry={() => {}} retrying />);
    expect(styleOf(icon()).animation).toContain("1s linear infinite");
  });

  it("offers a way off the page only when it is given one", () => {
    const back = vi.fn();
    const { rerender } = render(<ErrorState onRetry={() => {}} />);
    expect(screen.queryByTestId("error-state-back-btn")).toBeNull();
    rerender(<ErrorState onRetry={() => {}} onBack={back} backLabel="All loans" />);
    fireEvent.click(screen.getByRole("button", { name: "All loans" }));
    expect(back).toHaveBeenCalledOnce();
  });
});
