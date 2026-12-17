// Each page opens without crashes, blocked files or failed integrity checks.
const { test, expect } = require("@playwright/test");
const { prepare, watchProblems } = require("./helpers");

for (const url of ["/", "/nic/", "/events/"]) {
    test(`${url} loads cleanly`, async ({ context, page }) => {
        await prepare(context);
        const problems = watchProblems(page);
        await page.goto(url);
        await page.waitForLoadState("load");
        await page.waitForTimeout(1500);

        if (url !== "/events/") {
            // Leaflet and Supabase only run if their integrity hashes matched.
            expect(await page.evaluate(() => typeof window.L)).toBe("object");
            expect(await page.evaluate(() => typeof (window.supabase && window.supabase.createClient)))
                .toBe("function");
        }
        expect(problems).toEqual([]);
    });
}
