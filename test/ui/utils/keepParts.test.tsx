// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render } from "@testing-library/react";
import { keepParts } from "@ui/utils/keepParts";

afterEach(cleanup);

describe("keepParts", () => {
  it("keeps each part of a · line in one piece, with the · on the part before", () => {
    const { container } = render(<span>{keepParts("Hitech City · 2 × Bus · Last paid 12 Oct")}</span>);
    const parts = Array.from(container.querySelectorAll("span > span")).map((s) => s.textContent);
    expect(parts).toEqual(["Hitech City ·", "2 × Bus ·", "Last paid 12 Oct"]);
    expect(container.textContent).toBe("Hitech City · 2 × Bus · Last paid 12 Oct");
  });

  it("leaves anything else as it was", () => {
    expect(keepParts("Just one part")).toBe("Just one part");
    const node = <b>x · y</b>;
    expect(keepParts(node)).toBe(node);
    expect(keepParts(null)).toBeNull();
  });
});
