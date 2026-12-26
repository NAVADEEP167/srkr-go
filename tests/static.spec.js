// Checks that read the files only. No browser needed.
const { test, expect } = require("@playwright/test");
const crypto = require("crypto");
const fs = require("fs");
const path = require("path");
const { execSync } = require("child_process");
const { ROOT } = require("./helpers");

const PAGES = ["index.html", "nic/index.html", "events/index.html"];
const read = file => fs.readFileSync(path.join(ROOT, file), "utf8");
const sri = file =>
    "sha384-" + crypto.createHash("sha384").update(fs.readFileSync(path.join(ROOT, file))).digest("base64");

test("no secret keys are committed", () => {
    const tracked = execSync("git ls-files", { cwd: ROOT, encoding: "utf8" })
        .split("\n")
        .filter(f => f && !f.startsWith("tests/") && !/\.(png|jpe?g|webp|gif|mp4|ico|woff2?)$/i.test(f));
    const patterns = [
        /sb_secret_[A-Za-z0-9_-]{10,}/,            // Supabase secret key
        /-----BEGIN [A-Z ]*PRIVATE KEY-----/,       // private keys
        /\b(sk|rk)_live_[A-Za-z0-9]{10,}/,          // payment keys
        /AKIA[0-9A-Z]{16}/                          // AWS access keys
    ];
    const hits = [];
    for (const file of tracked) {
        const full = path.join(ROOT, file);
        if (!fs.existsSync(full) || fs.statSync(full).size > 5_000_000) continue;
        const text = fs.readFileSync(full, "utf8");
        for (const p of patterns) if (p.test(text)) hits.push(`${file}: ${p}`);
        // Old-style Supabase keys are JWTs: flag any whose role is service_role.
        for (const jwt of text.match(/eyJ[\w-]{10,}\.eyJ[\w-]{10,}\.[\w-]+/g) || []) {
            try {
                const payload = JSON.parse(Buffer.from(jwt.split(".")[1], "base64url").toString());
                if (payload.role === "service_role") hits.push(`${file}: service-role JWT`);
            } catch (e) { /* not a real JWT */ }
        }
    }
    expect(hits).toEqual([]);
    expect(tracked.filter(f => /(^|\/)\.env(\.|$)/.test(f))).toEqual([]);
});

test("every page has a Content-Security-Policy", () => {
    for (const page of PAGES) {
        expect(read(page), page).toContain('http-equiv="Content-Security-Policy"');
    }
});

test("outside scripts and styles are pinned and integrity-checked", () => {
    for (const page of PAGES) {
        const html = read(page);
        const tags = html.match(/<(script|link)\b[^>]*\b(src|href)="https:\/\/[^"]+"[^>]*>/g) || [];
        for (const tag of tags) {
            if (/<link\b/.test(tag) && !/rel="stylesheet"/.test(tag)) continue;  // preconnect etc.
            if (/fonts\.googleapis\.com/.test(tag)) continue;  // Google Fonts CSS differs per browser
            expect(tag, page).toMatch(/integrity="sha(256|384|512)-/);
            expect(tag, page).toMatch(/crossorigin="anonymous"/);
            expect(tag, page).not.toMatch(/@\d+"|@latest/);  // exact version, not "@2"
        }
    }
});

// Leaflet and supabase-js ship with the app in vendor/ (so a CDN outage or a
// blocked CDN can't break the map, and they are cached for offline use).
// They must be the exact released files, and every page's integrity hash
// must match them.
test("vendored libraries are the real released files", () => {
    const files = {
        "vendor/leaflet/leaflet.js": "node_modules/leaflet/dist/leaflet.js",
        "vendor/leaflet/leaflet.css": "node_modules/leaflet/dist/leaflet.css",
        "vendor/supabase.js": "node_modules/@supabase/supabase-js/dist/umd/supabase.js"
    };
    for (const [vendored, original] of Object.entries(files)) {
        const hash = sri(original);
        expect(sri(vendored), vendored).toBe(hash);
        for (const page of PAGES) {
            const html = read(page);
            const tag = (html.match(new RegExp(`<[^>]*${vendored.replace(/[./]/g, "\\$&")}[^>]*>`)) || [])[0];
            if (tag) expect(tag, `${page} ${vendored}`).toContain(`integrity="${hash}"`);
        }
    }
    const sw = read("service-worker.js");
    for (const vendored of Object.keys(files)) expect(sw, "offline cache").toContain(`"./${vendored}"`);
});

test("index.html and the service worker use the same file version", () => {
    // Every local script and stylesheet on the main page must carry ?v=VERSION,
    // and be in the service worker's PAGE_FILES. Otherwise, after an update, a
    // phone can run an old cached script.js with the new page and crash.
    // Fix: run `npm run bump`, or add the new file to PAGE_FILES.
    const sw = read("service-worker.js");
    const version = sw.match(/const VERSION = "(\d+)";/)[1];
    const pageFiles = [...sw.match(/const PAGE_FILES = \[([\s\S]*?)\];/)[1].matchAll(/"\.\/([^"]+)"/g)]
        .map(m => m[1]);

    const html = read("index.html");
    const tags = html.match(/<(script|link)\b[^>]*>/g) || [];
    const local = tags
        .filter(t => !/<link\b/.test(t) || /rel="stylesheet"/.test(t))
        .map(t => (t.match(/\b(?:src|href)="([^"]+)"/) || [])[1])
        .filter(url => url && !/^https?:/.test(url) && /\.(js|css)(\?|$)/.test(url))
        .filter(url => !url.startsWith("vendor/"));  // released libraries never change

    expect(local.length).toBeGreaterThan(20);
    for (const url of local) {
        expect(url, "needs ?v=" + version).toMatch(new RegExp(`\\?v=${version}$`));
        expect(pageFiles, "missing from PAGE_FILES").toContain(url.replace(/^\.\//, "").replace(/\?v=\d+$/, ""));
    }
});

// Lockouts and rate limits are per phone, not per campus Wi-Fi network,
// so every call that is limited must send the device key.
test("limited database calls send the device key", () => {
    const LIMITED = [
        "increment_site_users", "submit_srkr_feedback", "verify_srkr_host",
        "srkr_host_reply", "srkr_host_delete_feedback",
        "srkr_host_create_alert", "srkr_host_delete_alert"
    ];
    const files = ["script.js", "srkr-features.js", "nic/feedback.js"];
    const missing = [];
    for (const file of files) {
        const text = read(file);
        const re = /\.rpc\(\s*"([a-z_]+)"([\s\S]*?)\)\s*;/g;
        let m;
        while ((m = re.exec(text))) {
            if (LIMITED.includes(m[1]) && !/p_device\s*:/.test(m[2])) missing.push(`${file}: ${m[1]}`);
        }
    }
    expect(missing).toEqual([]);
    expect(read("srkr-error-report.js")).toMatch(/p_device:\s*window\.srkrDeviceId\(\)/);
    expect(read("srkr-features.js")).toMatch(/device_id/);
});
