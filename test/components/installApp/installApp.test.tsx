// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach, beforeEach } from "vitest";
import { render, screen, cleanup, fireEvent, act, waitFor } from "@testing-library/react";

function stubPhone(ua: string, standalone = false) {
  vi.spyOn(navigator, "userAgent", "get").mockReturnValue(ua);
  vi.stubGlobal(
    "matchMedia",
    vi.fn().mockReturnValue({ matches: standalone, addEventListener: vi.fn(), removeEventListener: vi.fn() }),
  );
}

async function loadCard() {
  // The module keeps Chrome's event; a fresh copy per test starts with none.
  vi.resetModules();
  delete (window as { __ssInstallListening?: boolean }).__ssInstallListening;
  return (await import("@/components/installApp")).InstallAppCard;
}

beforeEach(() => {
  vi.restoreAllMocks();
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("InstallAppCard", () => {
  it("explains Add to Home Screen on an iPhone", async () => {
    stubPhone("Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) Safari/604.1");
    const InstallAppCard = await loadCard();
    render(<InstallAppCard />);
    expect(screen.getByText("Open full screen")).toBeInTheDocument();
    expect(screen.getByText(/tap Share, then Add to Home Screen/)).toBeInTheDocument();
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("shows nothing when it already runs from the home screen", async () => {
    stubPhone("Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) Safari/604.1", true);
    const InstallAppCard = await loadCard();
    render(<InstallAppCard />);
    expect(screen.queryByTestId("install-app")).toBeNull();
  });

  it("offers Install once Chrome says it can, and opens Chrome's dialog", async () => {
    stubPhone("Mozilla/5.0 (Linux; Android 14; Pixel 8) Chrome/131 Mobile");
    const InstallAppCard = await loadCard();
    render(<InstallAppCard />);
    expect(screen.queryByTestId("install-app")).toBeNull();

    const prompt = vi.fn().mockResolvedValue(undefined);
    const event = Object.assign(new Event("beforeinstallprompt"), {
      prompt,
      userChoice: Promise.resolve({ outcome: "accepted" }),
    });
    act(() => {
      window.dispatchEvent(event);
    });
    fireEvent.click(screen.getByRole("button", { name: "Install" }));
    await waitFor(() => expect(prompt).toHaveBeenCalledTimes(1));
    // The event works once, so the card goes until Chrome offers it again.
    await waitFor(() => expect(screen.queryByTestId("install-app")).toBeNull());
  });
});
