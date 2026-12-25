import { test, expect } from "@playwright/test";
import { installTripsMocks } from "../../fixtures/trips.fixtures";

/**
 * Recording a completed trip on a phone: a cost, its amount and its × share a
 * line whose right edge is the fields' edge, and the dates field starts its text
 * where the other fields do. Fully mocked.
 */
for (const width of [320, 390]) {
  test.describe(`${width}px`, () => {
    test.use({ viewport: { width, height: 844 } });

    test("the × beside a cost ends level with the fields above it", async ({ page }) => {
      await installTripsMocks(page);
      await page.goto("/admin/trip-bookings?new=completed");
      const sheet = page.getByRole("dialog");
      await sheet.getByRole("button", { name: "Add a cost" }).click();
      const label = sheet.getByLabel("Cost label");
      await label.fill("Toll");
      const remove = sheet.getByRole("button", { name: "Remove Toll" });
      await remove.scrollIntoViewIfNeeded();

      // Read in one frame: the sheet may still be scrolling.
      const at = await sheet.evaluate((el) => {
        const box = (n: Element) => n.getBoundingClientRect();
        const button = el.querySelector('[aria-label="Remove Toll"]')!;
        const field = (name: string) => el.querySelector(`[aria-label="${name}"]`)!;
        const amount = (name: string) => box(field(name).closest('[data-ui="input"]') ?? field(name));
        const cross = box(button.querySelector("path")!);
        return {
          edge: box(el.querySelector("#notes")!).right,
          cross: cross.right,
          crossMiddle: cross.y + cross.height / 2,
          button: { width: box(button).width, height: box(button).height, right: box(button).right },
          toll: { left: amount("Toll amount").left, right: amount("Toll amount").right, middle: amount("Toll amount").y + amount("Toll amount").height / 2 },
          diesel: { left: amount("Diesel amount").left, right: amount("Diesel amount").right },
        };
      });
      expect(Math.abs(at.cross - at.edge)).toBeLessThanOrEqual(1.5);
      expect(Math.abs(at.crossMiddle - at.toll.middle)).toBeLessThanOrEqual(1);
      expect(at.button.width).toBeGreaterThanOrEqual(44);
      expect(at.button.height).toBeGreaterThanOrEqual(44);
      expect(at.button.right).toBeLessThanOrEqual(width);
      // The button never covers the amount, the amounts start level, and a cost with no × runs to the edge.
      expect(at.toll.right).toBeLessThanOrEqual(at.button.right - at.button.width + 0.5);
      expect(at.toll.left).toBe(at.diesel.left);
      expect(at.diesel.right).toBe(at.edge);

      await remove.click();
      await expect(label).toHaveCount(0);
    });

    test("the dates field starts its text where the other fields do", async ({ page }) => {
      await installTripsMocks(page);
      await page.goto("/admin/trip-bookings?new=completed");
      const sheet = page.getByRole("dialog");
      await expect(sheet.locator("#tripDates")).toBeVisible();
      const [name, dates] = await sheet.evaluate((el) => {
        const input = el.querySelector("#customerName")!;
        const style = getComputedStyle(input);
        const inside = input.getBoundingClientRect().left + parseFloat(style.borderLeftWidth) + parseFloat(style.paddingLeft);
        const text = (id: string) => {
          const range = document.createRange();
          range.selectNodeContents(el.querySelector(`${id} span`)!);
          return range.getBoundingClientRect().left;
        };
        return [inside, text("#tripDates")];
      });
      expect(dates).toBeCloseTo(name, 0);
    });
  });
}
