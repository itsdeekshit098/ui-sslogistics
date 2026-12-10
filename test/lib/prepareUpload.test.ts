// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { prepareUpload, SHRINK_OVER_BYTES } from "@/lib/prepareUpload";
import { uploadMimeType } from "@/lib/uploadMime";

const photo = (name: string, type: string, size: number) => new File([new Uint8Array(size)], name, { type });

/** A browser that can read the photo and hands back a JPEG of `size` bytes. */
function canDraw(size: number) {
  vi.stubGlobal("createImageBitmap", vi.fn(async () => ({ width: 4000, height: 3000, close: () => {} })));
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue({ fillRect: () => {}, drawImage: () => {} } as never);
  vi.spyOn(HTMLCanvasElement.prototype, "toBlob").mockImplementation((done) => done(new Blob([new Uint8Array(size)])));
}

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("prepareUpload", () => {
  it("shrinks a photo too big to send into a JPEG", async () => {
    canDraw(900_000);
    const out = await prepareUpload(photo("IMG_1.jpeg", "image/jpeg", SHRINK_OVER_BYTES + 1));
    expect([out.name, out.type, out.size]).toEqual(["IMG_1.jpg", "image/jpeg", 900_000]);
  });

  it("turns a small HEIC into a JPEG even when the JPEG is bigger", async () => {
    canDraw(2_000_000);
    const out = await prepareUpload(photo("IMG_2.HEIC", "", 1_000_000));
    expect([out.name, out.type]).toEqual(["IMG_2.jpg", "image/jpeg"]);
  });

  it("leaves a small photo and a big PDF alone", async () => {
    canDraw(10);
    for (const file of [photo("a.jpg", "image/jpeg", 1000), photo("a.pdf", "application/pdf", SHRINK_OVER_BYTES + 1)]) {
      expect(await prepareUpload(file)).toBe(file);
    }
  });

  it("sends the original when the browser cannot read it", async () => {
    vi.stubGlobal("createImageBitmap", vi.fn(async () => Promise.reject(new Error("no HEIC here"))));
    const file = photo("IMG_3.heic", "image/heic", 1_000_000);
    expect(await prepareUpload(file)).toBe(file);
  });
});

describe("uploadMimeType", () => {
  it("reads HEIC from the name when the browser sends no type", () => {
    expect(uploadMimeType({ name: "IMG.HEIC", type: "" })).toBe("image/heic");
    expect(uploadMimeType({ name: "IMG.heif", type: "application/octet-stream" })).toBe("image/heif");
    expect(uploadMimeType({ name: "run.exe", type: "" })).toBe("");
    expect(uploadMimeType({ name: "x.heic", type: "text/html" })).toBe("text/html");
  });
});
