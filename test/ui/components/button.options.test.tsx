// @vitest-environment jsdom
import { describe, it, expect, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import { Button } from "@ui/components/button";
import { styleOf } from "@test/uiStyles";

afterEach(cleanup);

const Icon = ({ name }: { name: string }) => <svg data-testid={name} />;

describe("Button options", () => {
  it("puts icon before and trailingIcon after the label, hidden from screen readers", () => {
    render(
      <Button icon={<Icon name="lead" />} trailingIcon={<Icon name="trail" />}>
        Export
      </Button>,
    );
    const btn = screen.getByRole("button", { name: "Export" });
    const kids = Array.from(btn.childNodes);
    expect(kids[0]).toContainElement(screen.getByTestId("lead"));
    expect(kids[kids.length - 1]).toContainElement(screen.getByTestId("trail"));
    expect((kids[0] as HTMLElement).getAttribute("aria-hidden")).toBe("true");
    expect(styleOf(btn).gap).toBeDefined();
  });

  it("hiddenLabel keeps the label as the accessible name and makes the button square", () => {
    render(
      <Button hiddenLabel icon={<Icon name="plus" />}>
        Add vehicle
      </Button>,
    );
    const btn = screen.getByRole("button", { name: "Add vehicle" });
    const css = styleOf(btn);
    expect(css.width).toBe(css.height);
    expect(css["padding-inline"]).toBe("0");
  });

  it("while loading, the spinner replaces the leading icon instead of being added", () => {
    render(
      <Button loading icon={<Icon name="lead" />}>
        Save
      </Button>,
    );
    const btn = screen.getByRole("button", { name: "Save" });
    expect(screen.queryByTestId("lead")).toBeNull();
    expect(btn).toBeDisabled();
    expect(btn).toHaveAttribute("aria-busy", "true");
  });

  it("while loading with only a trailing icon, the spinner takes that place", () => {
    render(
      <Button loading trailingIcon={<Icon name="trail" />}>
        Next
      </Button>,
    );
    expect(screen.queryByTestId("trail")).toBeNull();
    const btn = screen.getByRole("button", { name: "Next" });
    expect(btn.lastChild).not.toBe(btn.firstChild);
  });

  it("fullWidth stretches and justify spreads the content", () => {
    render(
      <Button fullWidth justify="between" trailingIcon={<Icon name="chev" />}>
        Filters
      </Button>,
    );
    const css = styleOf(screen.getByRole("button", { name: "Filters" }));
    expect(css.width).toBe("100%");
    expect(css["justify-content"]).toBe("space-between");
  });

  it("a plain button gets none of the new rules", () => {
    render(<Button>Plain</Button>);
    const css = styleOf(screen.getByRole("button", { name: "Plain" }));
    expect(css.gap).toBeUndefined();
    expect(css.width).toBeUndefined();
  });
});

describe("icon-only Button in a crowded row", () => {
  it("does not shrink", () => {
    render(
      <Button hiddenLabel size="sm" icon={<svg />}>
        Next
      </Button>,
    );
    expect(styleOf(screen.getByRole("button", { name: "Next" }))["flex-shrink"]).toBe("0");
  });
});
