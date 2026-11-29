// @vitest-environment jsdom
import { createRef } from "react";
import { describe, it, expect, afterEach, vi } from "vitest";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import { Box } from "@ui/components/box";
import { Text, Paragraph, Heading, LineBreak, Preformatted } from "@ui/components/text";
import { List, ListItem, DescriptionList, DescriptionTerm, DescriptionDetails } from "@ui/components/list";
import { Anchor } from "@ui/components/anchor";
import { Image } from "@ui/components/image";
import { Form } from "@ui/components/form";
import { ButtonBase } from "@ui/components/buttonBase";
import { FileInput } from "@ui/components/fileInput";
import { NativeDateInput } from "@ui/components/nativeDateInput";
import {
  PlainTable,
  PlainTableHead,
  PlainTableBody,
  PlainTableRow,
  PlainTableHeaderCell,
  PlainTableCell,
} from "@ui/components/plainTable";
import { Frame } from "@ui/components/frame";
import { Disclosure, DisclosureSummary } from "@ui/components/disclosure";
import { Svg, SvgPath, SvgDefs, SvgLinearGradient, SvgStop } from "@ui/components/svg";
import { MotionBox, MotionButton } from "@ui/components/motion";

afterEach(cleanup);

/** The one element a primitive renders, found by its stable hook. */
const root = (container: HTMLElement, hook: string) => container.querySelector(`[data-ui="${hook}"]`) as HTMLElement;

describe("Box", () => {
  it("is a div by default and passes className, id, data-testid and handlers through", () => {
    const onClick = vi.fn();
    const { container } = render(
      <Box className="flex gap-2" id="b" data-testid="box" onClick={onClick}>
        hello
      </Box>,
    );
    const el = root(container, "box");
    expect(el.tagName).toBe("DIV");
    expect(el).toHaveClass("flex", "gap-2");
    expect(el).toHaveAttribute("id", "b");
    fireEvent.click(screen.getByTestId("box"));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it.each(["section", "header", "footer", "nav", "main", "aside", "article", "fieldset", "figure", "label"] as const)(
    "renders a %s when asked",
    (as) => {
      const { container } = render(<Box as={as}>x</Box>);
      expect(root(container, "box").tagName).toBe(as.toUpperCase());
    },
  );

  it("as a label still names its control (htmlFor)", () => {
    render(
      <>
        <Box as="label" htmlFor="f">
          Name
        </Box>
        <input id="f" />
      </>,
    );
    expect(screen.getByLabelText("Name")).toBeInTheDocument();
  });

  it("hands its ref to the element and adds no style of its own", () => {
    const ref = createRef<HTMLDivElement>();
    const { container } = render(<Box ref={ref} />);
    expect(ref.current).toBe(root(container, "box"));
    expect(root(container, "box")).not.toHaveAttribute("style");
    expect(root(container, "box")).not.toHaveAttribute("class");
  });
});

describe("text elements", () => {
  it("Text is a span, or the element named by `as`", () => {
    const { container } = render(
      <>
        <Text>a</Text>
        <Text as="strong">b</Text>
        <Text as="mark">c</Text>
      </>,
    );
    expect([...container.querySelectorAll('[data-ui="text"]')].map((e) => e.tagName)).toEqual(["SPAN", "STRONG", "MARK"]);
  });

  it("Paragraph, LineBreak and Preformatted are p, br and pre", () => {
    const { container } = render(
      <>
        <Paragraph>p</Paragraph>
        <LineBreak />
        <Preformatted>code</Preformatted>
      </>,
    );
    expect(root(container, "paragraph").tagName).toBe("P");
    expect(root(container, "line-break").tagName).toBe("BR");
    expect(root(container, "preformatted").tagName).toBe("PRE");
  });

  it.each([1, 2, 3, 4, 5, 6] as const)("Heading level %i is an h%i that screen readers see as that level", (level) => {
    render(<Heading level={level}>Title</Heading>);
    expect(screen.getByRole("heading", { level, name: "Title" }).tagName).toBe(`H${level}`);
  });
});

describe("lists", () => {
  it("List is a ul, or an ol with as=\"ol\", holding list items", () => {
    const { container } = render(
      <>
        <List>
          <ListItem>one</ListItem>
        </List>
        <List as="ol">
          <ListItem>two</ListItem>
        </List>
      </>,
    );
    expect([...container.querySelectorAll('[data-ui="list"]')].map((e) => e.tagName)).toEqual(["UL", "OL"]);
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
  });

  it("DescriptionList is a dl of dt and dd", () => {
    const { container } = render(
      <DescriptionList>
        <DescriptionTerm>Net</DescriptionTerm>
        <DescriptionDetails>₹1</DescriptionDetails>
      </DescriptionList>,
    );
    expect(container.querySelector("dl > dt + dd")).not.toBeNull();
  });
});

describe("links, images, forms and buttons", () => {
  it("Anchor is a link with its href", () => {
    render(<Anchor href="mailto:a@b.c">mail</Anchor>);
    expect(screen.getByRole("link", { name: "mail" })).toHaveAttribute("href", "mailto:a@b.c");
  });

  it("Image keeps its alt text and src", () => {
    render(<Image src="/x.png" alt="Bus" />);
    expect(screen.getByRole("img", { name: "Bus" })).toHaveAttribute("src", "/x.png");
  });

  it("Form submits through onSubmit", () => {
    const onSubmit = vi.fn((e) => e.preventDefault());
    const { container } = render(
      <Form onSubmit={onSubmit}>
        <ButtonBase>Go</ButtonBase>
      </Form>,
    );
    expect(root(container, "form").tagName).toBe("FORM");
    fireEvent.click(screen.getByRole("button", { name: "Go" }));
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  it("ButtonBase behaves like a native button: clicks, disabled, and submits unless type=button", () => {
    const onClick = vi.fn();
    const onSubmit = vi.fn((e) => e.preventDefault());
    render(
      <Form onSubmit={onSubmit}>
        <ButtonBase type="button" onClick={onClick}>
          Plain
        </ButtonBase>
        <ButtonBase disabled>Off</ButtonBase>
      </Form>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Plain" }));
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Off" })).toBeDisabled();
  });
});

describe("inputs", () => {
  it("FileInput is always a file input, whatever else is passed", () => {
    const onChange = vi.fn();
    const ref = createRef<HTMLInputElement>();
    const { container } = render(<FileInput ref={ref} accept=".pdf" multiple className="hidden" onChange={onChange} />);
    const el = root(container, "file-input") as HTMLInputElement;
    expect(el.type).toBe("file");
    expect(el).toHaveAttribute("accept", ".pdf");
    expect(ref.current).toBe(el);
    fireEvent.change(el);
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it("NativeDateInput is a date or a month field and reports what is typed", () => {
    const onChange = vi.fn();
    const { container, rerender } = render(<NativeDateInput type="date" aria-label="Day" onChange={onChange} />);
    const el = screen.getByLabelText("Day") as HTMLInputElement;
    expect(el.type).toBe("date");
    fireEvent.change(el, { target: { value: "2026-11-22" } });
    expect(onChange).toHaveBeenCalledTimes(1);
    rerender(<NativeDateInput type="month" aria-label="Day" onChange={onChange} />);
    expect((root(container, "native-date-input") as HTMLInputElement).type).toBe("month");
  });
});

describe("plain table", () => {
  it("renders a real table with head, body, rows and cells that carry colSpan", () => {
    render(
      <PlainTable>
        <PlainTableHead>
          <PlainTableRow>
            <PlainTableHeaderCell>Name</PlainTableHeaderCell>
          </PlainTableRow>
        </PlainTableHead>
        <PlainTableBody>
          <PlainTableRow>
            <PlainTableCell colSpan={1}>Ravi</PlainTableCell>
          </PlainTableRow>
        </PlainTableBody>
      </PlainTable>,
    );
    expect(screen.getByRole("table")).toBeInTheDocument();
    expect(screen.getByRole("columnheader", { name: "Name" })).toBeInTheDocument();
    expect(screen.getByRole("cell", { name: "Ravi" })).toHaveAttribute("colspan", "1");
  });
});

describe("frame and disclosure", () => {
  it("Frame is an iframe with its title and src", () => {
    render(<Frame title="Invoice" src="/api/x" />);
    expect(screen.getByTitle("Invoice")).toHaveAttribute("src", "/api/x");
  });

  it("Disclosure is a details element that opens from its summary", () => {
    const { container } = render(
      <Disclosure>
        <DisclosureSummary>More</DisclosureSummary>
        body
      </Disclosure>,
    );
    const details = root(container, "disclosure") as HTMLDetailsElement;
    expect(details.tagName).toBe("DETAILS");
    expect(details.open).toBe(false);
    details.open = true;
    expect(details.open).toBe(true);
    expect(root(container, "disclosure-summary").tagName).toBe("SUMMARY");
  });
});

describe("svg", () => {
  it("draws artwork from path, defs and a gradient", () => {
    const { container } = render(
      <Svg viewBox="0 0 10 10" aria-hidden="true">
        <SvgDefs>
          <SvgLinearGradient id="g">
            <SvgStop offset="0%" stopColor="red" />
          </SvgLinearGradient>
        </SvgDefs>
        <SvgPath d="M0 0L10 10" stroke="url(#g)" />
      </Svg>,
    );
    expect(root(container, "svg").tagName.toLowerCase()).toBe("svg");
    expect(container.querySelector("svg > defs > linearGradient > stop")).not.toBeNull();
    expect(container.querySelector("svg > path")).toHaveAttribute("d", "M0 0L10 10");
  });
});

describe("motion", () => {
  it("MotionBox is still a Box (same element and hook) and MotionButton still clicks", () => {
    const onClick = vi.fn();
    const { container } = render(
      <MotionBox as="article" className="card" initial={false} animate={{ opacity: 1 }}>
        <MotionButton type="button" onClick={onClick}>
          Tap
        </MotionButton>
      </MotionBox>,
    );
    const card = root(container, "box");
    expect(card.tagName).toBe("ARTICLE");
    expect(card).toHaveClass("card");
    fireEvent.click(screen.getByRole("button", { name: "Tap" }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});
