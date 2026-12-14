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

test("zoom buttons change camera distance in both directions", async ({ page }) => {
  const canvas = page.locator("#simulation-canvas");
  const initial = Number(await canvas.getAttribute("data-camera-radius"));
  await page.locator("#zoom-in").click();
  const closer = Number(await canvas.getAttribute("data-camera-radius"));
  expect(closer).toBeLessThan(initial);
  await page.locator("#zoom-out").click();
  const farther = Number(await canvas.getAttribute("data-camera-radius"));
  expect(farther).toBeGreaterThan(closer);
});

test("dragging the canvas changes the manual camera orbit", async ({ page }) => {
  await page.locator("#rotation-toggle").click();
  const canvas = page.locator("#simulation-canvas");
  const before = Number(await canvas.getAttribute("data-camera-azimuth"));
  const box = await canvas.boundingBox();
  await page.mouse.move(box.x + box.width * 0.35, box.y + box.height * 0.55);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * 0.62, box.y + box.height * 0.43, { steps: 8 });
  await page.mouse.up();
  const after = Number(await canvas.getAttribute("data-camera-azimuth"));
  expect(Math.abs(after - before)).toBeGreaterThan(0.1);
});

test("two-finger pinch changes camera distance", async ({ page }) => {
  const canvas = page.locator("#simulation-canvas");
  const initial = Number(await canvas.getAttribute("data-camera-radius"));
  await page.evaluate(() => {
    const target = document.querySelector("#simulation-canvas");
    const fire = (type, id, x, y) => target.dispatchEvent(new PointerEvent(type, {
      pointerId: id, pointerType: "touch", isPrimary: id === 1,
      clientX: x, clientY: y, bubbles: true, cancelable: true
    }));
    fire("pointerdown", 1, 400, 400);
    fire("pointerdown", 2, 600, 400);
    fire("pointermove", 2, 700, 400);
    fire("pointerup", 1, 400, 400);
    fire("pointerup", 2, 700, 400);
  });
  const after = Number(await canvas.getAttribute("data-camera-radius"));
  expect(after).toBeLessThan(initial);
});

test("navigation buttons update the selected tab", async ({ page }) => {
  const simulation = page.locator("#bottom-nav button").nth(1);
  await simulation.click();
  await expect(simulation).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("#bottom-nav button").first()).toHaveAttribute("aria-pressed", "false");
});

test("the scene creates a visible grid and coordinate axes", async ({ page }) => {
  const canvas = page.locator("#simulation-canvas");
  await expect(canvas).toHaveAttribute("data-scene-ready", "true");
  await expect(canvas).toHaveAttribute("data-grid-visible", "true");
  await expect(canvas).toHaveAttribute("data-axes-visible", "true");
});
