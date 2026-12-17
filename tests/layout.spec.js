// Nothing sticks out sideways on any screen size.
const { test, expect } = require("@playwright/test");
const { prepare, watchProblems, openHome } = require("./helpers");

const SIZES = [[320, 640], [390, 844], [768, 1024], [1366, 800], [1920, 1080]];

for (const [width, height] of SIZES) {
    test(`no sideways scrolling at ${width}px`, async ({ browser }) => {
        const context = await browser.newContext({ viewport: { width, height } });
        await prepare(context);
        const page = await context.newPage();
        const problems = watchProblems(page);
        const sideways = () =>
            page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);

        await openHome(page);
        expect(await sideways(), "home").toBeLessThanOrEqual(1);

        for (const url of ["/nic/", "/events/"]) {
            await page.goto(url);
            await page.waitForTimeout(1200);
            expect(await sideways(), url).toBeLessThanOrEqual(1);
        }
        expect(problems).toEqual([]);
        await context.close();
    });
}
