/* =========================================================
   SRKR GO — NIC 2026 MODE
   ---------------------------------------------------------
   Open SRKR Go with  ?nic=1  (optionally &to=<location-id>)

   • Uses SRKR Go's own navigation engine (same routing,
     GPS smoothing, geofence, turn-by-turn, voice, arrival).
   • Destinations are limited to the 5 NIC places
     (+ the nearest washroom from Quick Facilities).
   • The F1 car live marker becomes an NSS volunteer walking
     with a waving Indian flag.
   • The welcome intro is skipped for camp visitors.
   • Shows what each place is for, and NIC room numbers.
   • Opens the S Block room photo guide (nic/indoor.js).

   Files:  nic/nic-data.js  (places & rooms — load first)
           nic/nic-mode.css (styles)
           nic/indoor.js    (photo guide, loaded on demand)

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

    /* Places, purposes and rooms come from nic/nic-data.js */
    const DATA = window.NIC_DATA;
    if (!DATA) {
        console.error("NIC mode: nic/nic-data.js must load before srkr-nic-mode.js");
        return;
    }

    const NIC_PLACES = DATA.PLACES.map(function (p) { return p.id; });

    /** Room lines shown on the place card while navigating. */
    function roomLines(place) {
        const groups = DATA.ROOM_GROUPS.filter(function (g) { return g.building === place.id; });
        if (place.id === "girls-hostel") {
            return (place.rooms || []).map(function (r) { return (/–/.test(r) ? "Rooms " : "Room ") + r; });
        }
        return groups.map(function (g) {
            return (g.floor ? g.floor + ": " : "") + g.rooms.join(", ") + " (" + g.who + ")";
        });
    }

    const NIC_INFO = {};
    DATA.PLACES.forEach(function (p) {
        const rooms = roomLines(p);
        NIC_INFO[p.id] = {
            icon: p.icon,
            title: p.name,
            purpose: p.purpose,
            rooms: rooms.length ? rooms : null
        };
    });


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

    /**
     * NSS volunteer walking with the national flag.
     * Original SVG artwork; arms and legs are animated in nic-mode.css.
     * Coordinates: 40 × 60 box, feet at (16, 58), flag pole at x = 26.
     */
    const VOLUNTEER_SVG = `
        <svg class="nic-walker-svg" viewBox="0 0 40 60" width="40" height="60" aria-hidden="true">
            <!-- back leg + back arm (behind the body) -->
            <g class="nic-leg nic-leg-back">
                <rect x="14" y="35" width="4.6" height="20" rx="2.2" fill="#22305F"/>
                <ellipse cx="17.6" cy="56.4" rx="3.6" ry="1.9" fill="#111827"/>
            </g>
            <g class="nic-arm-back">
                <rect x="12" y="20" width="4" height="13" rx="2" fill="#E9EEF3"/>
                <circle cx="14" cy="33.6" r="2" fill="#B9774E"/>
            </g>

            <!-- body: white NSS shirt with badge -->
            <rect x="11" y="18.5" width="11" height="18.5" rx="4" fill="#FFFFFF" stroke="#CBD5E1" stroke-width=".6"/>
            <rect x="11" y="33.5" width="11" height="3.5" rx="1.2" fill="#22305F"/>
            <circle cx="14.6" cy="23.6" r="2.1" fill="#D62828"/>
            <circle cx="14.6" cy="23.6" r="1.1" fill="none" stroke="#1B2A6B" stroke-width=".7"/>

            <!-- front leg -->
            <g class="nic-leg nic-leg-front">
                <rect x="14.4" y="35" width="4.8" height="20" rx="2.3" fill="#2D3E7A"/>
                <ellipse cx="18.2" cy="56.4" rx="3.7" ry="2" fill="#1F2937"/>
            </g>

            <!-- head -->
            <rect x="15" y="15" width="3.4" height="4" rx="1.2" fill="#A86A43"/>
            <circle cx="16.6" cy="11" r="5.2" fill="#B9774E"/>
            <path d="M11.4 10.6 Q11.8 5 17 5.2 Q21.8 5.4 22 9.8 Q19.6 7.6 16.6 8.4 Q13.6 9 11.4 10.6Z" fill="#1F1A17"/>
            <circle cx="19" cy="11.2" r=".75" fill="#1F1A17"/>
            <path d="M18.2 13.6 Q19.4 14.4 20.4 13.4" stroke="#6B3E26" stroke-width=".6" fill="none" stroke-linecap="round"/>

            <!-- flag pole + front arm holding it -->
            <rect x="25.2" y="1" width="1.8" height="50" rx=".9" fill="url(#nicPole)"/>
            <circle cx="26.1" cy="1.2" r="1.6" fill="#D4A017"/>
            <path d="M19.5 20.5 L25.2 24.5" stroke="#E9EEF3" stroke-width="4" stroke-linecap="round"/>
            <circle cx="26" cy="25" r="2.1" fill="#B9774E"/>
            <defs>
                <linearGradient id="nicPole" x1="0" x2="1">
                    <stop offset="0" stop-color="#8A8F98"/><stop offset=".5" stop-color="#F1F3F5"/><stop offset="1" stop-color="#6B717A"/>
                </linearGradient>
            </defs>
        </svg>`;

    window.createF1MarkerIcon = function () {
        return L.divIcon({
            className: "srkr-nic-flag-wrapper",
            html: `
                <div class="srkr-nic-flag nic-walker" aria-label="You — NSS volunteer with the national flag">
                    <span class="nic-flag-ring"></span>
                    <span class="nic-walker-body">${VOLUNTEER_SVG}</span>
                    <span class="nic-flag-cloth">${flagClothHTML(30, 20, 10)}</span>
                </div>`,
            iconSize: [58, 66],
            iconAnchor: [17, 63],
            popupAnchor: [10, -60]
        });
    };


    /* -----------------------------------------------------
       2. STYLES
    ----------------------------------------------------- */
    /* The flag artwork is shared with nic-mode.css through a CSS variable */
    document.documentElement.style.setProperty("--nic-flag-svg", 'url("' + FLAG_SVG + '")');

    const styleLink = document.createElement("link");
    styleLink.rel = "stylesheet";
    styleLink.href = "nic/nic-mode.css?v=10";
    document.head.appendChild(styleLink);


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
            NIC 2026 <span class="nic-banner-sub">· Camp Navigator</span>
        </span>
        <a href="./nic/">← NIC home</a>`;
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
    indoorScript.src = "nic/indoor.js?v=10";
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
