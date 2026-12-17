// Automated tests for SRKR Go. Run them with: npm test
// They start a small local web server, open the app in Chromium
// and check that the main things still work.
const { defineConfig } = require("@playwright/test");

module.exports = defineConfig({
    testDir: "./tests",
    timeout: 60_000,
    retries: process.env.CI ? 1 : 0,
    reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : "list",
    use: {
        baseURL: "http://localhost:8765",
        trace: "off"
    },
    webServer: {
        command: "python3 -m http.server 8765",
        url: "http://localhost:8765/",
        reuseExistingServer: !process.env.CI,
        stdout: "ignore",
        stderr: "ignore"
    }
});
