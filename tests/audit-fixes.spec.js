// Problems found in the December 2026 audit (every screen size, network
// speed and failure), kept fixed.
const { test, expect } = require("@playwright/test");
const { prepare, openHome, watchProblems } = require("./helpers");

test("info cards: the name and the number are on separate lines", async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
    await prepare(context);
    const page = await context.newPage();
    await openHome(page);
    await page.evaluate(() => window.SRKRCampusInfo.open("help"));
    const call = page.locator(".ci-action.ci-call").first();
    await expect(call).toBeVisible();
    const [name, number] = await Promise.all([call.locator("b").boundingBox(), call.locator("small").boundingBox()]);
    expect(number.y).toBeGreaterThanOrEqual(name.y + name.height - 1);
    await context.close();
});

test("the intro plays on the first visit only, and Tools can replay it", async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
    await prepare(context);
    const page = await context.newPage();
    const problems = watchProblems(page);

    await page.goto("/");
    await expect(page.locator("#srkrWelcome")).toBeVisible();
    await page.locator("#srkrSkipIntro").click();
    await expect(page.locator("#srkrWelcome")).toHaveCount(0);

    await page.reload();
    await page.waitForFunction(() => typeof window.SRKRFeatures !== "undefined");
    await expect(page.locator("#srkrWelcome")).toHaveCount(0);

    await page.locator('.srkr-tab[data-tab="tools"]').click();
    await page.locator('.srkr-tool[data-tool="intro"], .srkr-tool:has-text("Watch the intro")').first().click();
    await expect(page.locator("#srkrWelcome")).toBeVisible();
    expect(problems).toEqual([]);
    await context.close();
});

test("if the map library fails, the page says so instead of loading forever", async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" });
    await prepare(context);
    await context.route(/vendor\/leaflet\/leaflet\.js/, route => route.abort());
    const page = await context.newPage();
    await page.goto("/");
    await expect(page.locator("#mapLoading")).toContainText("couldn't load");
    await expect(page.locator("#mapLoading .map-loading-retry")).toBeVisible();
    await context.close();
});

test("the manual has room for its content on a landscape phone", async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true });
    await prepare(context);
    const page = await context.newPage();
    await openHome(page);
    await page.evaluate(() => window.SRKRManual.open());
    const box = await page.locator("#srkrManualContent").boundingBox();
    expect(box.height).toBeGreaterThan(150);
    await context.close();
});

test("returning visitors (no intro) can open the manual from the tab bar", async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
    await prepare(context);
    await context.addInitScript(() => localStorage.setItem("srkrGoIntroSeen_v1", "true"));
    const page = await context.newPage();
    const problems = watchProblems(page);
    await page.goto("/");
    await expect(page.locator("#srkrWelcome")).toHaveCount(0);
    await page.locator('.srkr-tab[data-tab="manual"]').click();
    await expect(page.locator("#srkrUserManual")).toBeVisible();
    await page.locator("#srkrCloseManual").click();
    await expect(page.locator("#srkrUserManual")).toBeHidden();
    expect(problems).toEqual([]);
    await context.close();
});

test("the opening splash goes away once the page has loaded", async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
    await prepare(context);
    const page = await context.newPage();
    await openHome(page);
    await expect(page.locator("#srkrBoot")).toHaveCount(0);
    await context.close();
});

test("offline: panels say so and the map shows an offline note", async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
    await prepare(context);
    await context.addInitScript(() => localStorage.setItem("srkrGoIntroSeen_v1", "true"));
    const page = await context.newPage();
    await page.goto("/");
    await page.waitForFunction(() => document.querySelector("#map .leaflet-tile-pane"));
    await context.setOffline(true);
    await page.evaluate(() => window.dispatchEvent(new Event("offline")));
    await page.locator('.srkr-tab[data-tab="alerts"]').click();
    await expect(page.locator("#srkrFeaturePanelBody .srkr-state-offline")).toBeVisible();
    await expect(page.locator("#map .srkr-map-status")).toContainText("Offline");
    await context.close();
});
