// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from "vitest";

const phone = vi.hoisted(() => ({ isStandalone: vi.fn(), isIosHomeScreenApp: vi.fn() }));
vi.mock("@/lib/saveFile", () => phone);
import { keepBackgroundFile } from "@/lib/backgroundFile";

const register = vi.fn();
beforeEach(() => {
  register.mockReset().mockResolvedValue({});
  Object.defineProperty(navigator, "serviceWorker", { configurable: true, value: { register } });
});

describe("the background file", () => {
  it.each([
    ["an iPhone's home-screen app", true, true, "/sw.js?home=1"],
    ["Android's home-screen app", true, false, "/sw.js"],
  ])("is kept on %s", (_name, standalone, ios, address) => {
    phone.isStandalone.mockReturnValue(standalone);
    phone.isIosHomeScreenApp.mockReturnValue(ios);
    keepBackgroundFile();
    expect(register).toHaveBeenCalledWith(address, { updateViaCache: "none" });
  });

  it("is not added in a browser tab", () => {
    phone.isStandalone.mockReturnValue(false);
    keepBackgroundFile();
    expect(register).not.toHaveBeenCalled();
  });
});
