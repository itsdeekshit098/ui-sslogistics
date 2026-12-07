import { describe, expect, it } from "vitest";
import { installMode, isIos } from "@/components/installApp/installApp.utils";

const android = { userAgent: "Mozilla/5.0 (Linux; Android 14; Pixel 8) Chrome/131 Mobile", platform: "Linux armv8l", maxTouchPoints: 5 };
const iphone = { userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) Safari/604.1", platform: "iPhone", maxTouchPoints: 5 };
const ipad = { userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Safari/605.1", platform: "MacIntel", maxTouchPoints: 5 };
const mac = { userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Safari/605.1", platform: "MacIntel", maxTouchPoints: 0 };

describe("putting the portal on the home screen", () => {
  it("tells an iPhone or iPad from a Mac", () => {
    expect(isIos(iphone)).toBe(true);
    expect(isIos(ipad)).toBe(true);
    expect(isIos(mac)).toBe(false);
    expect(isIos(android)).toBe(false);
  });

  it("offers Chrome's install when it can, the Safari steps on an iPhone, and nothing else", () => {
    expect(installMode({ ...android, standalone: false }, true)).toBe("prompt");
    expect(installMode({ ...android, standalone: false }, false)).toBeNull();
    expect(installMode({ ...iphone, standalone: false }, false)).toBe("ios");
    expect(installMode({ ...mac, standalone: false }, false)).toBeNull();
  });

  it("offers nothing once it is already open from the home screen", () => {
    expect(installMode({ ...android, standalone: true }, true)).toBeNull();
    expect(installMode({ ...iphone, standalone: true }, false)).toBeNull();
  });
});
