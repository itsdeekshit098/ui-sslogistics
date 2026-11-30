// @vitest-environment jsdom
import { fireEvent, render, screen, act } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Accordion, AccordionItem } from "@ui/components/accordion";
import { Alert } from "@ui/components/alert";
import { Button } from "@ui/components/button";
import { Chip } from "@ui/components/chip";
import { Input } from "@ui/components/input";
import { ToastProvider, useToast } from "@ui/components/toast";
import { media } from "@ui/tokens/media";
import { control } from "@ui/tokens/tokens";
import { isInUiLayer, styleOf } from "@test/uiStyles";

describe("Button href", () => {
  it("draws a link with the button's look, safe when it opens a new tab", () => {
    render(<Button href="https://example.com/a.pdf" target="_blank" type="button">Open</Button>);
    const link = screen.getByRole("link", { name: "Open" });
    expect(link).toHaveAttribute("href", "https://example.com/a.pdf");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
    expect(link).not.toHaveAttribute("type");
    expect(isInUiLayer(link)).toBe(true);
  });

  it("cannot be followed or clicked while disabled or loading", () => {
    const onClick = vi.fn();
    render(
      <>
        <Button href="/x" disabled onClick={onClick}>Off</Button>
        <Button href="/y" loading onClick={onClick}>Busy</Button>
      </>,
    );
    for (const name of ["Off", "Busy"]) {
      const link = screen.getByRole("link", { name });
      expect(link).not.toHaveAttribute("href");
      expect(link).toHaveAttribute("aria-disabled", "true");
      fireEvent.click(link);
    }
    expect(onClick).not.toHaveBeenCalled();
  });
});

describe("Input size and clear button", () => {
  it("sets the height only when a size is asked for", () => {
    render(
      <>
        <Input aria-label="plain" />
        <Input aria-label="small" fieldSize="sm" />
      </>,
    );
    const desktop = { media: media.desktop.replace("@media ", "") };
    expect(styleOf(screen.getByLabelText("plain"), desktop).height).toBe(control.height);
    expect(styleOf(screen.getByLabelText("small"), desktop).height).toBe(control.heightSm);
    expect(screen.getByLabelText("small")).not.toHaveAttribute("size");
  });

  it("names the × button as asked", () => {
    render(<Input aria-label="q" defaultValue="abc" clearable clearLabel="Clear search" clearTestId="q-clear" />);
    fireEvent.click(screen.getByRole("button", { name: "Clear search" }));
    expect(screen.getByLabelText("q")).toHaveValue("");
  });
});

describe("Chip and Alert options", () => {
  it("shows a chip's icons without adding them to its name", () => {
    render(<Chip onClick={() => {}} size="lg" icon={<svg data-testid="lead" />} trailingIcon={<svg data-testid="trail" />}>Diesel</Chip>);
    expect(screen.getByRole("button", { name: "Diesel" })).toContainElement(screen.getByTestId("lead"));
    expect(screen.getByTestId("trail")).toBeInTheDocument();
  });

  it("puts the alert's buttons under the message when asked", () => {
    render(<Alert actionsPosition="bottom" action={<button>Retry</button>}>Failed</Alert>);
    const message = screen.getByText("Failed");
    expect(message.parentElement).toContainElement(screen.getByRole("button", { name: "Retry" }));
  });
});

describe("Toast options", () => {
  function Raise() {
    const { toast } = useToast();
    return <button onClick={() => toast({ title: `n${Math.random()}`, icon: <svg data-testid="ic" />, duration: 0 })}>go</button>;
  }

  it("keeps at most maxVisible and draws the icon", () => {
    render(
      <ToastProvider position="top-center" maxVisible={2}>
        <Raise />
      </ToastProvider>,
    );
    for (let i = 0; i < 3; i++) act(() => void fireEvent.click(screen.getByText("go")));
    expect(screen.getAllByTestId("ic")).toHaveLength(2);
  });
});

describe("Accordion", () => {
  it("opens and closes a section by its heading", () => {
    const onOpenChange = vi.fn();
    render(
      <Accordion>
        <AccordionItem title="Papers" description="RC, FC" onOpenChange={onOpenChange}>Body</AccordionItem>
      </Accordion>,
    );
    const details = screen.getByText("Papers").closest("details")!;
    expect(details.open).toBe(false);
    act(() => {
      details.open = true;
      fireEvent(details, new Event("toggle"));
    });
    expect(onOpenChange).toHaveBeenCalledWith(true);
  });

  it("shares one name between sections only with singleExpand", () => {
    render(
      <>
        <Accordion singleExpand>
          <AccordionItem title="A">a</AccordionItem>
          <AccordionItem title="B">b</AccordionItem>
        </Accordion>
        <Accordion>
          <AccordionItem title="C">c</AccordionItem>
        </Accordion>
      </>,
    );
    const nameOf = (t: string) => screen.getByText(t).closest("details")!.getAttribute("name");
    expect(nameOf("A")).toBeTruthy();
    expect(nameOf("A")).toBe(nameOf("B"));
    expect(nameOf("C")).toBeNull();
  });

  it("does not open a disabled section", () => {
    render(
      <Accordion>
        <AccordionItem title="Locked" disabled>x</AccordionItem>
      </Accordion>,
    );
    const summary = screen.getByText("Locked").closest("summary")!;
    expect(fireEvent.click(summary)).toBe(false);
  });
});
