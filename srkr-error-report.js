/* =========================================================
   SRKR GO — CRASH REPORTS
   ---------------------------------------------------------
   When something breaks in a visitor's browser, send a short
   report to the developer's Supabase table `client_errors`.

   - Only errors from SRKR Go's own files (not browser extensions).
   - No personal data: no location, no search text, no IP stored.
   - At most 5 reports per page visit, and the database
     rate-limits each device as well.
   - Skipped on localhost, so testing on your own computer
     doesn't fill the table.

   Read the reports: Supabase dashboard → Table Editor →
   client_errors (newest first).
   This file is loaded first on every page, so it also catches
   errors that happen while the page is still loading.
========================================================= */

/* ---------------------------------------------------------
   DEVICE KEY: window.srkrDeviceId()
   A random id made once per browser and kept in localStorage.
   The database uses it for wrong-password lockouts and rate
   limits, so they apply to one phone instead of everyone on
   the same campus Wi-Fi (who all share one IP address).
   It is random, says nothing about the person, and the
   database stores only a hash of it.
--------------------------------------------------------- */
(function () {
    "use strict";

    var STORAGE_KEY = "srkrDeviceId";
    var UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    var cached = null;

    function makeId() {
        if (window.crypto && typeof crypto.randomUUID === "function") {
            return crypto.randomUUID();
        }
        var b = new Uint8Array(16);
        crypto.getRandomValues(b);
        b[6] = (b[6] & 0x0f) | 0x40;
        b[8] = (b[8] & 0x3f) | 0x80;
        var h = Array.prototype.map.call(b, function (x) {
            return (x + 256).toString(16).slice(1);
        }).join("");
        return h.slice(0, 8) + "-" + h.slice(8, 12) + "-" + h.slice(12, 16) +
            "-" + h.slice(16, 20) + "-" + h.slice(20);
    }

    window.srkrDeviceId = function () {
        if (cached) return cached;
        try {
            var saved = localStorage.getItem(STORAGE_KEY);
            if (saved && UUID.test(saved)) return (cached = saved);
        } catch (e) { /* private mode: keep it for this visit only */ }
        try {
            cached = makeId();
        } catch (e) {
            return null;
        }
        try { localStorage.setItem(STORAGE_KEY, cached); } catch (e) { /* ignore */ }
        return cached;
    };
})();

(function () {
    "use strict";

    var ENDPOINT = "https://ztyxinsabvxhpmgnumqf.supabase.co/rest/v1/rpc/log_client_error";
    var KEY = "sb_publishable_TNl0SmFWyAx1wmkeA7_M7w_ylG47RaN";  // public key, safe in the browser
    var MAX_PER_VISIT = 5;

    var isLocal = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
    if (isLocal && !window.SRKR_FORCE_ERROR_REPORTS) return;

    // Errors that are not bugs in SRKR Go: bad network, browser quirks.
    var IGNORE = [
        /ResizeObserver loop/i,
        /^Script error\.?$/i,
        /Failed to fetch|Load failed|NetworkError|network error/i,
        /AbortError|The user aborted/i
    ];

    var sent = 0;
    var seen = {};

    // Keep the path only: no domain, no ?query or #hash.
    function cleanUrl(text) {
        return String(text || "")
            .split(location.origin).join("")
            .replace(/[?#][^\s:)]*/g, "");
    }

    function report(message, source, line, col, stack) {
        message = String(message || "").trim();
        if (!message || sent >= MAX_PER_VISIT) return;
        if (IGNORE.some(function (re) { return re.test(message); })) return;

        // Only our own files. Extensions show chrome-extension:// etc.
        if (source && source.indexOf(location.origin) !== 0) return;

        var key = message + "|" + source + "|" + line;
        if (seen[key]) return;
        seen[key] = true;
        sent++;

        var body = JSON.stringify({
            p_page: location.pathname,
            p_message: message.slice(0, 500),
            p_source: cleanUrl(source).slice(0, 300),
            p_line: Number(line) || null,
            p_col: Number(col) || null,
            p_stack: cleanUrl(stack).slice(0, 2000) || null,
            p_browser: navigator.userAgent.slice(0, 200),
            p_app_version: document.lastModified,  // when this version was deployed
            p_device: window.srkrDeviceId()
        });

        try {
            fetch(ENDPOINT, {
                method: "POST",
                keepalive: true,
                headers: { "Content-Type": "application/json", apikey: KEY },
                body: body
            }).catch(function () { /* offline: nothing we can do */ });
        } catch (e) { /* never let the reporter itself crash the page */ }
    }

    window.addEventListener("error", function (event) {
        // Failed images/scripts also fire "error" but have no message.
        if (!event.message) return;
        report(
            event.message,
            event.filename,
            event.lineno,
            event.colno,
            event.error && event.error.stack
        );
    });

    window.addEventListener("unhandledrejection", function (event) {
        var reason = event.reason;
        if (!(reason instanceof Error)) return;  // plain values are usually not bugs
        var match = String(reason.stack || "").match(/(https?:\/\/[^\s)]+?):(\d+):(\d+)/);
        report(
            "Unhandled promise: " + reason.message,
            match ? match[1] : location.href,
            match ? match[2] : null,
            match ? match[3] : null,
            reason.stack
        );
    });
})();
