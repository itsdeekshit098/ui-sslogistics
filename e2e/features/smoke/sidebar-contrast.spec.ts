import { test, expect, type Page } from "@playwright/test";
import { installSmokeMocks } from "../../fixtures/smoke.fixtures";

/**
 * The sidebar is navy in both themes, so its text must stay light in both.
 * This reads the colours the browser actually painted (not the class names),
 * so a utility class that fails to generate and falls back to the page's dark
 * text colour is caught here.
 */
const luminance = ([r, g, b]: number[]) => {
  const f = (v: number) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
};
const ratio = (a: number[], b: number[]) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

/** Painted text and background as plain sRGB, with the text's own transparency blended over the background. */
async function colours(page: Page, selector: string) {
  const { fg, bg } = await page.locator(selector).first().evaluate((el) => {
    let bgCss = "";
    for (let n: Element | null = el; n; n = n.parentElement) {
      const c = getComputedStyle(n).backgroundColor;
      if (c && c !== "rgba(0, 0, 0, 0)" && c !== "transparent") { bgCss = c; break; }
    }
    // A canvas turns any CSS colour (oklab, hsl, …) into 8-bit RGBA.
    const ctx = document.createElement("canvas").getContext("2d", { willReadFrequently: true })!;
    const toRgba = (css: string) => {
      ctx.clearRect(0, 0, 1, 1);
      ctx.fillStyle = css;
      ctx.fillRect(0, 0, 1, 1);
      return Array.from(ctx.getImageData(0, 0, 1, 1).data);
    };
    return { fg: toRgba(getComputedStyle(el).color), bg: toRgba(bgCss) };
  });
  const a = fg[3] / 255;
  return {
    fg: [0, 1, 2].map((i) => fg[i] * a + bg[i] * (1 - a)),
    bg: bg.slice(0, 3),
  };
}

for (const scheme of ["light", "dark"] as const) {
  test(`sidebar text is readable in ${scheme} mode`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.emulateMedia({ colorScheme: scheme });
    await installSmokeMocks(page);
    await page.goto("/admin", { waitUntil: "load" });
    await expect(page.getByTestId("sidebar-nav-vehicles")).toBeVisible();
    await expect(page.getByText("Operations").first()).toBeVisible();

    const checks: [string, string, number][] = [
      ["inactive link", '[data-testid="sidebar-nav-vehicles"]', 4.5],
      ["active link", '[data-testid="sidebar-nav-dashboard"]', 4.5],
      ["section label", 'text=Operations >> nth=0', 3],
    ];
    for (const [name, selector, min] of checks) {
      const { fg, bg } = await colours(page, selector);
      const r = ratio(fg, bg);
      expect(r, `${name}: ${fg.map(Math.round)} on ${bg} is ${r.toFixed(2)}:1`).toBeGreaterThanOrEqual(min);
    }
  });
}

test("the menu starts with names, closes to icons, and remembers that", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await installSmokeMocks(page);
  await page.goto("/admin", { waitUntil: "load" });

  await expect(page.getByTestId("sidebar-nav-vehicles")).toContainText("Vehicles");
  // Home is lit; the count comes from the same summary as the phone's.
  await expect(page.getByTestId("sidebar-nav-dashboard")).toHaveAttribute("aria-current", "page");
  await expect(page.getByRole("link", { name: "Trips, 1 waiting" })).toBeVisible();

  await page.getByRole("button", { name: "Close menu" }).click();
  await page.reload({ waitUntil: "load" });

  // Icons only, but each link still has its name.
  const link = page.getByRole("link", { name: /^Vehicles/ }).and(page.getByTestId("sidebar-nav-vehicles"));
  await expect(link).toBeVisible();
  await expect(link).not.toContainText("Vehicles");

  await page.getByRole("button", { name: "Open menu" }).click();
  await expect(page.getByTestId("sidebar-nav-vehicles")).toContainText("Vehicles");
});
