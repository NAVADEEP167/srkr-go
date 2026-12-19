// Telugu switch: the panels (feature panels, feedback, user manual) are translated,
// text people wrote is left alone, and switching back restores English.
const { test, expect } = require("@playwright/test");
const { prepare, watchProblems, openHome } = require("./helpers");

test("panels switch to Telugu and back to English", async ({ context, page }) => {
    await prepare(context);
    const problems = watchProblems(page);
    await openHome(page);

    await page.evaluate(() => window.SRKRi18n.set("te"));

    // A feature panel: title and the destination count pattern.
    await page.evaluate(() => window.openFeaturePanel("explore-campus"));
    const panel = page.locator(".srkr-feature-panel");
    await expect(panel).toContainText("క్యాంపస్ చూడండి");
    await expect(panel).toContainText("గమ్యాలు");
    // Aria-labels with a place name use the pattern: "<place> కు దారి".
    await page.evaluate(() => {
        const b = document.createElement("button");
        b.className = "aria-probe";
        b.setAttribute("aria-label", "Navigate to CSE Block");
        document.querySelector(".srkr-feature-panel").appendChild(b);
    });
    await expect(panel.locator(".aria-probe")).toHaveAttribute("aria-label", "CSE Block కు దారి");

    // Feedback overlay, including a card whose message must stay as written.
    await page.evaluate(() => {
        const feed = document.createElement("div");
        feed.innerHTML = '<p class="srkr-feedback-message" data-no-te>Suggestion</p><span class="probe">💡 Suggestion</span>';
        document.querySelector(".srkr-feedback-overlay").appendChild(feed);
        document.querySelector(".srkr-feedback-trigger").click();
    });
    const feedback = page.locator(".srkr-feedback-overlay");
    await expect(feedback).toContainText("అభిప్రాయం పంపండి");
    await expect(feedback.locator(".probe")).toHaveText("💡 సూచన");
    await expect(feedback.locator(".srkr-feedback-message")).toHaveText("Suggestion");
    await page.evaluate(() => document.querySelector(".srkr-feedback-close").click());

    // User manual, including a step with a bold word in the middle.
    await page.evaluate(() => window.SRKRManual.open());
    const manual = page.locator(".srkr-manual-overlay");
    await expect(manual).toContainText("1. గమ్యం కనుక్కోండి");
    await expect(manual).toContainText("నా లొకేషన్ వాడండి");
    expect(await manual.locator("[placeholder]").first().getAttribute("placeholder")).toContain("గైడ్‌లో వెతకండి");

    // Back to English: every translated text is restored.
    await page.evaluate(() => window.SRKRi18n.set("en"));
    await expect(manual).toContainText("1. Find a destination");
    await expect(manual).toContainText("Use My Location");
    await expect(feedback.locator(".probe")).toHaveText("💡 Suggestion");
    await expect(panel).toContainText("Explore Campus");
    await expect(panel.locator(".aria-probe")).toHaveAttribute("aria-label", "Navigate to CSE Block");
    expect(problems).toEqual([]);
});
