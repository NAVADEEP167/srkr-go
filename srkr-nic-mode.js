/* =========================================================
   SRKR GO — NIC 2026 MODE
   ---------------------------------------------------------
   Open SRKR Go with  ?nic=1  (optionally &to=<location-id>)

   • Uses SRKR Go's own navigation engine (same routing,
     GPS smoothing, geofence, turn-by-turn, voice, arrival).
   • Destinations are limited to the 5 NIC places
     (+ the nearest washroom from Quick Facilities).
   • The F1 car live marker becomes a waving Indian flag.
   • The welcome intro is skipped for camp visitors.
   • Shows what each place is for, and NIC room numbers.

   Links:  ?nic=1&to=s-block      → navigate to a NIC place
           ?nic=1&quick=boys      → nearest boys washroom
           ?nic=1&quick=girls     → nearest girls washroom
========================================================= */

(function () {
    "use strict";

    const params = new URLSearchParams(window.location.search);
    if (params.get("nic") !== "1") return;

    window.SRKR_NIC_MODE = true;
    document.documentElement.classList.add("nic-mode");

    const NIC_PLACES = [
        "i-auditorium",
        "open-air-auditorium",
        "s-block",
        "girls-hostel",
        "tennis-court"
    ];

    /* What each place is used for during NIC 2026 */
    const NIC_INFO = {
        "i-auditorium": {
            icon: "🎤",
            title: "I-Block Auditorium",
            purpose: "Culturals · Inauguration · Meetings"
        },
        "open-air-auditorium": {
            icon: "🎭",
            title: "Open Air Auditorium",
            purpose: "Open-air venue"
        },
        "tennis-court": {
            icon: "🍽️",
            title: "Tennis Court",
            purpose: "Food / dining area for NIC participants"
        },
        "girls-hostel": {
            icon: "🏠",
            title: "Girls Hostel",
            purpose: "Accommodation for NIC girls",
            rooms: [
                "Rooms 601 – 618",
                "Rooms 620 – 623",
                "Room 705"
            ]
        },
        "s-block": {
            icon: "🏫",
            title: "S Block",
            purpose: "Accommodation for NIC boys",
            rooms: [
                "First floor: S-201, S-202, S-203 (boys)",
                "Third floor: S-406, S-407 (boys)",
                "Third floor: S-409 (Male Programme Officer)"
            ]
        }
    };


    /* -----------------------------------------------------
       1. WAVING INDIAN FLAG
    ----------------------------------------------------- */
    function chakraSpokes() {
        let spokes = "";
        for (let i = 0; i < 24; i++) {
            const a = (i * 15 * Math.PI) / 180;
            const x = (45 + 8 * Math.cos(a)).toFixed(2);
            const y = (30 + 8 * Math.sin(a)).toFixed(2);
            spokes += `<line x1='45' y1='30' x2='${x}' y2='${y}'/>`;
        }
        return spokes;
    }

    const FLAG_SVG =
        "data:image/svg+xml;utf8," +
        encodeURIComponent(
            "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 90 60'>" +
            "<rect width='90' height='20' fill='#FF9933'/>" +
            "<rect y='20' width='90' height='20' fill='#FFFFFF'/>" +
            "<rect y='40' width='90' height='20' fill='#138808'/>" +
            "<g stroke='#000080' stroke-width='0.8' fill='none'>" +
            "<circle cx='45' cy='30' r='8.5' stroke-width='1.3'/>" +
            chakraSpokes() +
            "</g>" +
            "<circle cx='45' cy='30' r='1.6' fill='#000080'/>" +
            "</svg>"
        );

    window.SRKR_NIC_FLAG_SVG = FLAG_SVG;

    /* Builds a cloth made of thin slices that wave one after another */
    function flagClothHTML(width, height, slices) {
        const sliceWidth = width / slices;
        let html = "";
        for (let i = 0; i < slices; i++) {
            html +=
                `<span class="nic-flag-slice" style="` +
                `width:${sliceWidth}px;height:${height}px;` +
                `background-size:${width}px ${height}px;` +
                `background-position:-${(i * sliceWidth).toFixed(2)}px 0;` +
                `animation-delay:-${(i * 0.09).toFixed(2)}s;` +
                `"></span>`;
        }
        return html;
    }

    window.createF1MarkerIcon = function () {
        return L.divIcon({
            className: "srkr-nic-flag-wrapper",
            html: `
                <div class="srkr-nic-flag" aria-label="Your live location">
                    <span class="nic-flag-ring"></span>
                    <span class="nic-flag-pole"></span>
                    <span class="nic-flag-cloth">${flagClothHTML(36, 24, 12)}</span>
                </div>`,
            iconSize: [44, 56],
            iconAnchor: [6, 54],
            popupAnchor: [10, -50]
        });
    };


    /* -----------------------------------------------------
       2. STYLES
    ----------------------------------------------------- */
    const style = document.createElement("style");
    style.id = "srkrNicModeStyles";
    style.textContent = `
        .srkr-nic-flag-wrapper { background: none; border: 0; }

        .srkr-nic-flag {
            position: relative;
            width: 44px;
            height: 56px;
            transform-origin: 6px 54px;
        }
        .nic-flag-pole {
            position: absolute;
            left: 4px;
            bottom: 2px;
            width: 3px;
            height: 52px;
            border-radius: 2px;
            background: linear-gradient(90deg, #8a8f98, #f1f3f5, #6b717a);
            box-shadow: 0 1px 3px rgba(0, 0, 0, .45);
        }
        .nic-flag-pole::before {
            content: "";
            position: absolute;
            top: -4px;
            left: -2px;
            width: 7px;
            height: 7px;
            border-radius: 50%;
            background: #d4a017;
        }
        .nic-flag-cloth {
            position: absolute;
            left: 7px;
            top: 3px;
            display: flex;
            filter: drop-shadow(0 2px 2px rgba(0, 0, 0, .35));
        }
        .nic-flag-slice {
            display: block;
            flex-shrink: 0;
            background-image: url("${FLAG_SVG}");
            background-repeat: no-repeat;
            animation: nicFlagWave 1.1s ease-in-out infinite alternate;
        }
        @keyframes nicFlagWave {
            from { transform: translateY(-2px); filter: brightness(1.08); }
            to   { transform: translateY(2px);  filter: brightness(.88); }
        }
        .nic-flag-ring {
            position: absolute;
            left: -4px;
            bottom: -4px;
            width: 20px;
            height: 10px;
            border-radius: 50%;
            background: rgba(45, 212, 191, .55);
            animation: nicFlagRing 1.8s ease-out infinite;
        }
        @keyframes nicFlagRing {
            from { transform: scale(.5); opacity: 1; }
            to   { transform: scale(1.8); opacity: 0; }
        }

        /* NIC banner */
        .nic-mode-banner {
            position: relative;
            z-index: 5;
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 10px;
            padding: 9px 64px 9px 14px;   /* room for the theme lamp */
            background: var(--glass, rgba(24, 34, 40, .58));
            border-bottom: 1px solid var(--edge, rgba(255, 255, 255, .09));
            color: var(--text, #E6EDF0);
            font-size: 13px;
            font-weight: 700;
            -webkit-backdrop-filter: blur(20px);
            backdrop-filter: blur(20px);
        }
        .nic-mode-banner::before {
            content: "";
            position: absolute;
            left: 0; right: 0; top: 0;
            height: 4px;
            background: linear-gradient(90deg, #FF9933 0 33.3%, #fff 33.3% 66.6%, #138808 66.6%);
        }
        .nic-mode-banner a {
            color: var(--accent, #2DD4BF);
            text-decoration: none;
            white-space: nowrap;
        }
        .nic-mode-banner .nic-mini-flag {
            display: inline-flex;
            vertical-align: middle;
            margin-right: 6px;
        }

        /* What this place is for */
        .nic-place-info {
            position: relative;
            z-index: 5;
            margin: 10px 14px 0;
            padding: 12px 14px;
            border-radius: 14px;
            border: 1px solid var(--edge, rgba(255, 255, 255, .09));
            border-left: 4px solid #FF9933;
            background: var(--glass, rgba(24, 34, 40, .58));
            color: var(--text, #E6EDF0);
            font-size: 13px;
            line-height: 1.5;
        }
        .nic-place-info strong { font-size: 15px; }
        .nic-place-info .nic-purpose { color: var(--accent, #2DD4BF); font-weight: 700; }
        .nic-place-info ul { margin: 6px 0 0 18px; padding: 0; }
        .nic-place-info[hidden] { display: none; }

        /* NIC visitors only need the 5 camp places */
        html.nic-mode .search-area { display: none !important; }

        @media (prefers-reduced-motion: reduce) {
            .nic-flag-slice, .nic-flag-ring { animation: none !important; }
        }
    `;
    document.head.appendChild(style);


    /* -----------------------------------------------------
       3. SKIP THE WELCOME INTRO + ADD NIC BANNER
    ----------------------------------------------------- */
    const welcome = document.getElementById("srkrWelcome");
    if (welcome) welcome.remove();

    const banner = document.createElement("div");
    banner.className = "nic-mode-banner";
    banner.innerHTML = `
        <span>
            <span class="nic-mini-flag">${flagClothHTML(24, 16, 8)}</span>
            NIC 2026 · Campus Navigator
        </span>
        <a href="./nic/">← All NIC places</a>`;
    document.body.insertBefore(banner, document.body.firstChild);

    const placeInfo = document.createElement("div");
    placeInfo.className = "nic-place-info";
    placeInfo.hidden = true;
    banner.insertAdjacentElement("afterend", placeInfo);

    let shownInfoId = null;

    function showPlaceInfo(id) {
        if (id === shownInfoId) return;
        shownInfoId = id;

        const info = NIC_INFO[id];
        if (!info) {
            placeInfo.hidden = true;
            return;
        }

        placeInfo.innerHTML =
            `<strong>${info.icon} ${info.title}</strong><br>` +
            `<span class="nic-purpose">${info.purpose}</span>` +
            (info.rooms
                ? "<ul>" + info.rooms.map(function (r) { return "<li>" + r + "</li>"; }).join("") + "</ul>"
                : "");
        placeInfo.hidden = false;
        addInsideButton(id);
    }

    /* -----------------------------------------------------
       3b. INSIDE THE BUILDING — photo guide (nic/indoor.js)
    ----------------------------------------------------- */
    const indoorScript = document.createElement("script");
    indoorScript.src = "nic/indoor.js";
    indoorScript.onload = function () {
        if (shownInfoId) addInsideButton(shownInfoId);
    };
    document.head.appendChild(indoorScript);

    function addInsideButton(id) {
        const indoor = window.NICIndoor;
        if (!indoor || placeInfo.querySelector(".nic-inside-btn")) return;
        const make = function (label) {
            if (shownInfoId !== id || placeInfo.querySelector(".nic-inside-btn")) return;
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "nic-inside-btn";
            btn.textContent = label;
            btn.addEventListener("click", function () { indoor.open(id); });
            placeInfo.appendChild(btn);
        };
        if (indoor.hasGuide(id)) {
            make("🚪 Find your room · photo guide");
        } else {
            indoor.loadGallery(id).then(function (photos) {
                if (photos.length) make("📸 See what it looks like");
            });
        }
    }

    /* On arrival at a building with a room guide, open it */
    let lastNicDestination = null;
    setInterval(function () {
        const nav = window.SRKRNavigation;
        const id = nav && typeof nav.getDestinationId === "function" ? nav.getDestinationId() : null;
        if (id) lastNicDestination = id;
    }, 500);

    if (typeof window.showNavigationArrived === "function") {
        const originalArrived = window.showNavigationArrived;
        window.showNavigationArrived = function () {
            const result = originalArrived.apply(this, arguments);
            const nav = window.SRKRNavigation;
            const id = (nav && nav.getDestinationId && nav.getDestinationId()) || lastNicDestination;
            if (id && window.NICIndoor && window.NICIndoor.hasGuide(id)) {
                setTimeout(function () { window.NICIndoor.open(id); }, 1800);
            }
            return result;
        };
    }

    /* Follow whatever SRKR Go is navigating to */
    setInterval(function () {
        if (window.SRKRNavigation && typeof window.SRKRNavigation.getDestinationId === "function") {
            showPlaceInfo(window.SRKRNavigation.getDestinationId());
        }
    }, 1000);


    /* -----------------------------------------------------
       4. ONLY THE 5 NIC DESTINATIONS IN THE DROPDOWN
    ----------------------------------------------------- */
    const select = document.getElementById("destination");

    /* Washrooms picked by Quick Facilities are allowed too */
    const allowedExtra = new Set();

    function limitDestinations() {
        if (!select) return;
        Array.from(select.querySelectorAll("option")).forEach(function (option) {
            if (
                option.value &&
                !NIC_PLACES.includes(option.value) &&
                !allowedExtra.has(option.value)
            ) {
                option.remove();
            }
        });
        Array.from(select.querySelectorAll("optgroup")).forEach(function (group) {
            if (!group.querySelector("option")) group.remove();
        });
    }

    if (select) {
        limitDestinations();
        new MutationObserver(limitDestinations).observe(select, { childList: true, subtree: true });
    }


    /* Quick Facilities (nearest washroom) keeps working in NIC mode */
    if (typeof window.navigateToQuickFacility === "function") {
        const originalNavigateToQuickFacility = window.navigateToQuickFacility;

        window.navigateToQuickFacility = function (destinationId) {
            if (
                select &&
                destinationId &&
                typeof campusLocations !== "undefined" &&
                campusLocations[destinationId]
            ) {
                allowedExtra.add(destinationId);

                const exists = Array.from(select.options).some(function (o) {
                    return o.value === destinationId;
                });

                if (!exists) {
                    const option = document.createElement("option");
                    option.value = destinationId;
                    option.textContent = "🚻 " + (campusLocations[destinationId].name || destinationId);
                    select.appendChild(option);
                }
            }

            return originalNavigateToQuickFacility.apply(this, arguments);
        };
    }


    /* -----------------------------------------------------
       5. START NAVIGATION FROM  ?to=<id>
       Uses SRKR Go's own API, exactly as the app does.
    ----------------------------------------------------- */
    const target = params.get("to");

    if (target && NIC_PLACES.includes(target)) {
        let tries = 0;

        (function startWhenReady() {
            tries += 1;

            const ready =
                window.SRKRNavigation &&
                typeof window.SRKRNavigation.resume === "function" &&
                select &&
                Array.from(select.options).some(function (o) { return o.value === target; });

            if (!ready) {
                if (tries < 60) setTimeout(startWhenReady, 250);
                return;
            }

            window.SRKRNavigation.resume(target);

            /* Drop ?to= so a page refresh doesn't restart the trip */
            params.delete("to");
            const cleanUrl = window.location.pathname + "?" + params.toString() + window.location.hash;
            history.replaceState(history.state, "", cleanUrl);
        })();
    }


    /* -----------------------------------------------------
       6. NEAREST WASHROOM FROM  ?quick=boys | girls
       Uses SRKR Go's own Quick Facilities search.
    ----------------------------------------------------- */
    const quick = params.get("quick");

    if (
        (quick === "boys" || quick === "girls") &&
        typeof window.startNearestQuickFacilitySearch === "function"
    ) {
        setTimeout(function () {
            window.startNearestQuickFacilitySearch(quick);

            params.delete("quick");
            const cleanUrl = window.location.pathname + "?" + params.toString() + window.location.hash;
            history.replaceState(history.state, "", cleanUrl);
        }, 1200);
    }
})();
