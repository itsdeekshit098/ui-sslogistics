// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { downloadFile } from "@/lib/callApi";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("downloadFile", () => {
  it("saves the file under the given name", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("a,b\n1,2")));
    window.URL.createObjectURL = vi.fn(() => "blob:x");
    window.URL.revokeObjectURL = vi.fn();
    const click = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});

    const result = await downloadFile("/api/x/export", "out.csv");

    expect(result.ok).toBe(true);
    expect(click).toHaveBeenCalledTimes(1);
    expect((click.mock.contexts[0] as HTMLAnchorElement).download).toBe("out.csv");
  });

  it("returns the server's message and saves nothing on failure", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response('{"success":false,"error":"Not allowed"}', { status: 403 })));
    const click = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});

    expect(await downloadFile("/api/x/export", "out.csv")).toMatchObject({ ok: false, error: "Not allowed" });
    expect(click).not.toHaveBeenCalled();
  });
});
