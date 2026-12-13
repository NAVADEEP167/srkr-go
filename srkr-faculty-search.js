/* =========================================================
   SRKR GO — FACULTY IN DESTINATION SEARCH
   ---------------------------------------------------------
   Type a faculty name (or "HOD IT", "physics professor"…)
   in "Search buildings, classes, faculty…" and matching
   faculty appear in the suggestions. Tapping one starts
   live navigation to their block straight away.

   Uses SRKR Go's own data and pipeline from script.js:
     • facultyDirectory   merged faculty records
     • navigateToFaculty  same navigation as Faculty Finder
     • showFacultyOnMap   fallback for unmapped faculty
   Loaded after script.js. Not active in NIC / event mode.
========================================================= */

(function () {
    "use strict";

    if (window.SRKR_NIC_MODE || window.SRKR_EVENT_MODE) return;

    const input = document.getElementById("destinationSearch");
    const box = document.getElementById("searchSuggestions");

    let directory = [];
    try {
        /* top-level const in script.js — visible to later classic scripts */
        directory = typeof facultyDirectory !== "undefined" && Array.isArray(facultyDirectory) ? facultyDirectory : [];
    } catch (e) { /* script.js failed to load */ }

    if (!input || !box || !directory.length) return;

    input.placeholder = "Search buildings, classes, faculty, facilities...";

    const MIN_QUERY = 3;
    const MAX_NAME_MATCHES = 5;
    const MAX_OTHER_MATCHES = 3;
    const TITLES = /\b(dr|sri|smt|mr|mrs|ms|miss|prof|professor)\b\.?/g;


    /* ---------------- MATCHING ---------------- */
    function words(text) {
        return String(text || "")
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, " ")
            .replace(TITLES, " ")
            .split(" ")
            .filter(Boolean);
    }

    /* College roles that are not in the faculty records
       (source: srkrec.ac.in/hostels). Key = name without titles. */
    const ROLES = {
        kkishoreraju: "Chief Warden · Hostels",
        avssuryavarma: "Warden · Boys Hostels",
        vnagavalli: "Warden · Girls Hostels",
        iswethamonica: "Warden · Girls Hostels",
        jsslbharani: "Warden · Girls Hostels"
    };

    /* Precompute once: name tokens and a compact form ("ravikiranvarma") */
    const index = directory.map((faculty) => {
        const names = [faculty.name].concat(faculty.nameVariants || []);
        const tokens = [...new Set(names.flatMap(words))];
        const role = ROLES[words(faculty.name).join("")] || "";
        return {
            faculty,
            tokens,
            role,
            compact: tokens.join(""),
            text: String(faculty.searchText || "").toLowerCase() + " " + role.toLowerCase()
        };
    });
    const roleOf = new Map(index.filter((e) => e.role).map((e) => [e.faculty, e.role]));

    /**
     * @returns {{byName: object[], other: object[]}}
     */
    function search(query) {
        const qWords = words(query);
        const qCompact = qWords.join("");
        const qRaw = query.toLowerCase().trim();
        if (qCompact.length < MIN_QUERY) return { byName: [], other: [] };

        const byName = [];
        const other = [];

        index.forEach((entry) => {
            let score = 0;
            if (entry.compact.startsWith(qCompact)) score = 3;
            else if (qWords.every((w) => entry.tokens.some((t) => t.startsWith(w)))) score = 2;
            else if (qCompact.length >= 4 && entry.compact.includes(qCompact)) score = 2;

            /* "warden" → the wardens on top; "girls hostel" → under the places */
            const roleMatch = !score && entry.role && qWords.every((w) => entry.role.toLowerCase().includes(w));
            if (roleMatch && qRaw.includes("warden")) score = /chief/i.test(entry.role) ? 2.6 : 2.5;
            else if (roleMatch) { other.push({ entry, score: /chief/i.test(entry.role) ? 1.1 : 1 }); return; }

            if (score) byName.push({ entry, score });
            else if (qRaw.length >= 3 && qWords.every((w) => entry.text.includes(w))) other.push({ entry, score: 1 });
        });

        const byScore = (a, b) => b.score - a.score || a.entry.faculty.name.localeCompare(b.entry.faculty.name);
        return {
            byName: byName.sort(byScore).slice(0, MAX_NAME_MATCHES).map((m) => m.entry.faculty),
            other: other.sort(byScore).slice(0, MAX_OTHER_MATCHES).map((m) => m.entry.faculty)
        };
    }


    /* ---------------- RENDER ---------------- */
    function hasDestination(faculty) {
        try {
            const id = typeof normalizeFacultyLocationId === "function"
                ? normalizeFacultyLocationId(faculty.locationId)
                : faculty.locationId;
            return !!(id && typeof campusLocations !== "undefined" && campusLocations[id]);
        } catch (e) {
            return false;
        }
    }

    function known(value) {
        return value && !/not provided/i.test(value) ? value : "";
    }

    function subtitle(faculty) {
        const room = known(faculty.room);
        const parts = [
            roleOf.get(faculty) || "",
            known(faculty.designation),
            known(faculty.department && faculty.department.length < 40 ? faculty.department : faculty.branch),
            faculty.block,
            known(faculty.floor),
            room ? (/^room/i.test(room) ? room : "Room " + room) : ""
        ];
        return parts.filter(Boolean).join(" · ");
    }

    function row(faculty) {
        const el = document.createElement("div");
        el.className = "search-suggestion srkr-faculty-suggestion";
        el.setAttribute("role", "button");
        el.tabIndex = 0;

        const icon = document.createElement("span");
        icon.className = "suggestion-icon";
        icon.textContent = "👨‍🏫";

        const details = document.createElement("div");
        const name = document.createElement("span");
        name.className = "suggestion-name";
        name.textContent = faculty.name;
        const sub = document.createElement("span");
        sub.className = "suggestion-subtitle";
        const mapped = hasDestination(faculty);
        sub.textContent = subtitle(faculty) + (mapped ? " · tap to navigate" : " · location not mapped yet");
        details.append(name, sub);

        const go = document.createElement("span");
        go.className = "srkr-faculty-go";
        go.textContent = mapped ? "🧭" : "ℹ️";
        go.setAttribute("aria-hidden", "true");

        el.append(icon, details, go);

        const open = () => {
            input.value = faculty.name;
            box.style.display = "none";
            input.blur();
            if (mapped && typeof navigateToFaculty === "function") navigateToFaculty(faculty);
            else if (typeof showFacultyOnMap === "function") showFacultyOnMap(faculty);
            const status = document.getElementById("statusMessage");
            if (status && status.scrollIntoView) status.scrollIntoView({ behavior: "smooth", block: "center" });
        };
        el.addEventListener("click", open);
        el.addEventListener("keydown", (event) => {
            if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                open();
            }
        });
        return el;
    }

    function heading(text) {
        const el = document.createElement("div");
        el.className = "no-results srkr-faculty-heading";
        el.textContent = text;
        return el;
    }

    /* Runs after script.js has drawn its own suggestions for the same keystroke */
    function render() {
        box.querySelectorAll(".srkr-faculty-suggestion, .srkr-faculty-heading").forEach((el) => el.remove());

        const query = input.value.trim();
        const { byName, other } = search(query);
        if (!byName.length && !other.length) return;

        /* Replace a "nothing found" message when faculty match */
        const firstText = (box.firstElementChild && box.firstElementChild.textContent) || "";
        if (/No SRKR location found|No exact match/i.test(firstText)) box.replaceChildren();

        if (byName.length) {
            const frag = document.createDocumentFragment();
            frag.append(heading("👨‍🏫 Faculty"), ...byName.map(row));
            if (box.childElementCount) frag.append(heading("📍 Places"));
            box.prepend(frag);
        }
        if (other.length) {
            box.append(heading("👨‍🏫 Related faculty"), ...other.map(row));
        }
        box.style.display = "block";
    }

    input.addEventListener("input", render);

    /* Styles for the extra bits (rows reuse SRKR Go's suggestion styles) */
    const style = document.createElement("style");
    style.id = "srkrFacultySearchStyles";
    style.textContent = `
        .srkr-faculty-suggestion { align-items: center; }
        .srkr-faculty-suggestion > div { flex: 1; min-width: 0; }
        .srkr-faculty-go { margin-left: auto; padding-left: 8px; font-size: 1.05rem; }
        .srkr-faculty-heading { font-weight: 700; }
        .srkr-faculty-suggestion .suggestion-subtitle {
            display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical;
            white-space: normal; overflow: hidden; line-height: 1.35;
        }
    `;
    document.head.appendChild(style);
})();
