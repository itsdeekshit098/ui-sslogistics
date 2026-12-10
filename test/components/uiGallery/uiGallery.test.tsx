// @vitest-environment jsdom
import { readdirSync } from "node:fs";
import { describe, it, expect, afterEach, beforeAll } from "vitest";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import { UiGallery } from "@/components/uiGallery";
import { STORIES } from "@/components/uiGallery/uiGallery.stories";
import { defaultsOf, jsx } from "@/components/uiGallery/uiGallery.utils";
import { canRoleAccessPage } from "@/lib/routePermissions";

beforeAll(() => {
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
  window.matchMedia ??= ((query: string) => ({
    matches: false,
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
    onchange: null,
  })) as typeof window.matchMedia;
});

afterEach(cleanup);

describe("UI library page", () => {
  it("has a unique id and a non-empty snippet for every story", () => {
    const ids = STORIES.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const story of STORIES) {
      expect(story.code(defaultsOf(story.controls)).length).toBeGreaterThan(0);
    }
  });

  // One case per page, so a busy machine times each page and not the whole library.
  it.each(STORIES.map((story) => [story.id, story] as const))(
    "renders %s with its default options",
    (_id, story) => {
      render(<UiGallery initialId={story.id} />);
      expect(screen.getByRole("heading", { level: 1, name: story.name })).toBeInTheDocument();
      // A Phone part is drawn only in a phone frame; the rest on the stage.
      if (story.group === "Phone") {
        expect(screen.getByTestId("ui-gallery-phone-preview")).toBeInTheDocument();
      } else {
        expect(screen.getByTestId("ui-gallery-stage")).toBeInTheDocument();
      }
    },
    20_000,
  );

  it("opens a page from the list", () => {
    render(<UiGallery initialId="button" />);
    const other = STORIES.find((story) => story.id === "money")!;
    fireEvent.click(screen.getByTestId(`ui-gallery-item-${other.id}`));
    expect(screen.getByRole("heading", { level: 1, name: other.name })).toBeInTheDocument();
  });

  it("changing an option changes the component and its code", () => {
    render(<UiGallery initialId="button" />);
    expect(screen.getByTestId("ui-gallery-code")).toHaveTextContent("<Button>Save changes</Button>");
    fireEvent.change(screen.getByLabelText("children"), {
      target: { value: "Pay EMI" },
    });
    expect(screen.getByRole("button", { name: "Pay EMI" })).toBeInTheDocument();
    expect(screen.getByTestId("ui-gallery-code")).toHaveTextContent("<Button>Pay EMI</Button>");
  });

  it("filters the list by name", () => {
    render(<UiGallery />);
    fireEvent.change(screen.getByLabelText("Find components"), {
      target: { value: "money" },
    });
    expect(screen.getByTestId("ui-gallery-item-money")).toBeInTheDocument();
    expect(screen.getByTestId("ui-gallery-item-money-input")).toBeInTheDocument();
    expect(screen.queryByTestId("ui-gallery-item-button")).not.toBeInTheDocument();
  });

  it("only prints props that differ from their defaults", () => {
    const controls = {
      size: { type: "select", options: ["a", "b"], default: "a" },
      disabled: { type: "boolean", default: false },
    } as const;
    expect(jsx("X", { size: "a", disabled: false }, controls)).toBe("<X />");
    expect(jsx("X", { size: "b", disabled: true }, controls)).toBe('<X size="b" disabled />');
  });

  it("has a page for every library component, except those listed here", () => {
    // Not shown on the page, each for a reason: plumbing with nothing to look at
    // (slot, navigationProgress), needs the app around it (floatingActionButton,
    // filterDrawer, popover), or is built from pieces already shown (the skeleton
    // pages, errorState, formGrid, table (the parts DataTable is built from)). The element primitives (box, text, list,
    // anchor, image, form, buttonBase, fileInput, nativeDateInput, plainTable, frame, disclosure, svg, motion) have no
    // look of their own — each is one HTML element with the library's name on it — so a page would show nothing.
    // A new component is not on this list on purpose: add its story in uiGallery.stories.tsx.
    const exempt = new Set([
      "box",
      "text",
      "list",
      "anchor",
      "image",
      "form",
      "buttonBase",
      "fileInput",
      "nativeDateInput",
      "plainTable",
      "frame",
      "disclosure",
      "svg",
      "motion",
      "slot",
      "table",
      "navigationProgress",
      "floatingActionButton",
      "popover",
      "formGrid",
      "filterDrawer",
      "errorState",
      "pageSkeleton",
      "cardListSkeleton",
      "feedSkeleton",
    ]);
    const kebab = (name: string) => name.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);
    const ids = new Set(STORIES.map((s) => s.id));
    const folders = ["components", "patterns", "mobile"].flatMap((dir) =>
      readdirSync(`src/ui/${dir}`, { withFileTypes: true })
        .filter((d) => d.isDirectory())
        .map((d) => d.name),
    );
    const missing = folders.filter((name) => !exempt.has(name) && !ids.has(kebab(name)));
    expect(missing).toEqual([]);
  });

  it("is for admins only", () => {
    expect(canRoleAccessPage("/admin/ui-library", "admin")).toBe(true);
    expect(canRoleAccessPage("/admin/ui-library", "staff")).toBe(false);
    expect(canRoleAccessPage("/admin/ui-library", "driver")).toBe(false);
    expect(canRoleAccessPage("/admin/ui-library/frame", "staff")).toBe(false);
  });

  it("draws phone stories in a frame at the chosen width and theme", () => {
    render(<UiGallery initialId="list-row" />);
    const frame = screen.getByTestId("ui-gallery-phone-preview");
    expect(frame.getAttribute("src")).toContain("/admin/ui-library/frame?component=list-row");
    expect(frame.getAttribute("src")).toContain("theme=light");
    fireEvent.click(screen.getAllByRole("radio", { name: "Dark" })[0]);
    expect(screen.getByTestId("ui-gallery-phone-preview").getAttribute("src")).toContain("theme=dark");
  });

  it("shows a shared component on the stage and again in a phone frame", () => {
    render(<UiGallery initialId="button" />);
    expect(screen.getByTestId("ui-gallery-stage")).toBeInTheDocument();
    expect(screen.getAllByTestId("ui-gallery-phone-preview").length).toBeGreaterThan(0);
  });
});
