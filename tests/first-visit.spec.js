// A brand-new visitor can always get from the intro into the app.
const { test, expect } = require("@playwright/test");
const { prepare, watchProblems } = require("./helpers");

test.use({ viewport: { width: 390, height: 844 } });

async function reachCheckpoint(page) {
    await page.goto("/");
    await page.waitForFunction(() => typeof window.L !== "undefined");
    await page.keyboard.press("End");
    await page.locator("#srkrStartButton").click();
    await expect(page.locator("#srkrManualCheckpoint")).toBeVisible();
}

async function expectInApp(page) {
    await expect(page.locator("#srkrManualCheckpoint")).toBeHidden();
    await expect(page.locator("#srkrWelcome")).toHaveCount(0);
    expect(await page.evaluate(() => localStorage.getItem("srkrGoManualOpened_v1"))).toBe("true");
}

test("skip the guide", async ({ context, page }) => {
    await prepare(context, { returningUser: false });
    const problems = watchProblems(page);
    await reachCheckpoint(page);
    await page.locator("#srkrCheckpointCancel").click();
    await expectInApp(page);
    expect(problems).toEqual([]);
});

test("take the 1-minute guide", async ({ context, page }) => {
    await prepare(context, { returningUser: false });
    const problems = watchProblems(page);
    await reachCheckpoint(page);
    await page.locator("#srkrCheckpointOpenManual").click();
    await expect(page.locator("#srkrUserManual")).toBeVisible();
    await page.locator(".srkr-manual-done").click();
    await expectInApp(page);
    expect(problems).toEqual([]);
});

test("Escape gets a new visitor into the app", async ({ context, page }) => {
    await prepare(context, { returningUser: false });
    await page.goto("/");
    await page.waitForFunction(() => typeof window.L !== "undefined");
    await page.keyboard.press("Escape");
    await page.waitForTimeout(500);
    await page.keyboard.press("Escape");
    await expectInApp(page);
});

test("a returning visitor goes straight in with Escape", async ({ context, page }) => {
    await prepare(context);
    await page.goto("/");
    await page.waitForFunction(() => typeof window.L !== "undefined");
    await page.keyboard.press("Escape");
    await expect(page.locator("#srkrWelcome")).toHaveCount(0);
});
