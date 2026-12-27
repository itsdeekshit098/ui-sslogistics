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

const channels = (value: string): number[] => {
  if (value.startsWith("#")) return [1, 3, 5].map((i) => parseInt(value.slice(i, i + 2), 16) / 255);
  const [h, sat, l] = value.match(/[\d.]+/g)!.map(Number);
  const a = (sat / 100) * Math.min(l / 100, 1 - l / 100);
  return [0, 8, 4].map((n) => {
    const k = (n + h / 30) % 12;
    return l / 100 - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
  });
};
const luminance = (value: string) => {
  const [r, g, b] = channels(value).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a: string, b: string) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};
describe("the phone's faint grey", () => {
  const [light, ...dark] = [...css.matchAll(/--m-text-tertiary: (#[0-9a-f]{6});/g)].map((m) => m[1]);

  it("is readable as small text in light mode, on a card and on the page's grey", () => {
    expect(contrast(light, "#ffffff")).toBeGreaterThanOrEqual(4.5);
    expect(contrast(light, "#f4f6fa")).toBeGreaterThanOrEqual(4.5);
  });

  it("keeps its own value in dark mode", () => {
    expect(dark).toEqual(["#94a3b8", "#94a3b8"]);
  });
});

describe("the desktop colours are readable, in light and dark", () => {
  const darkStart = css.indexOf("\n.dark {");
  // Only the `.dark` rule itself: the phone's own values come after it.
  const dark = css.slice(darkStart, css.indexOf("\n}", darkStart));
  const light = css.slice(0, css.indexOf("\n.dark {"));
  const pairs = [
    ["--d-neutral-foreground", "--d-neutral"],
    ["--d-selected-foreground", "--d-selected"],
    ["--d-count-foreground", "--d-count"],
    ["--muted-foreground", "--d-table-head"],
    ["--muted-foreground", "--d-foot"],
    ["--muted-foreground", "--d-locked"],
    ["--success-subtle-foreground", "--success-subtle"],
    ["--warning-subtle-foreground", "--warning-subtle"],
    ["--info-subtle-foreground", "--info-subtle"],
    ["--destructive-subtle-foreground", "--destructive-subtle"],
  ];
  // The last value wins: from 768px some shared tokens are set again.
  const value = (block: string, name: string) =>
    [...block.matchAll(new RegExp(`^\\s*${name}: (#[0-9a-f]{6}|hsl\\([^)]*\\));`, "gm"))].at(-1)?.[1];

  for (const [theme, block] of [["light", light], ["dark", dark]] as const) {
    it.each(pairs)(`${theme}: %s on %s`, (text, fill) => {
      const a = value(block, text) ?? value(light, text);
      const b = value(block, fill) ?? value(light, fill);
      expect(a, text).toBeDefined();
      expect(b, fill).toBeDefined();
      expect(contrast(a!, b!)).toBeGreaterThanOrEqual(4.5);
    });
  }
});

describe("media", () => {
  it("draws the phone line exactly where Tailwind's max-md does", () => {
    expect(media.phone).toBe("@media (max-width: 767.98px)");
  });
});
