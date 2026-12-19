// No needless requests: repeated taps and repeated views share requests.
const { test, expect } = require("@playwright/test");
const { prepare, openHome } = require("./helpers");

const CORS = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "*",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS"
};

// Answers a Supabase URL after `delay` ms and counts the real requests
// (not the browser's CORS pre-checks).
async function fake(context, pattern, body, delay = 0) {
    const calls = [];
    await context.route(pattern, async route => {
        const request = route.request();
        if (request.method() === "OPTIONS") {
            return route.fulfill({ status: 204, headers: CORS });
        }
        calls.push(request.postData() || request.url());
        if (delay) await new Promise(resolve => setTimeout(resolve, delay));
        return route.fulfill({
            status: 200, contentType: "application/json", headers: CORS,
            body: JSON.stringify(body)
        });
    });
    return calls;
}

test("picking a destination asks for its photos once", async ({ context, page }) => {
    await prepare(context);
    const gallery = await fake(context, "**/functions/v1/go-fan", { ok: true, posts: [] }, 300);

    await openHome(page);
    await page.evaluate(() => focusDestination("library"));
    await page.waitForTimeout(800);
    expect(gallery.length, "info panel and photo popup share one request").toBe(1);

    await page.evaluate(() => focusDestination("library"));
    await page.waitForTimeout(800);
    expect(gallery.length, "picking it again within 2 minutes reuses it").toBe(1);
});

test("feedback is not downloaded again and again", async ({ context, page }) => {
    await prepare(context);
    const feed = await fake(context, "**/rest/v1/feedback_posts*", [], 400);

    await openHome(page);
    // The button sits in the app's menu; press it directly.
    const press = selector => page.evaluate(s => document.querySelector(s).click(), selector);

    await press(".srkr-feedback-trigger");
    await expect.poll(() => feed.length).toBe(1);
    await page.waitForTimeout(500);

    await press(".srkr-feedback-close");
    await press(".srkr-feedback-trigger");
    await page.waitForTimeout(600);
    expect(feed.length, "reopening right away reuses the list").toBe(1);

    // Three quick taps on refresh: one request, plus one follow-up.
    await page.evaluate(() => {
        const refresh = document.querySelector(".srkr-feedback-refresh");
        refresh.click(); refresh.click(); refresh.click();
    });
    await page.waitForTimeout(1500);
    expect(feed.length).toBe(3);
});

test("a double tap checks the host password once", async ({ context, page }) => {
    await prepare(context);
    const verify = await fake(context, "**/rest/v1/rpc/verify_srkr_host", { ok: false, message: "Wrong password." }, 400);

    await openHome(page);
    await page.evaluate(() => {
        document.querySelector(".srkr-host-password").value = "wrong";
        const button = document.querySelector(".srkr-host-verify");
        button.click();
        button.click();
    });
    await page.waitForTimeout(1000);
    expect(verify.length, "one wrong try, not two (two would block the phone)").toBe(1);
});
