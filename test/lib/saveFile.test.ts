// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { closeSavePrompt, currentSavePrompt, fileNameFrom, isIos, listenForDownloadLinks, saveBlob } from "@/lib/saveFile";

const IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148";

function pretend({ iphone, standalone }: { iphone: boolean; standalone: boolean }) {
  vi.spyOn(navigator, "userAgent", "get").mockReturnValue(iphone ? IPHONE : "Mozilla/5.0 (X11; Linux x86_64) Chrome/130");
  vi.spyOn(navigator, "platform", "get").mockReturnValue(iphone ? "iPhone" : "Linux x86_64");
  window.matchMedia = vi.fn().mockReturnValue({ matches: standalone }) as unknown as typeof window.matchMedia;
}

let click: ReturnType<typeof vi.spyOn>;
beforeEach(() => {
  window.URL.createObjectURL = vi.fn(() => "blob:x");
  window.URL.revokeObjectURL = vi.fn();
  click = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});
});
afterEach(() => {
  closeSavePrompt();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  // @ts-expect-error test cleanup
  delete navigator.share;
  // @ts-expect-error test cleanup
  delete navigator.canShare;
});

describe("isIos", () => {
  it("knows an iPhone and an iPad that calls itself a Mac", () => {
    expect(isIos({ userAgent: IPHONE, platform: "iPhone", maxTouchPoints: 5 })).toBe(true);
    expect(isIos({ userAgent: "Macintosh", platform: "MacIntel", maxTouchPoints: 5 })).toBe(true);
    expect(isIos({ userAgent: "Macintosh", platform: "MacIntel", maxTouchPoints: 0 })).toBe(false);
  });
});

describe("saveBlob", () => {
  it("downloads in a browser tab, even on an iPhone", async () => {
    pretend({ iphone: true, standalone: false });
    const share = vi.fn();
    Object.assign(navigator, { share, canShare: () => true });

    await saveBlob(new Blob(["x"]), "a.pdf");

    expect(share).not.toHaveBeenCalled();
    expect((click.mock.contexts[0] as HTMLAnchorElement).download).toBe("a.pdf");
  });

  it("opens the share sheet in the iPhone home-screen app, and does not also download", async () => {
    pretend({ iphone: true, standalone: true });
    const share = vi.fn().mockResolvedValue(undefined);
    Object.assign(navigator, { share, canShare: () => true });

    await saveBlob(new Blob(["x"], { type: "application/pdf" }), "rc.pdf");

    const file = share.mock.calls[0][0].files[0] as File;
    expect(file.name).toBe("rc.pdf");
    expect(file.type).toBe("application/pdf");
    expect(click).not.toHaveBeenCalled();
  });

  it("does nothing more when the sheet is closed without a choice", async () => {
    pretend({ iphone: true, standalone: true });
    Object.assign(navigator, {
      share: vi.fn().mockRejectedValue(Object.assign(new Error("x"), { name: "AbortError" })),
      canShare: () => true,
    });

    await saveBlob(new Blob(["x"]), "a.pdf");

    expect(click).not.toHaveBeenCalled();
  });

  it("asks again with the File ready dialog, never a download, when iOS refuses the sheet", async () => {
    pretend({ iphone: true, standalone: true });
    Object.assign(navigator, {
      share: vi.fn().mockRejectedValue(Object.assign(new Error("x"), { name: "NotAllowedError" })),
      canShare: () => true,
    });

    await saveBlob(new Blob(["x"]), "a.pdf");

    expect(click).not.toHaveBeenCalled();
    expect(currentSavePrompt()).toMatchObject({ canShare: true });
    expect(currentSavePrompt()?.file.name).toBe("a.pdf");
  });

  it("says to use Safari, never a download, when the phone cannot share files", async () => {
    pretend({ iphone: true, standalone: true });

    await saveBlob(new Blob(["x"]), "a.pdf");

    expect(click).not.toHaveBeenCalled();
    expect(currentSavePrompt()).toMatchObject({ canShare: false });
  });

  it("shows no dialog when the sheet is closed without a choice", async () => {
    pretend({ iphone: true, standalone: true });
    Object.assign(navigator, {
      share: vi.fn().mockRejectedValue(Object.assign(new Error("x"), { name: "AbortError" })),
      canShare: () => true,
    });

    await saveBlob(new Blob(["x"]), "a.pdf");

    expect(currentSavePrompt()).toBeNull();
  });
});

describe("fileNameFrom", () => {
  it("reads the server's name", () => {
    expect(fileNameFrom('attachment; filename="rc_book.pdf"')).toBe("rc_book.pdf");
    expect(fileNameFrom("attachment; filename*=UTF-8''r%20c.pdf")).toBe("r c.pdf");
    expect(fileNameFrom("inline")).toBeNull();
    expect(fileNameFrom(null)).toBeNull();
  });
});

describe("listenForDownloadLinks", () => {
  function linkClick(download: string | null) {
    const a = document.createElement("a");
    a.href = "/api/vehicles/documents/view?filePath=x&download=true";
    if (download !== null) a.setAttribute("download", download);
    const inner = document.createElement("span");
    a.appendChild(inner);
    document.body.appendChild(a);
    const event = new MouseEvent("click", { bubbles: true, cancelable: true, button: 0 });
    inner.dispatchEvent(event);
    a.remove();
    return event;
  }

  it("sends a download link to the share sheet in the iPhone home-screen app, named by the server", async () => {
    listenForDownloadLinks();
    pretend({ iphone: true, standalone: true });
    const share = vi.fn().mockResolvedValue(undefined);
    Object.assign(navigator, { share, canShare: () => true });
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(new Response("pdf", { headers: { "Content-Disposition": 'attachment; filename="insurance.pdf"' } })),
    );

    const event = linkClick("");

    expect(event.defaultPrevented).toBe(true);
    await vi.waitFor(() => expect(share).toHaveBeenCalled());
    expect((share.mock.calls[0][0].files[0] as File).name).toBe("insurance.pdf");
  });

  it("still hears a download link inside a dialog that stops clicks bubbling", async () => {
    listenForDownloadLinks();
    pretend({ iphone: true, standalone: true });
    const share = vi.fn().mockResolvedValue(undefined);
    Object.assign(navigator, { share, canShare: () => true });
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("pdf")));

    // Like the Modal: clicks inside it stop before reaching the document.
    const dialog = document.createElement("div");
    dialog.addEventListener("click", (e) => e.stopPropagation());
    const a = document.createElement("a");
    a.href = "/api/vehicles/documents/view?filePath=x&download=true";
    a.setAttribute("download", "rc.pdf");
    dialog.appendChild(a);
    document.body.appendChild(dialog);
    const event = new MouseEvent("click", { bubbles: true, cancelable: true, button: 0 });
    a.dispatchEvent(event);
    dialog.remove();

    expect(event.defaultPrevented).toBe(true);
    await vi.waitFor(() => expect(share).toHaveBeenCalled());
    expect((share.mock.calls[0][0].files[0] as File).name).toBe("rc.pdf");
  });

  it("leaves download links alone in a browser tab", () => {
    listenForDownloadLinks();
    pretend({ iphone: true, standalone: false });
    vi.stubGlobal("fetch", vi.fn());

    // Runs after the app's listener: notes what it decided, then stops jsdom navigating.
    let preventedByApp: boolean | null = null;
    const stop = (e: Event) => {
      preventedByApp = e.defaultPrevented;
      e.preventDefault();
    };
    document.addEventListener("click", stop);
    linkClick("a.pdf");
    document.removeEventListener("click", stop);

    expect(preventedByApp).toBe(false);
    expect(fetch).not.toHaveBeenCalled();
  });
});
