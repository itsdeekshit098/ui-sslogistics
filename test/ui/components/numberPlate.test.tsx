// @vitest-environment jsdom
import { describe, it, expect, afterEach } from "vitest";
import { render, cleanup, screen } from "@testing-library/react";
import { NumberPlate } from "@ui/components/numberPlate";
import { styleOf, isInUiLayer } from "@test/uiStyles";

afterEach(cleanup);

describe("NumberPlate", () => {
  it("shows the number on the yellow plate", () => {
    render(<NumberPlate>TN 09 AB 1234</NumberPlate>);
    const plate = screen.getByText("TN 09 AB 1234");
    const css = styleOf(plate);
    expect(css["background-color"]).toBe("#ffd43b");
    expect(css["white-space"]).toBe("nowrap");
    expect(isInUiLayer(plate)).toBe(true);
  });

  it("spaces a number written without spaces, as the plate shows it", () => {
    render(<NumberPlate>ts09ud0456</NumberPlate>);
    expect(screen.getByText("TS 09 UD 0456")).toBeInTheDocument();
  });

  it("is taller for a heading", () => {
    render(<NumberPlate size="lg">TN 07 CD 5678</NumberPlate>);
    expect(styleOf(screen.getByText("TN 07 CD 5678")).height).toBe("2rem");
  });
});
