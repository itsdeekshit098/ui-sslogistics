// @vitest-environment jsdom
import { describe, it, expect, afterEach } from "vitest";
import { render, cleanup, screen } from "@testing-library/react";
import { RefreshRail } from "@ui/components/refreshRail";

afterEach(cleanup);

describe("RefreshRail", () => {
  it("renders nothing while idle", () => {
    const { container } = render(<RefreshRail active={false} />);
    expect(container.firstChild).toBeNull();
  });

  it("is a named progress bar while refreshing", () => {
    render(<RefreshRail active label="Refreshing trips" />);
    expect(screen.getByRole("progressbar", { name: "Refreshing trips" })).toBeTruthy();
  });
});
