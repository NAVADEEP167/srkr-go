// Navigation is the heart of SRKR Go, so it gets the most checks.
const { test, expect } = require("@playwright/test");
const { CAMPUS, prepare, watchProblems, openHome } = require("./helpers");

test.use({
    viewport: { width: 400, height: 860 },
    geolocation: CAMPUS,
    permissions: ["geolocation"]
});

test("every destination gets a route with a distance", async ({ context, page }) => {
    await prepare(context);
    const problems = watchProblems(page);
    await openHome(page);
    await page.evaluate(() => startLocationTracking());
    await page.waitForTimeout(1500);

    const ids = await page.evaluate(() =>
        [...document.getElementById("destination").options].map(o => o.value).filter(Boolean)
    );
    expect(ids.length).toBeGreaterThan(20);

    const broken = [];
    for (const id of ids) {
        await page.evaluate(id => {
            if (navigationActive) document.getElementById("srkrNavigationStop").click();
            startLocationTracking();
            return SRKRNavigation.resume(id);
        }, id);
        await page.waitForTimeout(300);
        const state = await page.evaluate(() => ({
            active: navigationActive,
            distance: document.getElementById("srkrNavigationDistance").textContent.trim()
        }));
        if (!state.active || !/\d/.test(state.distance)) broken.push({ id, ...state });
    }
    expect(broken).toEqual([]);
    expect(problems).toEqual([]);
});

test("walking a route counts down and ends with arrival", async ({ context, page }) => {
    test.setTimeout(180_000);
    await prepare(context);
    const problems = watchProblems(page);
    await openHome(page);

    await page.selectOption("#destination", "library");
    await page.locator("#navigateButton").click();
    await page.waitForFunction(() => navigationActive, null, { timeout: 5000 }).catch(async () => {
        await page.locator("#navigateButton").click();
    });
    await page.waitForFunction(() =>
        navigationActive &&
        Array.isArray(navigationInstructionRoutePath) &&
        navigationInstructionRoutePath.length > 1
    );

    // Walk the drawn route in 4 m steps about a second apart: normal walking
    // speed. Faster "walking" is rightly ignored by the app as a GPS jump.
    const route = await page.evaluate(() =>
        navigationInstructionRoutePath.map(p => (Array.isArray(p) ? p : [p.lat, p.lng]))
    );
    const steps = [];
    for (let i = 1; i < route.length; i++) {
        const [a, b] = [route[i - 1], route[i]];
        const metres = Math.hypot((b[0] - a[0]) * 110574, (b[1] - a[1]) * 106700);
        const n = Math.max(1, Math.ceil(metres / 4));
        for (let k = 1; k <= n; k++) {
            steps.push([a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n]);
        }
    }

    expect(steps.length).toBeGreaterThan(5);
    let previous = Infinity;
    let arrived = false;
    for (const [latitude, longitude] of steps) {
        await context.setGeolocation({ latitude, longitude, accuracy: 5 });
        await page.waitForTimeout(900);
        if (await page.locator("#srkrDestinationYes").isVisible()) {
            arrived = true;
            break;
        }
        const remaining = parseFloat(
            await page.locator("#srkrNavigationDistance").textContent()
        );
        if (Number.isFinite(remaining)) {
            // Distance left may wobble a little with GPS, but must not jump back up.
            expect(remaining).toBeLessThanOrEqual(previous + 6);
            previous = remaining;
        }
    }

    expect(arrived, "arrival question was shown").toBe(true);
    await page.locator("#srkrDestinationYes").click();
    await page.locator("#srkrNavigationStop").click();
    await expect.poll(() => page.evaluate(() => navigationActive)).toBe(false);
    expect(problems).toEqual([]);
});

test("'Find a place' puts the cursor in the search box", async ({ context, page }) => {
    await prepare(context);
    await openHome(page);
    await page.locator('[data-dash="search"], .srkr-dash-actions button').first().click();
    await expect(page.locator("#destinationSearch")).toBeFocused();
});
