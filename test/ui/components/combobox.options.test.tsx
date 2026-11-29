// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach, beforeEach } from "vitest";
import { useState, type ComponentProps } from "react";
import { render, screen, fireEvent, cleanup, act } from "@testing-library/react";
import { Combobox } from "@ui/components/combobox";

interface Opt {
  id: string;
  label: string;
  kind: string;
  model?: string;
  retired?: boolean;
}

const options: Opt[] = [
  { id: "1", label: "TN 38 BX 4021", kind: "Tipper", model: "Tata" },
  { id: "2", label: "TN 38 CD 1187", kind: "Bus", retired: true },
  { id: "3", label: "KA 01 AB 7733", kind: "Tipper" },
  { id: "4", label: "TN 37 ZZ 0001", kind: "Bus" },
];

type Extra = Partial<ComponentProps<typeof Combobox<Opt>>>;

function Harness(extra: Extra) {
  const [value, setValue] = useState("");
  return (
    <Combobox<Opt>
      options={options}
      value={value}
      onValueChange={(v) => setValue(v)}
      getOptionLabel={(o) => o.label}
      getOptionValue={(o) => o.id}
      getOptionKeywords={(o) => (o.model ? [o.model] : [])}
      {...extra}
    />
  );
}

beforeEach(() => {
  vi.stubGlobal(
    "matchMedia",
    vi.fn().mockReturnValue({ matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() }),
  );
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

const field = () => screen.getByRole("combobox");
const shown = () => screen.queryAllByRole("option").map((o) => o.textContent);
const type = (text: string) => fireEvent.change(field(), { target: { value: text } });

describe("Combobox options", () => {
  it("maxOptions caps the list", () => {
    render(<Harness maxOptions={2} />);
    fireEvent.focus(field());
    expect(shown()).toHaveLength(2);
  });

  it("minChars keeps the list shut until enough is typed", () => {
    render(<Harness minChars={2} />);
    fireEvent.focus(field());
    expect(screen.queryByRole("listbox")).toBeNull();
    type("T");
    expect(screen.queryByRole("listbox")).toBeNull();
    type("TN");
    expect(shown().length).toBeGreaterThan(0);
  });

  it("openOnFocus={false} waits for typing", () => {
    render(<Harness openOnFocus={false} />);
    fireEvent.focus(field());
    expect(screen.queryByRole("listbox")).toBeNull();
    type("KA");
    expect(shown()).toEqual(["KA 01 AB 7733"]);
  });

  it("matchLabelOnly ignores the keywords", () => {
    render(<Harness matchLabelOnly />);
    fireEvent.focus(field());
    type("tata");
    expect(shown()).toEqual([]);
  });

  it("filter={false} shows the options as given; a function filters by your rule", () => {
    render(<Harness filter={false} />);
    fireEvent.focus(field());
    type("zzz");
    expect(shown()).toHaveLength(4);
    cleanup();
    render(<Harness filter={(o, q) => o.kind.toLowerCase() === q.toLowerCase()} />);
    fireEvent.focus(field());
    type("bus");
    expect(shown()).toEqual(["TN 38 CD 1187", "TN 37 ZZ 0001"]);
  });

  it("onSearch waits for typing to pause; onInputChange does not", () => {
    vi.useFakeTimers();
    const onSearch = vi.fn();
    const onInputChange = vi.fn();
    render(<Harness filter={false} onSearch={onSearch} onInputChange={onInputChange} debounce={300} />);
    fireEvent.focus(field());
    type("T");
    type("TN");
    expect(onInputChange).toHaveBeenLastCalledWith("TN");
    expect(onSearch).not.toHaveBeenCalled();
    act(() => {
      vi.advanceTimersByTime(300);
    });
    expect(onSearch).toHaveBeenCalledTimes(1);
    expect(onSearch).toHaveBeenCalledWith("TN");
  });

  it("disabled options can't be picked and the arrow keys skip them", () => {
    const onValueChange = vi.fn();
    render(
      <Combobox<Opt>
        options={options}
        value=""
        onValueChange={onValueChange}
        getOptionLabel={(o) => o.label}
        getOptionValue={(o) => o.id}
        getOptionDisabled={(o) => Boolean(o.retired)}
      />,
    );
    fireEvent.focus(field());
    const retired = screen.getByRole("option", { name: "TN 38 CD 1187" });
    expect(retired).toHaveAttribute("aria-disabled", "true");
    fireEvent.click(retired);
    expect(onValueChange).not.toHaveBeenCalled();
    // First option highlighted; one step down skips the retired bus.
    fireEvent.keyDown(field(), { key: "ArrowDown" });
    fireEvent.keyDown(field(), { key: "Enter" });
    expect(onValueChange).toHaveBeenCalledWith("3", options[2]);
  });

  it("groups options under headings, in the order the keyboard walks them", () => {
    render(<Harness getOptionGroup={(o) => o.kind} />);
    fireEvent.focus(field());
    expect(screen.getByText("Tipper")).toBeTruthy();
    expect(screen.getByText("Bus")).toBeTruthy();
    expect(shown()).toEqual(["TN 38 BX 4021", "KA 01 AB 7733", "TN 38 CD 1187", "TN 37 ZZ 0001"]);
  });

  it("highlightMatches marks the typed text", () => {
    render(<Harness highlightMatches />);
    fireEvent.focus(field());
    type("ka01");
    expect(document.querySelector("mark")?.textContent).toBe("KA 01");
  });

  it("renderOption draws the row", () => {
    render(<Harness renderOption={(o, s) => `${o.kind}: ${o.label}${s.highlighted ? " *" : ""}`} />);
    fireEvent.focus(field());
    expect(shown()[0]).toBe("Tipper: TN 38 BX 4021 *");
  });

  it("loading shows a spinner and the loading message while there are no options", () => {
    render(
      <Combobox<Opt>
        options={[]}
        value=""
        onValueChange={() => {}}
        getOptionLabel={(o) => o.label}
        getOptionValue={(o) => o.id}
        loading
        loadingMessage="Finding vehicles…"
      />,
    );
    fireEvent.focus(field());
    expect(screen.getByText("Finding vehicles…")).toBeTruthy();
    expect(field()).toHaveAttribute("aria-busy", "true");
  });

  it("icon={null} drops the magnifier", () => {
    const { container } = render(<Harness icon={null} />);
    expect(container.querySelectorAll("svg")).toHaveLength(1); // only the arrow
  });
});
