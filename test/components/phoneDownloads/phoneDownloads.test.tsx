// @vitest-environment jsdom
/**
 * Every Download button in the app, pressed in the home-screen app on an
 * iPhone and on Android. On the iPhone a plain download opens the file over
 * the app with no way back, so each must reach the share sheet; on Android a
 * download goes to the download manager, so each must stay a real download.
 * See decision 0028 and src/lib/saveFile.ts.
 */
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { DocumentPreviewModal } from "@/components/documentPreviewModal/documentPreviewModal";
import { AttachmentsPanel } from "@/components/attachmentsPanel/attachmentsPanel";
import { downloadFile } from "@/lib/callApi";
import { closeSavePrompt, listenForDownloadLinks } from "@/lib/saveFile";

const IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148";
const ANDROID = "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36";

type Phone = "iphone" | "android";

const ATTACHMENTS = [
  { id: 7, vehicle_id: 1, client_entry_id: null, loan_id: null, storage_path: "v/1/a.jpg", file_name: "front.jpg", mime_type: "image/jpeg", size_bytes: 1000, caption: null, created_at: "2026-12-01T00:00:00Z" },
  { id: 8, vehicle_id: 1, client_entry_id: null, loan_id: null, storage_path: "v/1/b.pdf", file_name: "permit.pdf", mime_type: "application/pdf", size_bytes: 2000, caption: null, created_at: "2026-12-01T00:00:00Z" },
];

let share: ReturnType<typeof vi.fn>;
let blobClick: { mock: { contexts: unknown[] } };
/** Whether the app took over the last link click (true) or left it to the browser (false). */
let appTookLink: boolean | null = null;

beforeAll(() => {
  listenForDownloadLinks();
  // Registered after the app's own capture listener, so it runs second: notes what the app
  // decided, then stops jsdom from trying to navigate.
  window.addEventListener(
    "click",
    (e) => {
      const link = (e.target as Element | null)?.closest?.("a[download]") as HTMLAnchorElement | null;
      // A tracked link is fetched by the page itself (with a spinner); leave it to it.
      if (link?.dataset.download === "tracked") return;
      if (link) {
        appTookLink = e.defaultPrevented;
        e.preventDefault();
      }
    },
    true,
  );
});

function onPhone(phone: Phone) {
  vi.spyOn(navigator, "userAgent", "get").mockReturnValue(phone === "iphone" ? IPHONE : ANDROID);
  vi.spyOn(navigator, "platform", "get").mockReturnValue(phone === "iphone" ? "iPhone" : "Linux armv8l");
  // Both opened from the home-screen icon.
  window.matchMedia = vi.fn().mockReturnValue({ matches: true, addEventListener() {}, removeEventListener() {} }) as unknown as typeof window.matchMedia;
  share = vi.fn().mockResolvedValue(undefined);
  Object.assign(navigator, { share, canShare: () => true });
  window.URL.createObjectURL = vi.fn(() => "blob:x");
  window.URL.revokeObjectURL = vi.fn();
  blobClick = vi.spyOn(HTMLAnchorElement.prototype, "click");
  appTookLink = null;
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string) => {
      if (url.startsWith("/api/attachments?")) {
        return new Response(JSON.stringify({ success: true, data: { data: ATTACHMENTS, total: 2 } }), { headers: { "Content-Type": "application/json" } });
      }
      // A file, answered with the page's own Blob type (the zip library reads that kind, not Node's).
      return {
        ok: true,
        status: 200,
        headers: new Headers({ "Content-Disposition": 'attachment; filename="server-name.pdf"' }),
        blob: async () => new Blob(["file-bytes"], { type: "application/pdf" }),
      } as unknown as Response;
    }),
  );
}

afterEach(() => {
  cleanup();
  act(() => closeSavePrompt());
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  // @ts-expect-error test cleanup
  delete navigator.share;
  // @ts-expect-error test cleanup
  delete navigator.canShare;
});

/**
 * What became of the press: the share sheet with this file, or a real download.
 * "link" is a plain link the home-screen handler takes; "blob" a file the page
 * fetched and saved itself (a tracked link with a spinner, a zip, a CSV).
 */
async function expectOutcome(phone: Phone, fileName: string, kind: "link" | "blob") {
  if (phone === "iphone") {
    if (kind === "link") expect(appTookLink).toBe(true);
    await waitFor(() => expect(share).toHaveBeenCalled());
    expect((share.mock.calls[0][0].files[0] as File).name).toBe(fileName);
    // Never a plain download as well.
    expect(blobClick.mock.contexts.some((a) => (a as HTMLAnchorElement).download)).toBe(false);
  } else {
    expect(share).not.toHaveBeenCalled();
    if (kind === "link") expect(appTookLink).toBe(false);
    else {
      await waitFor(() => expect(blobClick.mock.contexts.some((a) => (a as HTMLAnchorElement).download === fileName)).toBe(true));
      // The file's link outlives the click, so Android can still read it.
      expect(window.URL.revokeObjectURL).not.toHaveBeenCalled();
    }
  }
}

describe.each<Phone>(["iphone", "android"])("Download in the home-screen app on %s", (phone) => {
  it("vehicle document preview: Download (inside a dialog)", async () => {
    onPhone(phone);
    render(<DocumentPreviewModal isOpen onClose={() => {}} filePath="vehicles/AP1/rc.pdf" label="RC" />);
    fireEvent.click(screen.getByLabelText("Download document"));
    await expectOutcome(phone, "server-name.pdf", "blob");
  });

  it("attachments list: a row's Download", async () => {
    onPhone(phone);
    render(<AttachmentsPanel ownerType="vehicle" ownerId={1} canManage={false} accept="*" layout="list" />);
    const [first] = await screen.findAllByLabelText("Download file");
    fireEvent.click(first);
    await expectOutcome(phone, "front.jpg", "blob");
  });

  it("attachment preview: Download (inside a dialog)", async () => {
    onPhone(phone);
    render(<AttachmentsPanel ownerType="vehicle" ownerId={1} canManage={false} accept="*" layout="list" />);
    const [view] = await screen.findAllByLabelText("View file");
    fireEvent.click(view);
    fireEvent.click(await screen.findByLabelText("Download"));
    await expectOutcome(phone, "front.jpg", "blob");
  });

  it("photos: select, then Download (n) as a zip", async () => {
    onPhone(phone);
    render(<AttachmentsPanel ownerType="vehicle" ownerId={1} canManage={false} accept="*" layout="grid" />);
    fireEvent.click(await screen.findByRole("button", { name: "Select" }));
    const [tick] = await screen.findAllByLabelText("Select");
    fireEvent.click(tick);
    fireEvent.click(await screen.findByRole("button", { name: /^Download \(1\)$/ }));
    await expectOutcome(phone, "vehicle-1-photos.zip", "blob");
  });

  it("CSV exports (attendance, salaries, repairs): downloadFile", async () => {
    onPhone(phone);
    await downloadFile("/api/driver-attendance/export?month=2026-12", "driver_attendance_2026-12.csv");
    await expectOutcome(phone, "driver_attendance_2026-12.csv", "blob");
  });
});

describe("a HEIC paper", () => {
  it("is shown as a photo, and says to download it where the browser can't draw it", () => {
    render(<DocumentPreviewModal isOpen onClose={() => {}} filePath="1/rc_url.heic" label="RC" />);
    fireEvent.error(screen.getByAltText("RC"));
    expect(screen.getByText(/can't show HEIC photos/)).toBeInTheDocument();
  });
});
