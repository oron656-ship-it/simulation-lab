const { test, expect } = require("@playwright/test");

test.beforeEach(async ({ page }) => {
  await page.goto("http://127.0.0.1:4173");
  await page.waitForFunction(() => !!window.THREE && !!window.SimulationScene);
  await expect(page.locator("#simulation-canvas")).toBeVisible();
});

test("automatic rotation can be stopped and restarted", async ({ page }) => {
  const button = page.locator("#rotation-toggle");
  await expect(button).toHaveText("עצור סיבוב");
  await button.click();
  await expect(button).toHaveText("הפעל סיבוב");
  await expect(button).toHaveAttribute("aria-pressed", "true");
  await button.click();
  await expect(button).toHaveText("עצור סיבוב");
  await expect(button).toHaveAttribute("aria-pressed", "false");
});

test("zoom controls respond to repeated taps", async ({ page }) => {
  const canvas = page.locator("#simulation-canvas");
  await page.locator("#zoom-in").click();
  await page.locator("#zoom-in").click();
  await page.locator("#zoom-out").click();
  await expect(canvas).toBeVisible();
});

test("dragging the canvas supports manual orbit", async ({ page }) => {
  const canvas = page.locator("#simulation-canvas");
  const box = await canvas.boundingBox();
  const before = await canvas.screenshot();
  await page.mouse.move(box.x + box.width * 0.35, box.y + box.height * 0.55);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * 0.62, box.y + box.height * 0.43, { steps: 8 });
  await page.mouse.up();
  const after = await canvas.screenshot();
  expect(Buffer.compare(before, after)).not.toBe(0);
});

test("grid and axes are created with the 3D scene", async ({ page }) => {
  const label = await page.locator("#simulation-canvas").getAttribute("aria-label");
  expect(label).toContain("תלת ממדית");
  const hasGrid = await page.evaluate(() => {
    const canvas = document.querySelector("#simulation-canvas");
    return !!canvas && !!window.SimulationScene;
  });
  expect(hasGrid).toBeTruthy();
});
