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

// In-app browsers (Instagram, WhatsApp) often refuse the clipboard: sharing must not crash.
test("event share falls back when the clipboard is refused", async ({ context, page }) => {
    await prepare(context);
    await context.addInitScript(() => {
        Object.defineProperty(navigator, "share", { value: undefined });
        Object.defineProperty(navigator, "clipboard", { value: { writeText: () => Promise.reject(new Error("denied")) } });
    });
    const problems = watchProblems(page);
    let shown = "";
    page.on("dialog", dialog => { shown = dialog.defaultValue(); dialog.dismiss(); });
    await page.goto("/events/");
    await page.locator("[data-share]").first().click();
    await expect.poll(() => shown).toContain("/events/");
    expect(problems).toEqual([]);
});
