/* =========================================================
   SRKR GO — COLLEGE EVENTS AUTO-SYNC
   ---------------------------------------------------------
   Reads the official public events feed of srkrec.ac.in
   (the same feed the college's own Events page uses), so
   any event the college publishes shows up in SRKR Go
   without a code change.

     SRKR_COLLEGE_EVENTS.load()  → Promise<CollegeEvent[]>

   • Cached in localStorage for 30 min (the feed itself is
     CDN-cached for 30 min), and used as-is when offline.
   • Each venue text is matched to an SRKR Go location, so
     an event card can start navigation.
   • Events already in events-data.js (hand-made pages such
     as NIC 2026) are skipped, so nothing shows twice.
========================================================= */

(function () {
    "use strict";

    const FEED_URL = "https://admin.srkrec.ac.in/api/public/events";
    const CMS_URL = "https://admin.srkrec.ac.in";
    const CACHE_KEY = "srkrCollegeEvents.v1";
    const CACHE_MS = 30 * 60 * 1000;
    const TIMEOUT_MS = 7000;

    const DAY_MS = 86400000;
    const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;

    const DEPARTMENTS = {
        cse: "CSE", ece: "ECE", eee: "EEE", mech: "Mechanical", civil: "Civil",
        it: "IT", aids: "AI & DS", aiml: "AI & ML", csbs: "CSBS", institute: "Institute-wide"
    };

    /* Venue text → SRKR Go location id. First match wins, so the
       most specific words come first. */
    const VENUE_RULES = [
        [/open\s*air/i, "open-air-auditorium"],
        [/i[\s-]*block|i[\s-]*audi/i, "i-auditorium"],
        [/library/i, "library"],
        [/citi/i, "cse-citi-office"],
        [/idea\s*lab|ideal\s*lab/i, "ideal-lab"],
        [/technological\s*cent|csd|csit/i, "technological-centre"],
        [/silver\s*jubilee/i, "silver-jubilee"],
        [/srujana/i, "srujana-vatika"],
        [/cricket|play\s*ground|sports\s*ground/i, "cricket-ground"],
        [/basket\s*ball/i, "basketball-court"],
        [/badminton/i, "badminton"],
        [/tennis/i, "tennis-court"],
        [/admin/i, "admin"],
        [/\bcse\b|computer\s*science|\bc-\d{3}/i, "cse"],
        [/\bece\b|electronics\s*&?\s*comm/i, "ece"],
        [/\beee\b|electrical/i, "eee"],
        [/\bmech|\bm-\d{3}/i, "mech"],
        [/\bcivil\b/i, "civil"],
        [/\bit\b|information\s*tech/i, "it"]
    ];
    const DEPT_LOCATION = { cse: "cse", ece: "ece", eee: "eee", mech: "mech", civil: "civil", it: "it", aids: "it", csbs: "it", aiml: "cse" };

    function locationFor(doc) {
        const venue = doc.venue || "";
        if (/online/i.test(venue)) return null;
        for (const [re, id] of VENUE_RULES) {
            if (re.test(venue)) return id;
        }
        return DEPT_LOCATION[doc.department] || null;
    }

    /* ---------- dates (all in IST) ---------- */
    function istDay(ms) {
        const d = new Date(ms + IST_OFFSET_MS);
        return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()) / DAY_MS;
    }

    const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];

    /** End day from text like "13 – 19 December, 2026" or "21 Dec - 24 Dec, 2026". */
    function endDayFrom(text, startDay) {
        if (!text) return startDay;
        const start = new Date(startDay * DAY_MS);
        const range = text.match(/(\d{1,2})(?:st|nd|rd|th)?\s*([a-z]*)\.?\s*(?:to|–|-|—)\s*(\d{1,2})(?:st|nd|rd|th)?\s*([a-z]+)?\.?,?\s*(\d{4})?/i);
        if (!range) return startDay;
        const monthWord = (range[4] || range[2] || "").slice(0, 3).toLowerCase();
        const month = MONTHS.indexOf(monthWord);
        const year = Number(range[5]) || start.getUTCFullYear();
        const endMonth = month === -1 ? start.getUTCMonth() : month;
        const end = Date.UTC(year, endMonth, Number(range[3])) / DAY_MS;
        /* Keep only sensible ranges (1 day to ~2 months) */
        return end >= startDay && end - startDay <= 62 ? end : startDay;
    }

    function clean(text) {
        return String(text || "").replace(/\s+/g, " ").trim();
    }

    function shortTitle(title) {
        const t = clean(title);
        const cut = t.split(/\s+organi[sz]ed by\s+/i)[0];
        return cut.length > 90 ? cut.slice(0, 87).trimEnd() + "…" : cut;
    }

    // Resolves a file path from the college site ("/uploads/x.pdf" or
    // "uploads/x.pdf") to a full link. Only http(s) links are kept.
    function absolute(url) {
        if (!url) return "";
        try {
            const full = new URL(String(url).trim(), CMS_URL + "/");
            return /^https?:$/.test(full.protocol) ? full.href : "";
        } catch (e) {
            return "";
        }
    }

    function safeLink(url) {
        const u = clean(url);
        return /^https:\/\//i.test(u) ? u : "";
    }

    /* Skip events that already have a hand-made entry in events-data.js */
    function isDuplicate(title) {
        const list = (window.SRKR_EVENTS && window.SRKR_EVENTS.list) || [];
        const t = clean(title).toLowerCase();
        return list.some(function (e) {
            const name = e.name.toLowerCase().replace(/\s*\d{4}$/, "");
            return t.indexOf(name) !== -1 || name.indexOf(t) !== -1;
        });
    }

    function normalise(doc) {
        const startMs = Date.parse(doc.date);
        if (!doc.title || isNaN(startMs)) return null;
        const startDay = istDay(startMs);
        const endDay = endDayFrom(doc.dateText, startDay);
        const today = istDay(Date.now());
        const state = today < startDay ? "upcoming" : today > endDay ? "past" : "live";
        const totalDays = endDay - startDay + 1;

        let label;
        if (state === "live") {
            label = totalDays > 1 ? "Live now · Day " + (today - startDay + 1) + " of " + totalDays : "Today";
        } else if (state === "upcoming") {
            const d = startDay - today;
            label = d === 1 ? "Tomorrow" : "In " + d + " days";
        } else {
            label = "Finished";
        }

        return Object.freeze({
            id: "college-" + doc.id,
            source: "college",
            title: shortTitle(doc.title),
            fullTitle: clean(doc.title),
            department: DEPARTMENTS[doc.department] || clean(doc.department) || "SRKR",
            dateText: clean(doc.dateText) || new Date(startMs).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric", timeZone: "Asia/Kolkata" }),
            venue: clean(doc.venue),
            locationId: locationFor(doc),
            registerUrl: safeLink(doc.registrationLink),
            brochureUrl: doc.attachment && doc.attachment.url ? absolute(doc.attachment.url) : "",
            imageUrl: doc.image && doc.image.url ? absolute(doc.image.url) : "",
            startDay: startDay,
            endDay: endDay,
            status: Object.freeze({ state: state, label: label, daysToGo: Math.max(0, startDay - today) })
        });
    }

    function fromDocs(docs) {
        return docs
            .filter(function (d) { return d && !isDuplicate(d.title); })
            .map(normalise)
            .filter(Boolean)
            .sort(function (a, b) { return a.startDay - b.startDay; });
    }

    /* ---------- cache ---------- */
    function readCache() {
        try {
            const raw = JSON.parse(localStorage.getItem(CACHE_KEY) || "null");
            return raw && Array.isArray(raw.docs) ? raw : null;
        } catch (e) { return null; }
    }

    function writeCache(docs) {
        try { localStorage.setItem(CACHE_KEY, JSON.stringify({ at: Date.now(), docs: docs })); } catch (e) { /* storage full / private */ }
    }

    function fetchFeed() {
        const ctrl = typeof AbortController === "function" ? new AbortController() : null;
        const timer = ctrl ? setTimeout(function () { ctrl.abort(); }, TIMEOUT_MS) : null;
        return fetch(FEED_URL, { headers: { Accept: "application/json" }, signal: ctrl ? ctrl.signal : undefined })
            .then(function (res) { return res.ok ? res.json() : null; })
            .then(function (json) {
                if (!json || !Array.isArray(json.docs)) throw new Error("Unexpected feed");
                writeCache(json.docs);
                return json.docs;
            })
            .finally(function () { if (timer) clearTimeout(timer); });
    }

    let pending = null;

    /** All college events, oldest first. Never rejects: [] when nothing is known. */
    function load() {
        if (pending) return pending;
        const cached = readCache();
        const fresh = cached && Date.now() - cached.at < CACHE_MS;
        pending = (fresh ? Promise.resolve(cached.docs) : fetchFeed())
            .catch(function () { return cached ? cached.docs : []; })
            .then(fromDocs);
        return pending;
    }

    /** Live events plus upcoming ones within `days`. */
    function featured(days) {
        const within = typeof days === "number" ? days : 14;
        return load().then(function (list) {
            return list.filter(function (e) {
                return e.status.state === "live" || (e.status.state === "upcoming" && e.status.daysToGo <= within);
            });
        });
    }

    window.SRKR_COLLEGE_EVENTS = Object.freeze({
        load: load,
        featured: featured,
        source: "https://www.srkrec.ac.in/events/",
        _normalise: normalise
    });
})();
