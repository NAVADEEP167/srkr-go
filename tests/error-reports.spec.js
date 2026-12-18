// A crash in the browser is reported to the database, without personal data.
const { test, expect } = require("@playwright/test");
const { prepare, openHome } = require("./helpers");

test("a crash is sent as a crash report", async ({ context, page }) => {
    await prepare(context);
    // Reports are normally skipped on localhost; switch them on for this test.
    await context.addInitScript(() => { window.SRKR_FORCE_ERROR_REPORTS = true; });

    const reports = [];
    await context.route("**/rest/v1/rpc/log_client_error", route => {
        reports.push(JSON.parse(route.request().postData()));
        return route.fulfill({ status: 204, headers: { "Access-Control-Allow-Origin": "*" } });
    });

    await openHome(page);
    await page.addScriptTag({ content: "setTimeout(function () { throw new Error('test crash'); });" });
    await page.addScriptTag({ content: "setTimeout(function () { throw new Error('test crash'); });" });

    await expect.poll(() => reports.length).toBe(1);
    await page.waitForTimeout(500);
    expect(reports.length, "the same crash is sent only once").toBe(1);
    expect(reports[0].p_message).toContain("test crash");
    expect(reports[0].p_page).toBe("/");
    expect(reports[0].p_device).toMatch(/^[0-9a-f-]{36}$/);
    expect(JSON.stringify(reports[0])).not.toMatch(/localhost:8765|latitude|longitude/);
});

test("no reports are sent on localhost normally", async ({ context, page }) => {
    await prepare(context);
    let sent = 0;
    await context.route("**/rest/v1/rpc/log_client_error", route => { sent++; return route.abort(); });
    await openHome(page);
    await page.addScriptTag({ content: "setTimeout(function () { throw new Error('local crash'); });" });
    await page.waitForTimeout(800);
    expect(sent).toBe(0);
});
