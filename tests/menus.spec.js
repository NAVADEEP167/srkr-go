// The food menus live in data/menus.js; the app must still show them.
const { test, expect } = require("@playwright/test");
const { prepare, watchProblems, openHome } = require("./helpers");

test("cafeteria and Porsch menus load from data/menus.js", async ({ context, page }) => {
    await prepare(context);
    const problems = watchProblems(page);
    await openHome(page);

    const counts = await page.evaluate(() => ({
        cafeteria: Object.values(cafeteriaMenu).flat().length,
        porsch: Object.values(porschSnacksMenu).flat().length
    }));
    expect(counts.cafeteria).toBeGreaterThan(30);
    expect(counts.porsch).toBeGreaterThan(30);

    // Every dish is a ["name", price] pair with a sensible price.
    const bad = await page.evaluate(() =>
        [...Object.values(cafeteriaMenu), ...Object.values(porschSnacksMenu)]
            .flat()
            .filter(([name, price]) => !name || !(price > 0 && price < 1000))
    );
    expect(bad).toEqual([]);

    // The app can still open a category from each menu.
    await page.evaluate(() => { openCafeteriaCategory(cafeteriaMenuCategories[0].id); });
    await expect(page.getByText("Masala Dosa").first()).toBeAttached();
    await page.evaluate(() => { renderPorschHub(); openPorschCategory(0); });
    const firstPorschDish = await page.evaluate(() => Object.values(porschSnacksMenu)[0][0][0]);
    await expect(page.getByText(firstPorschDish).first()).toBeAttached();
    expect(problems).toEqual([]);
});
