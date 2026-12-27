import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/font/google", () => ({ Inter: () => ({ variable: "inter" }) }));
vi.mock("@wrksz/themes/next", () => ({ ThemeProvider: () => null }));
import { metadata } from "@/app/layout";

type Screen = { url: string; media: string };
const screens = (metadata.appleWebApp as { startupImage: Screen[] }).startupImage;

describe("the picture an iPhone shows while the app opens", () => {
  it.each(screens.map((s) => [s.url, s.media]))("%s exists and fits its screen exactly", (url, media) => {
    // An iPhone ignores a picture that is one pixel off, and shows a blank screen.
    const png = readFileSync(`public${url}`);
    const [width, height, ratio] = ["device-width", "device-height", "pixel-ratio"].map((k) => Number(new RegExp(`${k}: (\\d+)`).exec(media)![1]));
    expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([width * ratio, height * ratio]);
  });

  it("covers each screen once, and says the site is an app in the words iPhones look for", () => {
    expect(new Set(screens.map((s) => s.media)).size).toBe(screens.length);
    expect(metadata.other).toMatchObject({ "apple-mobile-web-app-capable": "yes" });
  });
});
