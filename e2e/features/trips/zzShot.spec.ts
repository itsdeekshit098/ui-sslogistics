import { test } from "@playwright/test";
import { installVehiclesMocks } from "../../fixtures/vehicles.fixtures";
for (const [n, w, h] of [["desk", 1280, 800], ["phone", 390, 844]] as const)
test("shot " + n, async ({ page }) => {
  await page.setViewportSize({ width: w, height: h });
  await installVehiclesMocks(page);
  await page.goto("/admin/vehicles");
  await page.waitForTimeout(1500);
  await page.screenshot({ path: process.env.SHOT_DIR + `/pg-vehicles-${n}.png` });
});
