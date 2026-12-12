/**
 * =========================================================
 *  NIC 2026 — SHARED DATA (single source of truth)
 * ---------------------------------------------------------
 *  Used by:
 *    • nic/nic.js          the NIC landing page
 *    • nic/indoor.js       room-by-room photo guide
 *    • srkr-nic-mode.js    SRKR Go in NIC mode (?nic=1)
 *
 *  To change a venue, a purpose or a room allotment, edit
 *  ONLY this file.
 * =========================================================
 */

(function (global) {
    "use strict";

    /** @typedef {[number, number]} LatLng */

    /**
     * @typedef {Object} NicPlace
     * @property {string}   id        SRKR Go location id (campusLocations key)
     * @property {string}   name      English name
     * @property {string}   hi        Hindi name
     * @property {string}   icon      Emoji icon
     * @property {string}   purpose   What the place is used for during NIC
     * @property {string}   accent    Card accent colour
     * @property {LatLng}   center    Map pin position
     * @property {LatLng[]} [corners] Building / area outline
     * @property {string[]} [rooms]   Short room summary for cards
     */

    /** @type {NicPlace[]} */
    const PLACES = [
        {
            id: "i-auditorium",
            name: "I-Block Auditorium",
            hi: "आई ब्लॉक सभागार",
            icon: "🎤",
            purpose: "Culturals · Inauguration · Meetings",
            keywords: ["auditorium", "culturals", "cultural", "inauguration", "meeting", "meetings", "stage", "i block", "venue"],
            accent: "#FF9933",
            center: [16.54516539008655, 81.49580736766806]
        },
        {
            id: "tennis-court",
            name: "Tennis Court",
            hi: "टेनिस कोर्ट",
            icon: "🍽️",
            purpose: "Food / dining",
            keywords: ["food", "dining", "lunch", "dinner", "breakfast", "meals", "eat", "tennis"],
            accent: "#F5C542",
            center: [16.5451843, 81.4960903],
            corners: [
                [16.545347176421842, 81.49599171709909],
                [16.545347176421842, 81.49620118024787],
                [16.545018221901596, 81.49617889693415],
                [16.545024630111897, 81.49598948876772]
            ]
        },
        {
            id: "s-block",
            name: "S Block",
            hi: "एस ब्लॉक",
            icon: "🏫",
            purpose: "Boys accommodation",
            keywords: ["boys", "boys hostel", "accommodation", "stay", "room", "s block"],
            accent: "#2DD4BF",
            center: [16.54569677913799, 81.49619375822975],
            corners: [
                [16.54585639590504, 81.49637559210122],
                [16.545874496119914, 81.49619693854588],
                [16.545878673092325, 81.49603280966984],
                [16.545704632498218, 81.49602845226606],
                [16.545472114019407, 81.49603861954155],
                [16.545466544711093, 81.49619984348175],
                [16.54547629100055, 81.49637268716535],
                [16.5456948862203, 81.49638140197293]
            ],
            rooms: ["S-201 · 202 · 203", "S-406 · 407", "S-409 · Programme Officer"]
        },
        {
            id: "girls-hostel",
            name: "Girls Hostel",
            hi: "बालिका छात्रावास",
            icon: "🏠",
            purpose: "Girls accommodation",
            keywords: ["girls", "ladies", "hostel", "accommodation", "stay", "room"],
            accent: "#F472B6",
            center: [16.545479612500355, 81.49531876102293],
            rooms: ["601 – 618", "620 – 623", "705"]
        },
        {
            id: "open-air-auditorium",
            name: "Open Air Auditorium",
            hi: "खुला सभागार",
            icon: "🎭",
            purpose: "Open-air venue",
            keywords: ["open air", "oaa", "outdoor", "venue", "auditorium"],
            accent: "#22A447",
            center: [16.543482, 81.496512],
            corners: [
                [16.543269252733264, 81.49674722689588],
                [16.543635962375912, 81.49672642381847],
                [16.543652580620932, 81.49631036227845],
                [16.543371178145435, 81.49626413321845]
            ]
        }
    ];

    /**
     * Room allotments.
     * `route` is the index of the S Block photo-guide route (nic/indoor.js).
     * @type {{building: string, floor: string, who: string, rooms: string[], route?: number}[]}
     */
    const ROOM_GROUPS = [
        { building: "s-block", floor: "First floor", who: "NIC boys", rooms: ["S-201", "S-202", "S-203"], route: 0 },
        { building: "s-block", floor: "Third floor", who: "NIC boys", rooms: ["S-406", "S-407"], route: 1 },
        { building: "s-block", floor: "Third floor", who: "Male Programme Officer", rooms: ["S-409"], route: 2 },
        { building: "girls-hostel", floor: "", who: "NIC girls", rooms: range(601, 618).concat(range(620, 623), ["705"]) }
    ];

    /** SRKR campus outline (same as SRKR Go). @type {LatLng[]} */
    const CAMPUS_BOUNDARY = [
        [16.542856186085523, 81.4952702798502],
        [16.54221840221042, 81.4973417642981],
        [16.54351009419382, 81.49730972558808],
        [16.543540113290227, 81.49759980545447],
        [16.546726850855418, 81.4971053511366],
        [16.546342928398584, 81.4961774251979],
        [16.54600640315133, 81.49600106982459],
        [16.545943205850207, 81.49567472997367],
        [16.546347668184232, 81.49524290653525],
        [16.545955845307557, 81.49472208131736],
        [16.545466065596546, 81.49529235196556],
        [16.54375498669699, 81.49523136926692]
    ];

    const EVENT = {
        name: "National Integration Camp 2026",
        start: "2026-12-13",     // first day (IST)
        end: "2026-12-19",       // last day (IST)
        states: 13,
        venue: "I-Block, S.R.K.R. Engineering College (A), Bhimavaram",
        motto: "Not Me, But You"
    };

    /** Same Supabase project as SRKR Go (publishable key — safe in the browser). */
    const BACKEND = {
        url: "https://ztyxinsabvxhpmgnumqf.supabase.co",
        key: "sb_publishable_TNl0SmFWyAx1wmkeA7_M7w_ylG47RaN"
    };

    let sharedClient = null;
    /**
     * One Supabase client for every NIC script. Inside SRKR Go it reuses
     * the app's own client; on the NIC page it creates one.
     * @returns {object|null}
     */
    function supabase() {
        try {
            if (typeof supabaseClient !== "undefined" && supabaseClient) return supabaseClient;
        } catch (e) { /* not inside SRKR Go */ }
        if (!sharedClient && global.supabase && typeof global.supabase.createClient === "function") {
            sharedClient = global.supabase.createClient(BACKEND.url, BACKEND.key);
        }
        return sharedClient;
    }

    function range(from, to) {
        const out = [];
        for (let n = from; n <= to; n++) out.push(String(n));
        return out;
    }

    function deepFreeze(obj) {
        Object.values(obj).forEach(function (v) {
            if (v && typeof v === "object") deepFreeze(v);
        });
        return Object.freeze(obj);
    }

    global.NIC_DATA = deepFreeze({
        EVENT: EVENT,
        PLACES: PLACES,
        ROOM_GROUPS: ROOM_GROUPS,
        CAMPUS_BOUNDARY: CAMPUS_BOUNDARY,
        supabase: supabase,

        /** @param {string} id @returns {NicPlace|undefined} */
        place: function (id) {
            return PLACES.find(function (p) { return p.id === id; });
        },

        /** SRKR Go link that starts navigation to a place. */
        navigateUrl: function (id, base) {
            return (base || "../") + "?nic=1&to=" + encodeURIComponent(id);
        }
    });
})(window);
