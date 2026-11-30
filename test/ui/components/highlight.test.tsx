// @vitest-environment jsdom
import { describe, it, expect, afterEach } from "vitest";
import { render, cleanup } from "@testing-library/react";
import { Highlight, getHighlightSegments } from "@ui/components/highlight";
import { isInUiLayer } from "@test/uiStyles";

afterEach(cleanup);

describe("getHighlightSegments", () => {
  it("returns the text whole for an empty or blank query", () => {
    expect(getHighlightSegments("KA 01 AB 1234", "")).toEqual([{ text: "KA 01 AB 1234", highlighted: false }]);
    expect(getHighlightSegments("KA 01 AB 1234", "   ")).toEqual([{ text: "KA 01 AB 1234", highlighted: false }]);
  });

  it("returns the text whole when nothing matches", () => {
    expect(getHighlightSegments("KA 01 AB 1234", "zz")).toEqual([{ text: "KA 01 AB 1234", highlighted: false }]);
  });

  it("marks a match at the start, middle and end", () => {
    expect(getHighlightSegments("KA01AB1234", "ka")).toEqual([
      { text: "KA", highlighted: true },
      { text: "01AB1234", highlighted: false },
    ]);
    expect(getHighlightSegments("KA01AB1234", "01ab")).toEqual([
      { text: "KA", highlighted: false },
      { text: "01AB", highlighted: true },
      { text: "1234", highlighted: false },
    ]);
    expect(getHighlightSegments("KA01AB1234", "1234")).toEqual([
      { text: "KA01AB", highlighted: false },
      { text: "1234", highlighted: true },
    ]);
  });

  it("ignores capitals and spaces, and keeps the original spacing in the marked part", () => {
    expect(getHighlightSegments("KA 01 AB 1234", "ka01")).toEqual([
      { text: "KA 01", highlighted: true },
      { text: " AB 1234", highlighted: false },
    ]);
    expect(getHighlightSegments("KA 01 AB 1234", "a 0 1 a")).toEqual([
      { text: "K", highlighted: false },
      { text: "A 01 A", highlighted: true },
      { text: "B 1234", highlighted: false },
    ]);
  });

  it("marks only the first match", () => {
    const segments = getHighlightSegments("11 11", "1");
    expect(segments.filter((s) => s.highlighted)).toHaveLength(1);
  });
});

describe("Highlight", () => {
  it("renders the text with no mark when there is no query", () => {
    const { container } = render(<Highlight text="KA 01" query="" />);
    expect(container.querySelector("mark")).toBeNull();
    expect(container).toHaveTextContent("KA 01");
  });

  it("wraps the match in a mark and keeps the full text readable", () => {
    const { container } = render(<Highlight text="KA 01 AB 1234" query="ka01" />);
    expect(container.querySelector("mark")).toHaveTextContent("KA 01");
    expect(container.firstElementChild).toHaveTextContent("KA 01 AB 1234");
  });

  it("passes span attributes through", () => {
    const { container } = render(<Highlight text="x" query="" data-testid="v" />);
    expect(container.querySelector('[data-ui="highlight"]')).toHaveAttribute("data-testid", "v");
  });

  it("styles the mark inside the ui cascade layer", () => {
    const { container } = render(<Highlight text="KA 01" query="ka" />);
    expect(isInUiLayer(container.querySelector("mark") as HTMLElement)).toBe(true);
  });
});
