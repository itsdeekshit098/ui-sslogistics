// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { AppVersion } from "@/components/appVersion";
import { BUILD_INFO, versionLabel } from "@/lib/buildInfo";

function serverRuns(commit: string) {
  vi.stubGlobal(
    "fetch",
    vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ success: true, data: { ...BUILD_INFO, commit } }), {
        headers: { "Content-Type": "application/json" },
      }),
    ),
  );
}

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("AppVersion", () => {
  it("shows the version this screen is running, linked to /version", async () => {
    serverRuns(BUILD_INFO.commit);
    render(<AppVersion />);
    const link = screen.getByText(versionLabel());
    expect(link.closest("a")?.getAttribute("href")).toBe("/version");
    await new Promise((r) => setTimeout(r, 0));
    expect(screen.queryByTestId("app-version-reload")).toBeNull();
  });

  it("offers Reload when the server has a newer build", async () => {
    serverRuns("ffffffffffffffffffffffffffffffffffffffff");
    render(<AppVersion />);
    expect(await screen.findByText("A newer version is out.")).toBeTruthy();
    expect(screen.getByTestId("app-version-reload")).toBeTruthy();
  });

  it("says nothing more when the check fails", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("offline")));
    render(<AppVersion />);
    await new Promise((r) => setTimeout(r, 0));
    expect(screen.queryByTestId("app-version-reload")).toBeNull();
  });
});
