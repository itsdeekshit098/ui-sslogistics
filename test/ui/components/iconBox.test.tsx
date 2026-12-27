// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render } from "@testing-library/react";
import { IconBox } from "@ui/components/iconBox";
import { isInUiLayer, styleOf } from "@test/uiStyles";

afterEach(cleanup);

describe("IconBox", () => {
  it("is hidden from screen readers and takes its tone's colours", () => {
    const { container } = render(<IconBox tone="danger">i</IconBox>);
    const box = container.firstElementChild as HTMLElement;
    expect(box).toHaveAttribute("aria-hidden", "true");
    expect(isInUiLayer(box)).toBe(true);
    expect(styleOf(box)["background-color"]).toContain("--destructive-subtle");
    expect(styleOf(box).width).toBeTruthy();
  });
});
