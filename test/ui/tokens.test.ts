import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { tokenNames } from "@ui/tokens/tokens";
import { media } from "@ui/tokens/media";

const css = readFileSync(
  path.resolve(import.meta.dirname, "../../src/ui/tokens/tokens.css"),
  "utf8",
);

describe("tokens.ts", () => {
  it("only references custom properties that tokens.css defines", () => {
    const missing = tokenNames.filter(
      (name) => !new RegExp(`^\\s*--${name}:`, "m").test(css),
    );
    expect(missing).toEqual([]);
  });

  it("keeps the dark and system-preference blocks after the move", () => {
    // Guards the move out of globals.css: the dark block must still exist.
    expect(css).toMatch(/^\.dark \{/m);
    expect(css).toMatch(/@media \(prefers-color-scheme: dark\)/);
  });
});

describe("the phone's faint grey", () => {
  const luminance = (hex: string) => {
    const [r, g, b] = [1, 3, 5].map((i) => {
      const c = parseInt(hex.slice(i, i + 2), 16) / 255;
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const contrast = (a: string, b: string) => {
    const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
    return (hi + 0.05) / (lo + 0.05);
  };
  const [light, ...dark] = [...css.matchAll(/--m-text-tertiary: (#[0-9a-f]{6});/g)].map((m) => m[1]);

  it("is readable as small text in light mode, on a card and on the page's grey", () => {
    expect(contrast(light, "#ffffff")).toBeGreaterThanOrEqual(4.5);
    expect(contrast(light, "#f4f6fa")).toBeGreaterThanOrEqual(4.5);
  });

  it("keeps its own value in dark mode", () => {
    expect(dark).toEqual(["#94a3b8", "#94a3b8"]);
  });
});

describe("media", () => {
  it("draws the phone line exactly where Tailwind's max-md does", () => {
    expect(media.phone).toBe("@media (max-width: 767.98px)");
  });
});
