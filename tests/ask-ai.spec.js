// Ask SRKR AI: the chat sends the question to the srkr-ask function, shows the
// streamed answer, adds Navigate buttons for campus places, and copes with the
// daily limit and a dropped connection. The function is faked here: the tests
// never call the real AI.
const { test, expect } = require("@playwright/test");
const { prepare, watchProblems, openHome } = require("./helpers");

const FUNCTION = "**/functions/v1/srkr-ask";
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "*" };

function sse(events) {
    return events.map(e => `data: ${JSON.stringify(e)}\n\n`).join("");
}

async function fakeFunction(page, handler) {
    const requests = [];
    await page.route(FUNCTION, async route => {
        if (route.request().method() === "OPTIONS") return route.fulfill({ status: 204, headers: CORS });
        const body = JSON.parse(route.request().postData());
        requests.push(body);
        return handler(route, body, requests.length);
    });
    return requests;
}

test("the AI is switched off: no way into it is shown", async ({ context, page }) => {
    await prepare(context);
    await openHome(page);
    expect(await page.evaluate(() => typeof window.SRKRAsk)).toBe("undefined");
    await expect(page.locator(".srkr-ask-link, .srkr-dash-ask")).toHaveCount(0);
});

test.describe("with the AI previewed", () => {
test.beforeEach(async ({ context }) => {
    await context.addInitScript(() => localStorage.setItem("srkrAskPreview", "on"));
});

test("asks a question, streams the answer and offers navigation", async ({ context, page }) => {
    await prepare(context);
    const problems = watchProblems(page);
    const requests = await fakeFunction(page, route => route.fulfill({
        status: 200,
        headers: { ...CORS, "Content-Type": "text/event-stream" },
        body: sse([
            { type: "status", text: "Searching srkrec.ac.in…" },
            { type: "text", text: "The **Library** is a short walk from the " },
            { type: "text", text: "CSE Block.\n- Open till 8 PM\n- Call 9876543210" },
            { type: "sources", items: [
                { url: "https://www.srkrec.ac.in/library/", title: "Library" },
                { url: "https://evil.example.com/", title: "Not the college" }
            ] },
            { type: "done" }
        ])
    }));
    await openHome(page);

    // The home dashboard bar opens the chat.
    await page.locator(".srkr-dash-ask").click();
    const chat = page.locator("dialog.srkr-ask");
    await expect(chat).toBeVisible();
    await expect(chat.locator(".srkr-ask-suggestions button")).toHaveCount(6);

    await chat.locator("textarea").fill("Where is the library?");
    await chat.locator("textarea").press("Enter");

    const answer = chat.locator(".srkr-ask-assistant").last();
    await expect(answer).toContainText("The Library is a short walk from the CSE Block.");
    await expect(answer.locator("b").first()).toHaveText("Library");
    await expect(answer.locator("li")).toHaveCount(2);
    await expect(answer.locator('a[href="tel:9876543210"]')).toHaveCount(1);
    // Only srkrec.ac.in pages are shown as sources.
    await expect(answer.locator(".srkr-ask-sources a")).toHaveCount(1);
    await expect(answer.locator(".srkr-ask-sources a")).toHaveAttribute("href", "https://www.srkrec.ac.in/library/");
    // Both places become Navigate buttons, in the order they are named.
    const go = answer.locator("[data-ask-go]");
    await expect(go).toHaveCount(2);
    await expect(go.nth(0)).toHaveAttribute("data-ask-go", "library");
    await expect(go.nth(1)).toHaveAttribute("data-ask-go", "cse");

    expect(requests[0].question).toBe("Where is the library?");
    expect(requests[0].history).toEqual([]);
    expect(requests[0].lang).toBe("en");
    expect(requests[0].device_id).toMatch(/^[0-9a-f-]{36}$/);

    // A follow-up sends the earlier turn so the AI has context.
    await chat.locator("textarea").fill("Is it open on Sunday?");
    await chat.locator(".srkr-ask-send").click();
    await expect(chat.locator(".srkr-ask-assistant")).toHaveCount(2);
    expect(requests[1].history.map(m => m.role)).toEqual(["user", "assistant"]);
    expect(requests[1].history[0].content).toBe("Where is the library?");

    // Navigate closes the chat and starts the route.
    await go.nth(0).click();
    await expect(chat).toBeHidden();
    await expect.poll(() => page.evaluate(() => window.SRKRNavigation.getDestinationId())).toBe("library");

    expect(problems).toEqual([]);
});

test("answers can't inject HTML", async ({ context, page }) => {
    await prepare(context);
    await fakeFunction(page, route => route.fulfill({
        status: 200,
        headers: { ...CORS, "Content-Type": "text/event-stream" },
        body: sse([
            { type: "text", text: '<img src=x onerror="window.hacked=1"> [click](javascript:alert(1)) **ok**' },
            { type: "done" }
        ])
    }));
    await openHome(page);
    await page.evaluate(() => window.SRKRAsk.open("hello"));
    const answer = page.locator(".srkr-ask-assistant").last();
    await expect(answer).toContainText("<img src=x");
    await expect(answer.locator("img")).toHaveCount(0);
    await expect(answer.locator('a[href^="javascript"]')).toHaveCount(0);
    expect(await page.evaluate(() => window.hacked)).toBeUndefined();
});

test("shows the daily limit and errors, and keeps working", async ({ context, page }) => {
    await prepare(context);
    await fakeFunction(page, (route, body, n) => {
        if (n === 1) {
            return route.fulfill({
                status: 429, headers: { ...CORS, "Content-Type": "application/json" },
                body: JSON.stringify({ ok: false, limit: true, message: "You've asked 10 questions today, the daily limit." })
            });
        }
        if (n === 2) return route.abort();
        // Stream that stops before "done"
        return route.fulfill({
            status: 200, headers: { ...CORS, "Content-Type": "text/event-stream" },
            body: sse([{ type: "text", text: "Half an answer" }])
        });
    });
    await openHome(page);
    await page.evaluate(() => window.SRKRAsk.open());
    const chat = page.locator("dialog.srkr-ask");

    await chat.locator("[data-ask-suggest]").first().click();
    await expect(chat.locator(".srkr-ask-notice")).toContainText("10 questions today");
    await expect(chat.locator(".srkr-ask-send")).toBeEnabled();

    await chat.locator("textarea").fill("again");
    await chat.locator("textarea").press("Enter");
    await expect(chat.locator(".srkr-ask-notice").last()).toContainText("Couldn't reach SRKR AI");

    await chat.locator("textarea").fill("third");
    await chat.locator("textarea").press("Enter");
    await expect(chat.locator(".srkr-ask-assistant")).toContainText("Half an answer");
    await expect(chat.locator(".srkr-ask-notice").last()).toContainText("cut off");

    // New chat clears it.
    await chat.locator("[data-ask-new]").click();
    await expect(chat.locator(".srkr-ask-msg")).toHaveCount(0);
    await expect(chat.locator(".srkr-ask-welcome")).toBeVisible();
});

test("the chat is in the Tools tab and speaks Telugu", async ({ context, page }) => {
    await prepare(context);
    const requests = await fakeFunction(page, route => route.fulfill({
        status: 200, headers: { ...CORS, "Content-Type": "text/event-stream" },
        body: sse([{ type: "text", text: "లైబ్రరీ CSE Block పక్కన ఉంది." }, { type: "done" }])
    }));
    await openHome(page);
    await page.evaluate(() => window.SRKRi18n.set("te"));
    await page.evaluate(() => window.SRKRTabs.openTool("ask-ai"));

    const chat = page.locator("dialog.srkr-ask");
    await expect(chat.locator("h3")).toHaveText("SRKR AIని అడగండి");
    await expect(chat.locator("textarea")).toHaveAttribute("placeholder", "SRKR గురించి ఏదైనా అడగండి…");
    await chat.locator("textarea").fill("లైబ్రరీ ఎక్కడ?");
    await chat.locator("textarea").press("Enter");
    await expect(chat.locator(".srkr-ask-assistant")).toContainText("లైబ్రరీ CSE Block పక్కన ఉంది.");
    // The place name in the Navigate button stays in English (it's the map's name).
    await expect(chat.locator("[data-ask-go] b")).toHaveText("CSE Block");
    await expect(chat.locator("[data-ask-go]")).toContainText("ఇక్కడికి వెళ్ళండి");
    expect(requests[0].lang).toBe("te");
});

test("the place search offers the AI when nothing matches", async ({ context, page }) => {
    await prepare(context);
    const requests = await fakeFunction(page, route => route.fulfill({
        status: 200, headers: { ...CORS, "Content-Type": "text/event-stream" },
        body: sse([{ type: "text", text: "Try the Library." }, { type: "done" }])
    }));
    await openHome(page);
    // Nothing on the map matches: the suggestions offer to ask the AI.
    await page.locator("#destinationSearch").fill("zzqx bike repair");
    const row = page.locator(".srkr-ask-suggestion");
    await expect(row).toContainText("zzqx bike repair");
    await row.click();
    await expect(page.locator(".srkr-ask-assistant")).toContainText("Try the Library.");
    expect(requests[0].question).toBe("zzqx bike repair");

    // The link under the search asks what was typed too.
    await page.keyboard.press("Escape");
    await page.locator("#destinationSearch").fill("photocopy shop");
    await page.locator(".navigator-card > h2").click(); // tap outside to close the suggestions
    await page.locator(".srkr-ask-link").click();
    await expect(page.locator(".srkr-ask-assistant")).toHaveCount(2);
    expect(requests[1].question).toBe("photocopy shop");
});
});
