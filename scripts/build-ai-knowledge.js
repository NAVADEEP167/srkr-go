#!/usr/bin/env node
// Builds the knowledge the "Ask SRKR AI" assistant answers from.
//
// It opens the real app in a headless browser, reads the same data the app
// shows (places, blocks and rooms, faculty, menus, campus info cards, events)
// and writes it as plain text to supabase/functions/srkr-ask/knowledge.ts.
// So whenever the app's data changes, run this again and redeploy srkr-ask:
//
//   node scripts/build-ai-knowledge.js
//
// Needs the dev packages (npm install). Nothing is sent anywhere.
const http = require("http");
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");
const { prepare, openHome } = require("../tests/helpers");

const ROOT = path.join(__dirname, "..");
const OUT = path.join(ROOT, "supabase/functions/srkr-ask/knowledge.ts");

const TYPES = {
    ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json",
    ".webmanifest": "application/manifest+json", ".png": "image/png", ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg", ".webp": "image/webp", ".svg": "image/svg+xml", ".ico": "image/x-icon"
};

function serve() {
    const server = http.createServer((req, res) => {
        let file = decodeURIComponent(new URL(req.url, "http://x").pathname);
        if (file.endsWith("/")) file += "index.html";
        const full = path.join(ROOT, file);
        if (!full.startsWith(ROOT) || !fs.existsSync(full) || fs.statSync(full).isDirectory()) {
            res.writeHead(404); res.end(); return;
        }
        res.writeHead(200, { "Content-Type": TYPES[path.extname(full)] || "application/octet-stream" });
        fs.createReadStream(full).pipe(res);
    });
    return new Promise(resolve => server.listen(0, "127.0.0.1", () => resolve(server)));
}

// Runs inside the page: turns the app's data into text sections.
function collect() {
    const lines = [];
    const out = (s = "") => lines.push(s);
    const clean = s => String(s == null ? "" : s).replace(/\s+/g, " ").trim();
    const list = v => (Array.isArray(v) ? v : [v]).map(clean).filter(Boolean);

    function distance(a, b) {
        const R = 6371000, r = x => x * Math.PI / 180;
        const dLat = r(b[0] - a[0]), dLng = r(b[1] - a[1]);
        const h = Math.sin(dLat / 2) ** 2 + Math.cos(r(a[0])) * Math.cos(r(b[0])) * Math.sin(dLng / 2) ** 2;
        return 2 * R * Math.asin(Math.sqrt(h));
    }
    function pos(l) {
        if (l.center) return l.center;
        if (Number.isFinite(l.latitude)) return [l.latitude, l.longitude];
        if (l.corners && l.corners.length) {
            const n = l.corners.length;
            return [l.corners.reduce((s, c) => s + c[0], 0) / n, l.corners.reduce((s, c) => s + c[1], 0) / n];
        }
        return null;
    }

    /* ---------- places ---------- */
    const ids = Object.keys(campusLocations);
    out("## Places on the campus map");
    out("Each place: name [app id] (category). Also called: aliases. Nearby: closest places with straight-line distance.");
    out("Walking distance is a little more than straight-line distance; about 80 m per minute of walking.");
    ids.forEach(id => {
        const l = campusLocations[id];
        const here = pos(l);
        const near = here ? ids.filter(o => o !== id && pos(campusLocations[o]))
            .map(o => [o, Math.round(distance(here, pos(campusLocations[o])))])
            .sort((a, b) => a[1] - b[1]).slice(0, 4)
            .map(([o, d]) => `${campusLocations[o].name} ~${d} m`).join(", ") : "";
        const aliases = list(l.aliases || []).filter(a => a.toLowerCase() !== l.name.toLowerCase());
        out(`- ${clean(l.name)} [${id}] (${clean(l.category)})` +
            (aliases.length ? `. Also called: ${aliases.join(", ")}` : "") +
            (l.temporaryParking ? ". Temporary parking" : "") +
            (l.showConstructionLabel ? ". Under construction" : "") +
            (near ? `. Nearby: ${near}` : ""));
    });
    out();

    /* ---------- place details ---------- */
    out("## Place details");
    Object.entries(campusDetails).forEach(([id, d]) => {
        if (!d.sections) return;
        out(`### ${clean(d.title)} [${id}]`);
        Object.entries(d.sections).forEach(([title, items]) => out(`- ${clean(title)}: ${list(items).join("; ")}`));
    });
    out();

    /* ---------- blocks: floors and rooms ---------- */
    const BLOCKS = {
        "s-block": sBlockData, "civil": civilBlockData, "ece": eceBlockData, "eee": eeeBlockData,
        "silver-jubilee": silverJubileeBlockData, "n-block": nBlockData, "mech": mechBlockData,
        "it": itBlockData, "technological-centre": technologicalCentreData, "cse": cseBlockData,
        "admin": administrativeBlockData
    };
    out("## Blocks: floors, rooms and facilities");
    out("Room numbers usually start with the floor: 1xx ground floor, 2xx first floor, 3xx second floor and so on.");
    const roomLine = r => typeof r === "string" ? clean(r) : `${clean(r.room)}: ${clean(r.detail || r.name || r.label || "")}`;
    Object.entries(BLOCKS).forEach(([id, data]) => {
        const name = (campusLocations[id] && campusLocations[id].name) || (campusDetails[id] && campusDetails[id].title) || id;
        out(`### ${clean(name)} [${id}]`);
        if (data.commonFacilities) out(`- Common facilities: ${list(data.commonFacilities).join("; ")}`);
        if (data.entrances) out(`- Entrances: ${list(data.entrances).join("; ")}`);
        const floors = data.floors || {
            "Ground Floor": data.groundFloor, "First Floor": data.firstFloor, "Second Floor": data.secondFloor
        };
        Object.entries(floors).forEach(([floor, rooms]) => {
            if (!rooms || !rooms.length) return;
            out(`- ${clean(floor)}: ${rooms.map(roomLine).join(" | ")}`);
        });
        if (id === "ece" && typeof eceBlockDataFloorDetails !== "undefined") {
            Object.entries(eceBlockDataFloorDetails.floors || {}).forEach(([floor, rooms]) => {
                if (rooms && rooms.length) out(`- ${clean(floor)} (more detail): ${rooms.map(roomLine).join(" | ")}`);
            });
        }
    });
    out();

    /* ---------- faculty ---------- */
    out("## Faculty directory");
    out("Format: name | designation | department | where to find them (block, floor, room) | roles. The app shows the faculty member's block, not their live location.");
    facultyDirectory.forEach(f => {
        const extra = [];
        if (f.roles && f.roles.length) extra.push("Roles: " + list(f.roles).join(", "));
        if (f.hodFor && f.hodFor.length) extra.push("HOD for: " + list(f.hodFor).join(", "));
        if (f.coordinatorFor && f.coordinatorFor.length) extra.push("Coordinator for: " + list(f.coordinatorFor).join(", "));
        if (f.subjects && f.subjects.length) extra.push("Subjects: " + list(f.subjects).join(", "));
        const where = [f.block, f.floor, f.room].map(clean).filter(x => x && !/not provided/i.test(x)).join(", ") || "location not listed";
        out(`- ${clean(f.name)} | ${clean((f.designations && f.designations.length ? f.designations : [f.designation]).join(", "))} | ` +
            `${clean((f.departments && f.departments.length ? f.departments : [f.department]).join(", "))} | ${where}` +
            (extra.length ? ` | ${extra.join(" | ")}` : ""));
    });
    out();

    /* ---------- food ---------- */
    const menu = (title, m) => {
        out(`### ${title}`);
        Object.entries(m).forEach(([cat, items]) => out(`- ${clean(cat)}: ${items.map(([n, p]) => `${clean(n)} ₹${p}`).join(", ")}`));
    };
    out("## Food menus and prices");
    menu("Cafeteria (main canteen)", cafeteriaMenu);
    menu("Porsch Snacks Counter: snacks", porschSnacksMenu);
    if (typeof porschDrinksMenu !== "undefined") menu("Porsch Snacks Counter: drinks", porschDrinksMenu);
    if (typeof porschIceCreamMenu !== "undefined") menu("Porsch Snacks Counter: ice cream", porschIceCreamMenu);
    if (typeof porschExtrasMenu !== "undefined") menu("Porsch Snacks Counter: extras", porschExtrasMenu);
    out();

    /* ---------- events ---------- */
    out("## Events in the app");
    SRKR_EVENTS.list.forEach(e => {
        out(`- ${clean(e.name)} (${SRKR_EVENTS.formatDates(e)}): ${clean(e.tagline)}. Organiser: ${clean(e.organiser)}.` +
            (e.venues ? ` Venues: ${e.venues.map(v => `${clean(v.name)} (${clean(v.purpose)})`).join("; ")}` : ""));
    });
    if (typeof NIC_DATA !== "undefined") {
        const ev = NIC_DATA.EVENT;
        out(`- ${clean(ev.name)}: ${ev.start} to ${ev.end}, ${ev.states} states, venue ${clean(ev.venue)}, motto "${clean(ev.motto)}".` +
            ` Camp places: ${NIC_DATA.PLACES.map(p => `${clean(p.name)} (${clean(p.purpose)})`).join("; ")}`);
    }
    return lines.join("\n");
}

// Campus info cards (help numbers, hostels, library, clubs, transport...):
// opened one by one and read as the student sees them, links included.
async function campusInfo(page) {
    const ids = await page.evaluate(() => window.SRKRCampusInfo.cards);
    const parts = ["## Campus information (from the app's Campus info cards)"];
    for (const id of ids) {
        const text = await page.evaluate(id => {
            window.SRKRCampusInfo.open(id);
            const sheet = document.querySelector(".ci-sheet");
            if (!sheet) return "";
            const clone = sheet.cloneNode(true);
            clone.querySelectorAll("button[aria-label], .ci-close, script, style").forEach(n => n.remove());
            clone.querySelectorAll("a[href]").forEach(a => {
                const href = a.getAttribute("href").replace(/^(tel:|mailto:)/, "");
                if (/^(https?:|tel:|mailto:)/.test(a.getAttribute("href")) && !a.textContent.includes(href)) a.append(` (${href})`);
            });
            /* Keep words apart, and put each block (heading, row, card) on its own line */
            clone.querySelectorAll("*").forEach(n => n.append(" "));
            clone.querySelectorAll("h1,h2,h3,h4,li,p,a,div").forEach(n => n.prepend("\n"));
            return clone.textContent.replace(/[ \t]+/g, " ").replace(/ *\n[\s]*/g, "\n").trim();
        }, id);
        parts.push(`### ${id}\n${text}`);
        await page.keyboard.press("Escape");
    }
    return parts.join("\n");
}

(async () => {
    const server = await serve();
    const browser = await chromium.launch();
    const context = await browser.newContext({ baseURL: `http://127.0.0.1:${server.address().port}` });
    await prepare(context);
    const page = await context.newPage();
    await openHome(page);

    const body = [
        `# SRKR Go campus data (built ${new Date().toISOString().slice(0, 10)} from the app)`,
        await page.evaluate(collect),
        await campusInfo(page)
    ].join("\n\n");

    await browser.close();
    server.close();

    fs.mkdirSync(path.dirname(OUT), { recursive: true });
    fs.writeFileSync(OUT,
        "// Generated by scripts/build-ai-knowledge.js from the app's own data. Do not edit by hand:\n" +
        "// change the app's data, then run `node scripts/build-ai-knowledge.js` and redeploy srkr-ask.\n" +
        `export const KNOWLEDGE = ${JSON.stringify(body)};\n`);
    console.log(`Wrote ${path.relative(ROOT, OUT)}: ${body.length.toLocaleString()} characters, ${body.split("\n").length} lines`);
})().catch(err => { console.error(err); process.exit(1); });
