/**
 * =========================================================
 *  SRKR GO — EVENTS
 * ---------------------------------------------------------
 *  Every campus event SRKR Go supports: fests, camps,
 *  seminars, admissions day… Add an event here and you get:
 *
 *    • a banner on SRKR Go's home screen while it is
 *      upcoming (14 days before) or live
 *    • an event page:      events/?id=<event-id>
 *    • event navigation:   ?event=<event-id>&to=<venue-id>
 *      (only the event's venues, with what each is for)
 *
 *  Venue ids are SRKR Go location ids (campusLocations keys
 *  in script.js), e.g. "i-auditorium", "library", "canteen".
 *
 *  Events that already have a hand-made page (NIC 2026) set
 *  `page`; SRKR Go then links there instead.
 * =========================================================
 */

(function (global) {
    "use strict";

    /**
     * @typedef {Object} EventVenue
     * @property {string}   id        SRKR Go location id
     * @property {string}   name      Display name
     * @property {string}   icon      Emoji
     * @property {string}   purpose   What happens there during the event
     * @property {string[]} [rooms]   Rooms / halls to show on the card
     */

    /**
     * @typedef {Object} SrkrEvent
     * @property {string}       id
     * @property {string}       name
     * @property {string}       emoji
     * @property {string}       tagline
     * @property {string}       organiser
     * @property {string}       start     First day, YYYY-MM-DD (IST)
     * @property {string}       end       Last day,  YYYY-MM-DD (IST)
     * @property {string}       accent    Theme colour
     * @property {string}       [page]    Custom page (relative to the site root)
     * @property {EventVenue[]} venues
     */

    /** @type {SrkrEvent[]} */
    const EVENTS = [
        {
            id: "nic-2026",
            name: "National Integration Camp 2026",
            emoji: "🇮🇳",
            tagline: "Ministry of Youth Affairs & Sports · NSS — 13 states, one campus",
            organiser: "NSS · S.R.K.R. Engineering College",
            start: "2026-12-13",
            end: "2026-12-19",
            accent: "#FF9933",
            page: "nic/",
            venues: [
                { id: "i-auditorium", name: "I-Block Auditorium", icon: "🎤", purpose: "Culturals · Inauguration · Meetings" },
                { id: "tennis-court", name: "Tennis Court", icon: "🍽️", purpose: "Food / dining" },
                { id: "s-block", name: "S Block", icon: "🏫", purpose: "Boys accommodation", rooms: ["S-201 · 202 · 203", "S-406 · 407", "S-409"] },
                { id: "girls-hostel", name: "Girls Hostel", icon: "🏠", purpose: "Girls accommodation", rooms: ["601 – 618", "620 – 623", "705"] },
                { id: "open-air-auditorium", name: "Open Air Auditorium", icon: "🎭", purpose: "Open-air venue" }
            ]
        }

        /*  ── TEMPLATE: copy, fill in, remove the comment marks ──
        ,{
            id: "tech-fest-2027",
            name: "Tech Fest 2027",
            emoji: "🚀",
            tagline: "Hackathons · Workshops · Project expo",
            organiser: "Department of CSIT",
            start: "2027-02-20",
            end: "2027-02-21",
            accent: "#2DD4BF",
            venues: [
                { id: "i-auditorium", name: "I-Block Auditorium", icon: "🎤", purpose: "Opening ceremony" },
                { id: "library", name: "Library", icon: "📚", purpose: "Project expo" }
            ]
        }
        */
    ];

    const DAY_MS = 86400000;
    const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;
    const UPCOMING_WINDOW_DAYS = 14;

    function todayIST() {
        return new Date(Date.now() + IST_OFFSET_MS).toISOString().slice(0, 10);
    }

    function dayNumber(isoDate) {
        return Math.round(new Date(isoDate + "T00:00:00Z").getTime() / DAY_MS);
    }

    /**
     * Where an event stands today.
     * @returns {{state: "upcoming"|"live"|"past", day: number, totalDays: number, daysToGo: number, label: string}}
     */
    function status(event) {
        const today = dayNumber(todayIST());
        const start = dayNumber(event.start);
        const end = dayNumber(event.end);
        const totalDays = end - start + 1;

        if (today < start) {
            const daysToGo = start - today;
            return { state: "upcoming", day: 0, totalDays, daysToGo, label: daysToGo === 1 ? "Starts tomorrow" : `Starts in ${daysToGo} days` };
        }
        if (today > end) return { state: "past", day: 0, totalDays, daysToGo: 0, label: "Concluded" };
        const day = today - start + 1;
        return { state: "live", day, totalDays, daysToGo: 0, label: totalDays > 1 ? `Live now · Day ${day} of ${totalDays}` : "Live today" };
    }

    function formatDates(event) {
        const opts = { day: "numeric", month: "short", timeZone: "UTC" };
        const s = new Date(event.start + "T00:00:00Z");
        const e = new Date(event.end + "T00:00:00Z");
        const year = e.getUTCFullYear();
        if (event.start === event.end) return `${s.toLocaleDateString("en-IN", opts)} ${year}`;
        return `${s.toLocaleDateString("en-IN", opts)} – ${e.toLocaleDateString("en-IN", opts)} ${year}`;
    }

    global.SRKR_EVENTS = Object.freeze({
        list: EVENTS,
        byId: function (id) { return EVENTS.find(function (e) { return e.id === id; }) || null; },
        status: status,
        formatDates: formatDates,

        /** Events to promote on the home screen: live first, then upcoming within 14 days. */
        featured: function () {
            return EVENTS
                .map(function (e) { return { event: e, status: status(e) }; })
                .filter(function (x) {
                    return x.status.state === "live" ||
                        (x.status.state === "upcoming" && x.status.daysToGo <= UPCOMING_WINDOW_DAYS);
                })
                .sort(function (a, b) {
                    if (a.status.state !== b.status.state) return a.status.state === "live" ? -1 : 1;
                    return a.event.start.localeCompare(b.event.start);
                });
        },

        /** Link to an event's page (custom page or the generic events page). */
        pageUrl: function (event, root) {
            const base = root || "./";
            return event.page ? base + event.page : base + "events/?id=" + encodeURIComponent(event.id);
        },

        /** SRKR Go link that opens event navigation to a venue. */
        navigateUrl: function (event, venueId, root) {
            const base = root || "./";
            if (event.id === "nic-2026") return base + "?nic=1&to=" + encodeURIComponent(venueId);
            return base + "?event=" + encodeURIComponent(event.id) + "&to=" + encodeURIComponent(venueId);
        }
    });
})(window);
