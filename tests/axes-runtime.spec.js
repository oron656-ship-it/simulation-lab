const { test, expect } = require("@playwright/test");

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await page.waitForFunction(() => window.simulationScene && window.simulationScene.scene && window.simulationScene.renderer);
});

test("renders a WebGL canvas and the world/object axes", async ({ page }) => {
  const state = await page.evaluate(() => {
    const scene = window.simulationScene.scene;
    const world = scene.getObjectByName("world-axes");
    const cube = scene.getObjectByName("test-cube");
    const object = cube && cube.getObjectByName("object-axes");
    return {
      canvas: !!document.querySelector("#workspace canvas"),
      worldAxesAtOrigin: !!world && world.position.length() === 0,
      cubeOnGround: !!cube && Math.abs(cube.position.y - 0.5) < 1e-8,
      objectAxesAttached: !!object && object.parent === cube,
      rendererWidth: window.simulationScene.renderer.domElement.width
    };
  });
  expect(state.canvas).toBeTruthy();
  expect(state.worldAxesAtOrigin).toBeTruthy();
  expect(state.cubeOnGround).toBeTruthy();
  expect(state.objectAxesAttached).toBeTruthy();
  expect(state.rendererWidth).toBeGreaterThan(0);
});

test("world axes stay fixed while the cube rotates", async ({ page }) => {
  const before = await page.evaluate(() => {
    const scene = window.simulationScene.scene;
    return { world: scene.getObjectByName("world-axes").quaternion.toArray(), cube: scene.getObjectByName("test-cube").rotation.y };
  });
  await page.waitForTimeout(250);
  const after = await page.evaluate(() => {
    const scene = window.simulationScene.scene;
    return { world: scene.getObjectByName("world-axes").quaternion.toArray(), cube: scene.getObjectByName("test-cube").rotation.y };
  });
  expect(after.world).toEqual(before.world);
  expect(after.cube).not.toBe(before.cube);
});

test("rotation stop button pauses and resumes the cube", async ({ page }) => {
  await page.locator("#rotation-toggle").click();
  const stopped = await page.evaluate(() => window.simulationScene.scene.getObjectByName("test-cube").rotation.y);
  await page.waitForTimeout(200);
  const stillStopped = await page.evaluate(() => window.simulationScene.scene.getObjectByName("test-cube").rotation.y);
  expect(stillStopped).toBe(stopped);
  await page.locator("#rotation-toggle").click();
  await page.waitForTimeout(200);
  const resumed = await page.evaluate(() => window.simulationScene.scene.getObjectByName("test-cube").rotation.y);
  expect(resumed).not.toBe(stillStopped);
});

test("world and object axis visibility controls work independently", async ({ page }) => {
  await page.locator("#world-axes-toggle").click();
  let visible = await page.evaluate(() => ({ world: window.simulationScene.scene.getObjectByName("world-axes").visible, object: window.simulationScene.scene.getObjectByName("test-cube").getObjectByName("object-axes").visible }));
  expect(visible).toEqual({ world: false, object: true });
  await page.locator("#object-axes-toggle").click();
  visible = await page.evaluate(() => ({ world: window.simulationScene.scene.getObjectByName("world-axes").visible, object: window.simulationScene.scene.getObjectByName("test-cube").getObjectByName("object-axes").visible }));
  expect(visible).toEqual({ world: false, object: false });
});

test("mouse drag orbits camera and wheel zooms", async ({ page }) => {
  const canvas = page.locator("#workspace canvas");
  const box = await canvas.boundingBox();
  const before = await page.evaluate(() => ({ position: window.simulationScene.camera.position.toArray(), radius: window.simulationScene.camera.position.length() }));
  await page.mouse.move(box.x + box.width * 0.5, box.y + box.height * 0.5);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * 0.65, box.y + box.height * 0.58, { steps: 5 });
  await page.mouse.up();
  const orbited = await page.evaluate(() => window.simulationScene.camera.position.toArray());
  expect(orbited).not.toEqual(before.position);
  await page.mouse.move(box.x + box.width * 0.5, box.y + box.height * 0.5);
  await page.mouse.wheel(0, -300);
  const zoomed = await page.evaluate(() => window.simulationScene.camera.position.length());
  expect(zoomed).toBeLessThan(Math.hypot(...orbited));
});
