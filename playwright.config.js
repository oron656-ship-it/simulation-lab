const { defineConfig } = require("@playwright/test");
module.exports = defineConfig({
  testDir: "./tests",
  timeout: 30000,
  retries: 0,
  use: {
    headless: true,
    viewport: { width: 1280, height: 800 },
    deviceScaleFactor: 1
  },
  webServer: {
    command: "npx http-server . -p 4173 -c-1",
    port: 4173,
    reuseExistingServer: !process.env.CI
  }
});
