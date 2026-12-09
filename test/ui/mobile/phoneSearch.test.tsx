// @vitest-environment jsdom
import { describe, it, expect, afterEach, beforeEach, vi } from "vitest";
import { useState } from "react";
import { render, screen, cleanup, fireEvent, act } from "@testing-library/react";
import { PhoneSearch } from "@ui/mobile/phoneSearch";
import { PHONE_BAR_ACTIONS_ID } from "@ui/components/floatingActionButton";

function Harness({ onCancel = () => {} }: { onCancel?: () => void }) {
  const [q, setQ] = useState("");
  return (
    <PhoneSearch
      label="Search drivers"
      active={q !== ""}
      onCancel={() => {
        setQ("");
        onCancel();
      }}
    >
      <input placeholder="Search drivers" value={q} onChange={(e) => setQ(e.target.value)} />
    </PhoneSearch>
  );
}

let slot: HTMLElement;
beforeEach(() => {
  slot = document.createElement("div");
  slot.id = PHONE_BAR_ACTIONS_ID;
  document.body.appendChild(slot);
});
afterEach(() => {
  cleanup();
  slot.remove();
});

const root = () => document.querySelector('[data-ui="phone-search"]') as HTMLElement;
const icon = () => screen.getByRole("button", { name: "Search drivers" });

describe("PhoneSearch", () => {
  it("starts folded, with its icon in the top bar", async () => {
    render(<Harness />);
    await act(async () => {});
    expect(root().dataset.open).toBe("false");
    expect(slot.contains(icon())).toBe(true);
    expect(icon()).toHaveAttribute("aria-expanded", "false");
  });

  it("opens and focuses the field when the icon is tapped", async () => {
    render(<Harness />);
    await act(async () => {});
    fireEvent.click(icon());
    expect(root().dataset.open).toBe("true");
    expect(document.activeElement).toBe(screen.getByPlaceholderText("Search drivers"));
  });

  it("stays open while it holds a query, and the × clears and folds it", async () => {
    const onCancel = vi.fn();
    render(<Harness onCancel={onCancel} />);
    await act(async () => {});
    fireEvent.click(icon());
    const input = screen.getByPlaceholderText("Search drivers");
    fireEvent.change(input, { target: { value: "ravi" } });
    fireEvent.blur(input);
    expect(root().dataset.open).toBe("true");
    fireEvent.click(screen.getByRole("button", { name: "Close search" }));
    expect(onCancel).toHaveBeenCalledOnce();
    expect(root().dataset.open).toBe("false");
    expect((input as HTMLInputElement).value).toBe("");
  });

  it("folds away when left empty, and on Escape", async () => {
    render(<Harness />);
    await act(async () => {});
    fireEvent.click(icon());
    fireEvent.blur(screen.getByPlaceholderText("Search drivers"));
    expect(root().dataset.open).toBe("false");
    fireEvent.click(icon());
    fireEvent.keyDown(screen.getByPlaceholderText("Search drivers"), { key: "Escape" });
    expect(root().dataset.open).toBe("false");
  });
});
