// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ToastProvider } from "@ui/components/toast";
import { CannotReach } from "@/components/cannotReach";
import { ConnectionNote } from "@/components/connectionNote";

afterEach(cleanup);
const say = (name: string) => act(() => void window.dispatchEvent(new Event(name)));

describe("no internet", () => {
  it("says so until it is back", () => {
    render(<ToastProvider><ConnectionNote /></ToastProvider>);
    say("online");
    expect(screen.queryByText("Back online")).toBeNull();
    say("offline");
    say("offline");
    expect(screen.getAllByText("No internet")).toHaveLength(1);
    say("online");
    expect(screen.getByText("Back online")).toBeTruthy();
  });

  it("says when a repeated save added nothing", () => {
    render(<ToastProvider><ConnectionNote /></ToastProvider>);
    say("ss:already-saved");
    expect(screen.getByText("It was already saved")).toBeTruthy();
  });

  it("tries again from its button, and by itself when the internet is back", async () => {
    const onRetry = vi.fn(async () => undefined);
    render(<CannotReach onRetry={onRetry} />);
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    await waitFor(() => expect(onRetry).toHaveBeenCalledTimes(1));
    say("online");
    expect(onRetry).toHaveBeenCalledTimes(2);
  });
});
