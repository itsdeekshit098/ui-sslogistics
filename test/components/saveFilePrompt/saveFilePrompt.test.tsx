// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { SaveFilePrompt } from "@/components/saveFilePrompt";
import { closeSavePrompt, currentSavePrompt, saveBlob } from "@/lib/saveFile";

const IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148";

function homeScreenIphone() {
  vi.spyOn(navigator, "userAgent", "get").mockReturnValue(IPHONE);
  vi.spyOn(navigator, "platform", "get").mockReturnValue("iPhone");
  window.matchMedia = vi.fn().mockReturnValue({ matches: true }) as unknown as typeof window.matchMedia;
}

afterEach(() => {
  cleanup();
  act(() => closeSavePrompt());
  vi.restoreAllMocks();
  // @ts-expect-error test cleanup
  delete navigator.share;
  // @ts-expect-error test cleanup
  delete navigator.canShare;
});

describe("SaveFilePrompt", () => {
  it("opens the share sheet from its own button after iOS refused the first try, then closes", async () => {
    homeScreenIphone();
    const share = vi
      .fn()
      .mockRejectedValueOnce(Object.assign(new Error("x"), { name: "NotAllowedError" }))
      .mockResolvedValueOnce(undefined);
    Object.assign(navigator, { share, canShare: () => true });
    render(<SaveFilePrompt />);

    await act(() => saveBlob(new Blob(["x"], { type: "application/pdf" }), "rc.pdf"));
    expect(await screen.findByText("File ready")).toBeTruthy();
    expect(screen.getByText(/rc\.pdf/)).toBeTruthy();

    fireEvent.click(screen.getByTestId("save-file-share"));

    expect(share).toHaveBeenCalledTimes(2);
    expect((share.mock.calls[1][0].files[0] as File).name).toBe("rc.pdf");
    await waitFor(() => expect(currentSavePrompt()).toBeNull());
  });

  it("stays open with a message when the sheet is refused again", async () => {
    homeScreenIphone();
    const refused = Object.assign(new Error("x"), { name: "NotAllowedError" });
    Object.assign(navigator, { share: vi.fn().mockRejectedValue(refused), canShare: () => true });
    render(<SaveFilePrompt />);

    await act(() => saveBlob(new Blob(["x"]), "a.csv"));
    fireEvent.click(await screen.findByTestId("save-file-share"));

    expect(await screen.findByText("Couldn't open the share sheet. Try again.")).toBeTruthy();
    expect(currentSavePrompt()).not.toBeNull();
  });

  it("points to Safari when the phone cannot share files", async () => {
    homeScreenIphone();
    render(<SaveFilePrompt />);

    await act(() => saveBlob(new Blob(["x"]), "a.csv"));

    expect(await screen.findByText(/Open SS Logistics in Safari/)).toBeTruthy();
    expect(screen.queryByTestId("save-file-share")).toBeNull();
  });
});
