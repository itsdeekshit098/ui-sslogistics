// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { TruncatedText } from "@ui/components/truncatedText";

const LONG = "Heavy Commercial Vehicle (HCV)";

/** jsdom has no layout, so the two widths the component compares are set here. */
function setWidths(scrollWidth: number, clientWidth: number) {
  vi.spyOn(Element.prototype, "scrollWidth", "get").mockReturnValue(scrollWidth);
  vi.spyOn(Element.prototype, "clientWidth", "get").mockReturnValue(clientWidth);
}

function hover() {
  fireEvent.mouseEnter(screen.getByText(LONG).parentElement as HTMLElement);
  act(() => {
    vi.runAllTimers();
  });
}

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      disconnect() {}
    },
  );
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("TruncatedText", () => {
  it("shows the full text in a tooltip when it is cut off", () => {
    setWidths(300, 150);
    render(<TruncatedText text={LONG} />);

    hover();

    expect(screen.getAllByText(LONG)).toHaveLength(2);
  });

  it("has no tooltip when the text fits", () => {
    setWidths(150, 150);
    render(<TruncatedText text={LONG} />);

    hover();

    expect(screen.getAllByText(LONG)).toHaveLength(1);
  });
});
