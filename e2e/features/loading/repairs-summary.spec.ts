import { expect, test, type Route } from "@playwright/test";
import { installSmokeMocks } from "../../fixtures/smoke.fixtures";
import { successfulJson } from "../../fixtures/mockEnvelope";

/** The summary cards are on screen while the totals load, with placeholders for the figures. */
/** One in each of the three desktop tiles, where the figure goes. */
const SKELETONS = 3;

for (const [screen, viewport] of [
  ["desktop", { width: 1280, height: 800 }],
  ["phone", { width: 390, height: 844 }],
] as const) {
  test(`repair summary cards show placeholders until the totals arrive on ${screen}`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await installSmokeMocks(page);

    // Held back until the test lets it go. Registered last, so it answers first.
    const held: Route[] = [];
    await page.route("**/api/repair-records?**", (route) => {
      held.push(route);
    });

    await page.goto("/admin/repair-records");
    const cards = page.getByTestId("repair-records-summary");
    // A phone shows the navy card: what was spent, then open, fixed and all repairs; a desktop three tiles.
    await expect(cards.getByText(screen === "phone" ? "Spent" : "Spent on repairs")).toBeVisible();
    await expect(cards.locator('[data-ui="skeleton"]')).toHaveCount(screen === "phone" ? 4 : SKELETONS);

    await expect.poll(() => held.length).toBe(1);
    await held[0].fulfill({
      contentType: "application/json",
      body: JSON.stringify(
        successfulJson({
          data: [],
          total: 33,
          summary: {
            totalCount: 33,
            totalCost: 345658,
            electricalCost: 295037,
            mechanicalCost: 50621,
            openCount: 27,
            closedCount: 6,
          },
        }),
      ),
    });

    await expect(cards.getByText("₹3,45,658")).toBeVisible();
    await expect(cards.locator('[data-ui="skeleton"]')).toHaveCount(0);

    // Phones have no page buttons; they load more rows on scroll.
    if (screen === "phone") return;

    // Another page: the totals aren't asked for again, but the cards load with the list.
    await page.getByRole("button", { name: "Next page" }).click();
    await expect(cards.locator('[data-ui="skeleton"]')).toHaveCount(SKELETONS);

    await expect.poll(() => held.length).toBe(2);
    await held[1].fulfill({
      contentType: "application/json",
      body: JSON.stringify(successfulJson({ data: [], total: 33 })),
    });
    await expect(cards.getByText("₹3,45,658")).toBeVisible();
  });
}
