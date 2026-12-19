// Links into the app (shared places, home-screen shortcuts) open the right thing.
const { test, expect } = require("@playwright/test");
const { prepare, CAMPUS } = require("./helpers");

test.use({ geolocation: CAMPUS, permissions: ["geolocation"] });

test("a shared place link starts navigation", async ({ context, page }) => {
    await prepare(context);
    await page.goto("/?go=library");
    await expect.poll(() => page.evaluate(() => window.SRKRNavigation?.getDestinationId?.()), { timeout: 10000 }).toBe("library");
    expect(await page.evaluate(() => location.search)).toBe("");
});

test("an old or mistyped place link explains itself", async ({ context, page }) => {
    await prepare(context);
    await page.goto("/?go=not-a-place");
    await expect(page.locator("#statusMessage")).toContainText("isn't on the campus map", { timeout: 10000 });
    expect(await page.evaluate(() => location.search)).toBe("");
});

test("the Find Faculty shortcut opens the faculty finder", async ({ context, page }) => {
    await prepare(context);
    await page.goto("/?tool=faculty");
    await expect(page.getByText("Faculty Finder").first()).toBeVisible({ timeout: 10000 });
});
