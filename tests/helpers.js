// Shared set-up for the browser tests.
//
// The tests must not depend on outside websites, so:
// - Leaflet and Supabase are served from node_modules instead of the CDNs.
//   They are the real files, so the browser still checks their
//   integrity hashes (SRI) against the ones in our HTML.
// - Map tiles, weather, the college events feed and the database are blocked.
//   The app must cope with that, just as it must on a bad network.
const path = require("path");

const ROOT = path.join(__dirname, "..");
const LEAFLET = path.join(ROOT, "node_modules/leaflet/dist");
const SUPABASE_UMD = path.join(ROOT, "node_modules/@supabase/supabase-js/dist/umd/supabase.js");
const CORS = { "Access-Control-Allow-Origin": "*" };

// Near the main gate, inside the campus.
const CAMPUS = { latitude: 16.54402, longitude: 81.49552, accuracy: 5 };

async function prepare(context, { returningUser = true } = {}) {
    if (returningUser) {
        await context.addInitScript(() => {
            localStorage.setItem("srkrGoManualOpened_v1", "true");
        });
    }

    await context.route("**/unpkg.com/leaflet@*/dist/**", route => {
        const file = route.request().url().endsWith(".css") ? "leaflet.css" : "leaflet.js";
        return route.fulfill({ path: path.join(LEAFLET, file), headers: CORS });
    });
    await context.route("**/cdn.jsdelivr.net/npm/@supabase/**", route =>
        route.fulfill({ path: SUPABASE_UMD, headers: CORS, contentType: "application/javascript" })
    );
    await context.route(
        /supabase\.co|openstreetmap|tile\.|open-meteo|srkrec\.ac\.in|fonts\.(googleapis|gstatic)/,
        route => route.abort()
    );
    // Live updates (websocket) must not reach the real database either.
    await context.routeWebSocket(/supabase\.co/, ws => ws.close());
}

// Collects JavaScript crashes, blocked loads (CSP) and failed integrity checks.
function watchProblems(page) {
    const problems = [];
    page.on("pageerror", error => problems.push("JS error: " + error.message));
    page.on("console", message => {
        const text = message.text();
        if (/Content Security Policy|integrity/i.test(text)) {
            problems.push("Blocked: " + text.slice(0, 300));
        }
    });
    return problems;
}

// Opens the home page and gets past the intro animation.
async function openHome(page) {
    await page.goto("/");
    await page.waitForFunction(() => typeof window.L !== "undefined");
    await page.keyboard.press("Escape");
    await page.locator("#srkrSkipIntro").click({ timeout: 1500 }).catch(() => {});
    await page.waitForFunction(() => !document.getElementById("srkrWelcome"), null, { timeout: 5000 })
        .catch(() => {});
}

module.exports = { ROOT, CAMPUS, prepare, watchProblems, openHome };
