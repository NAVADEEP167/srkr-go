// Each browser gets one random device key, kept across visits, and sends it
// with database calls so limits apply per phone, not per Wi-Fi network.
const { test, expect } = require("@playwright/test");
const { prepare, openHome } = require("./helpers");

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

test("the visitor counter call sends a stable device key", async ({ context, page }) => {
    await prepare(context);
    const bodies = [];
    await context.route("**/rest/v1/rpc/increment_site_users", route => {
        bodies.push(JSON.parse(route.request().postData() || "{}"));
        return route.fulfill({
            status: 200, contentType: "application/json",
            headers: { "Access-Control-Allow-Origin": "*" }, body: "271"
        });
    });

    await openHome(page);
    await expect.poll(() => bodies.length).toBeGreaterThan(0);
    expect(bodies[0].p_device).toMatch(UUID);

    const saved = await page.evaluate(() => localStorage.getItem("srkrDeviceId"));
    expect(saved).toBe(bodies[0].p_device);

    await page.reload();
    const again = await page.evaluate(() => window.srkrDeviceId());
    expect(again, "the same key on the next visit").toBe(saved);
});

test("the device key works without localStorage", async ({ context, page }) => {
    await prepare(context);
    await context.addInitScript(() => {
        Object.defineProperty(window, "localStorage", { get() { throw new Error("blocked"); } });
    });
    await page.goto("/nic/");
    const id = await page.evaluate(() => [window.srkrDeviceId(), window.srkrDeviceId()]);
    expect(id[0]).toMatch(UUID);
    expect(id[1]).toBe(id[0]);
});
