/**
 * =========================================================
 *  NIC 2026 — LANDING PAGE CONTROLLER
 * ---------------------------------------------------------
 *  Navigation itself runs inside SRKR Go (NIC mode), so it
 *  behaves exactly like the main app:  ../?nic=1&to=<id>
 *
 *  Modules
 *    1. Utilities           ($, escapeHTML, toast, geo maths)
 *    2. Hero flag           animated waving tricolour
 *    3. Camp status         "Starts tomorrow" / "Day 3 of 7"
 *    4. Room finder         search a room, venue or purpose
 *    5. Place cards         venues + walking time + photo guide
 *    6. Location            one GPS fix → distances, map dot
 *    7. Campus map          SRKR-only Leaflet map
 *    8. Theme & share       shared theme key, Web Share API
 *    9. Developer card      tap the name → LinkedIn / Instagram
 *
 *  Depends on: nic-data.js (NIC_DATA), indoor.js (NICIndoor,
 *  optional), Leaflet (optional — page works without it).
 * =========================================================
 */

(function () {
    "use strict";

    const DATA = window.NIC_DATA;
    if (!DATA) {
        console.error("NIC: nic-data.js must load before nic.js");
        return;
    }

    const WALK_SPEED_M_PER_MIN = 75;   // relaxed walking pace
    const FAR_FROM_CAMPUS_M = 3000;    // beyond this, distances are not useful
    const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;


    /* =====================================================
       1. UTILITIES
    ===================================================== */

    /** @param {string} sel @param {ParentNode} [root] */
    const $ = (sel, root = document) => root.querySelector(sel);

    /** Escape text before putting it into innerHTML. */
    function escapeHTML(value) {
        return String(value).replace(/[&<>"']/g, (c) => ({
            "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
        })[c]);
    }

    let toastTimer = null;
    /** Small bottom notification. */
    function toast(message) {
        let el = $(".toast");
        if (!el) {
            el = document.createElement("div");
            el.className = "toast";
            el.setAttribute("role", "status");
            document.body.appendChild(el);
        }
        el.textContent = message;
        el.classList.add("show");
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
    }

    /** Great-circle distance in metres. */
    function distanceMeters([lat1, lng1], [lat2, lng2]) {
        const R = 6371000;
        const toRad = (d) => (d * Math.PI) / 180;
        const dLat = toRad(lat2 - lat1);
        const dLng = toRad(lng2 - lng1);
        const a = Math.sin(dLat / 2) ** 2 +
            Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
        return 2 * R * Math.asin(Math.sqrt(a));
    }

    const walkMinutes = (meters) => Math.max(1, Math.round(meters / WALK_SPEED_M_PER_MIN));

    function formatWalk(meters) {
        const minutes = walkMinutes(meters);
        const dist = meters < 1000 ? `${Math.round(meters / 10) * 10} m` : `${(meters / 1000).toFixed(1)} km`;
        return `${dist} · ${minutes} min`;
    }

    /** Today's date in India as "YYYY-MM-DD". */
    function todayIST() {
        return new Date(Date.now() + IST_OFFSET_MS).toISOString().slice(0, 10);
    }

    const placeName = (id) => (DATA.place(id) || { name: id }).name;
    const navigateUrl = (id) => DATA.navigateUrl(id);


    /* =====================================================
       2. HERO FLAG
    ===================================================== */
    const FLAG_SVG = (() => {
        let spokes = "";
        for (let i = 0; i < 24; i++) {
            const a = (i * 15 * Math.PI) / 180;
            spokes += `<line x1='45' y1='30' x2='${(45 + 8 * Math.cos(a)).toFixed(2)}' y2='${(30 + 8 * Math.sin(a)).toFixed(2)}'/>`;
        }
        return "data:image/svg+xml;utf8," + encodeURIComponent(
            "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 90 60'>" +
            "<rect width='90' height='20' fill='#FF9933'/>" +
            "<rect y='20' width='90' height='20' fill='#FFFFFF'/>" +
            "<rect y='40' width='90' height='20' fill='#138808'/>" +
            "<g stroke='#000080' stroke-width='0.8' fill='none'><circle cx='45' cy='30' r='8.5' stroke-width='1.3'/>" + spokes + "</g>" +
            "<circle cx='45' cy='30' r='1.6' fill='#000080'/></svg>");
    })();

    function renderHeroFlag() {
        const holder = $("#heroFlag");
        if (!holder) return;
        const width = 81, height = 54, slices = 18, sliceW = width / slices;
        let cloth = "";
        for (let i = 0; i < slices; i++) {
            cloth += `<span class="flag-slice" style="width:${sliceW}px;height:${height}px;` +
                `background-image:url(&quot;${FLAG_SVG}&quot;);background-size:${width}px ${height}px;` +
                `background-position:-${(i * sliceW).toFixed(2)}px 0;animation-delay:-${(i * 0.08).toFixed(2)}s"></span>`;
        }
        holder.innerHTML = `<span class="pole"></span><span class="cloth">${cloth}</span>`;
    }


    /* =====================================================
       3. CAMP STATUS
    ===================================================== */
    function renderCampStatus() {
        const el = $("#campStatus");
        if (!el) return;

        const { start, end } = DATA.EVENT;
        const today = todayIST();
        const dayMs = 86400000;
        const startDate = new Date(start + "T00:00:00Z");
        const totalDays = Math.round((new Date(end + "T00:00:00Z") - startDate) / dayMs) + 1;
        const dayIndex = Math.round((new Date(today + "T00:00:00Z") - startDate) / dayMs);

        let label;
        if (dayIndex < -1) label = `⏳ Starts in ${-dayIndex} days`;
        else if (dayIndex === -1) label = "⏳ Starts tomorrow";
        else if (dayIndex < totalDays) label = `<span class="live-dot"></span> Live now · Day ${dayIndex + 1} of ${totalDays}`;
        else label = "✅ Camp concluded — thank you for coming!";

        const days = [];
        for (let i = 0; i < totalDays; i++) {
            const d = new Date(startDate.getTime() + i * dayMs);
            const state = i < dayIndex ? "past" : i === dayIndex ? "today" : "";
            days.push(
                `<li class="${state}"><small>${d.toLocaleDateString("en-IN", { weekday: "short", timeZone: "UTC" })}</small>` +
                `<b>${d.getUTCDate()}</b></li>`
            );
        }

        el.innerHTML = `<p class="camp-label">${label}</p><ol class="camp-days" aria-label="Camp days">${days.join("")}</ol>`;
    }


    /* =====================================================
       4. ROOM FINDER
    ===================================================== */
    const norm = (s) => String(s).toLowerCase().replace(/[\s\-–·.]/g, "");

    /**
     * @param {string} query
     * @returns {{rooms: Array, places: Array}}
     */
    function search(query) {
        const q = norm(query);
        const raw = query.trim().toLowerCase();
        if (!q) return { rooms: [], places: [] };

        const rooms = [];
        DATA.ROOM_GROUPS.forEach((group) => {
            group.rooms.forEach((room) => {
                const r = norm(room);                 // "s406" or "612"
                const bare = r.replace(/^s/, "");      // "406"
                const hit = r === q || bare === q ||
                    (q.length >= 2 && (r.startsWith(q) || bare.startsWith(q)));
                if (hit) rooms.push({ room, group, exact: r === q || bare === q });
            });
        });
        rooms.sort((a, b) => Number(b.exact) - Number(a.exact));

        const places = raw.length < 2 ? [] : DATA.PLACES.filter((p) =>
            p.name.toLowerCase().includes(raw) ||
            p.purpose.toLowerCase().includes(raw) ||
            p.keywords.some((k) => k.includes(raw) || raw.includes(k)));

        return { rooms: rooms.slice(0, 6), places };
    }

    function actionButtons(placeId, route) {
        const indoor = window.NICIndoor;
        const guide = indoor && indoor.hasGuide(placeId)
            ? `<button type="button" class="btn btn-ghost" data-guide="${placeId}" data-route="${route ?? ""}">🚪 Photo guide</button>`
            : "";
        return `<a class="btn btn-primary" href="${navigateUrl(placeId)}">Navigate →</a>${guide}`;
    }

    function renderFinderResults(query) {
        const box = $("#finderResults");
        if (!box) return;
        if (!query.trim()) { box.innerHTML = ""; box.hidden = true; return; }

        const { rooms, places } = search(query);
        const items = [];

        rooms.forEach(({ room, group }) => {
            const place = DATA.place(group.building);
            const where = [place.name, group.floor, group.who].filter(Boolean).map(escapeHTML).join(" · ");
            const label = /^\d/.test(room) ? `Room ${room}` : room;
            items.push(`
                <li class="result">
                    <span class="result-icon">🛏️</span>
                    <div class="result-body"><b>${escapeHTML(label)}</b><small>${where}</small></div>
                    <div class="result-actions">${actionButtons(group.building, group.route)}</div>
                </li>`);
        });

        places.forEach((p) => {
            items.push(`
                <li class="result">
                    <span class="result-icon">${p.icon}</span>
                    <div class="result-body"><b>${escapeHTML(p.name)}</b><small>${escapeHTML(p.purpose)}</small></div>
                    <div class="result-actions">${actionButtons(p.id)}</div>
                </li>`);
        });

        box.hidden = false;
        box.innerHTML = items.length
            ? items.join("")
            : `<li class="result empty">No match for “${escapeHTML(query.trim())}”. Try a room number like <b>612</b> or <b>S-406</b>, or a word like <b>food</b>.</li>`;
    }

    function initRoomFinder() {
        const input = $("#finderInput");
        if (!input) return;

        input.addEventListener("input", () => renderFinderResults(input.value));
        $("#finderForm").addEventListener("submit", (e) => {
            e.preventDefault();
            const first = $("#finderResults .btn-primary");
            if (first) window.location.href = first.href;
        });
        document.querySelectorAll("[data-suggest]").forEach((chip) =>
            chip.addEventListener("click", () => {
                input.value = chip.dataset.suggest;
                renderFinderResults(input.value);
                input.focus();
            }));
    }

    /* One listener for every "Photo guide" button on the page */
    document.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-guide]");
        if (!btn || !window.NICIndoor) return;
        e.preventDefault();
        const route = btn.dataset.route === "" || btn.dataset.route === undefined ? undefined : Number(btn.dataset.route);
        window.NICIndoor.open(btn.dataset.guide, route);
    });


    /* =====================================================
       5. PLACE CARDS
    ===================================================== */
    function renderPlaceCards() {
        const list = $("#destList");
        if (!list) return;

        DATA.PLACES.forEach((p) => {
            const card = document.createElement("article");
            card.className = "dest-card";
            card.dataset.place = p.id;
            card.style.setProperty("--place", p.accent);
            card.innerHTML = `
                <div class="dest-top">
                    <span class="dest-icon">${p.icon}</span>
                    <span class="dest-distance" hidden></span>
                </div>
                <h3 class="dest-name">${escapeHTML(p.name)}</h3>
                <p class="dest-tag">${escapeHTML(p.purpose)}</p>
                <p class="dest-hi" lang="hi">${escapeHTML(p.hi)}</p>
                ${p.rooms ? `<p class="dest-rooms">${p.rooms.map((r) => `<span>${escapeHTML(r)}</span>`).join("")}</p>` : ""}
                <div class="dest-actions">
                    <a class="dest-go" href="${navigateUrl(p.id)}" aria-label="Navigate to ${escapeHTML(p.name)}">Navigate <span aria-hidden="true">→</span></a>
                </div>`;
            list.appendChild(card);
            addPhotoButton(card, p.id);
        });
    }

    /** Room guide for buildings that have one; GO FAN photos for the rest. */
    function addPhotoButton(card, id) {
        const indoor = window.NICIndoor;
        if (!indoor) return;
        const add = (label, attrs) => {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "nic-inside-btn";
            btn.textContent = label;
            Object.entries(attrs).forEach(([k, v]) => btn.setAttribute(k, v));
            $(".dest-actions", card).prepend(btn);
        };
        if (indoor.hasGuide(id)) {
            add("🚪 Find your room", { "data-guide": id, "data-route": "" });
        } else {
            indoor.loadGallery(id).then((photos) => {
                if (photos.length) add("📸 Photos", { "data-guide": id, "data-route": "" });
            });
        }
    }


    /* =====================================================
       6. LOCATION → WALKING TIME
    ===================================================== */
    let userMarker = null;

    function applyLocation(latlng) {
        const campusCenter = [16.5447, 81.4962];
        const fromCampus = distanceMeters(latlng, campusCenter);
        const status = $("#distanceStatus");

        if (fromCampus > FAR_FROM_CAMPUS_M) {
            status.textContent = `You are ${(fromCampus / 1000).toFixed(1)} km from SRKR — walking times appear once you are on campus.`;
            return;
        }

        const ranked = DATA.PLACES
            .map((p) => ({ p, d: distanceMeters(latlng, p.center) }))
            .sort((a, b) => a.d - b.d);

        ranked.forEach(({ p, d }, i) => {
            const card = $(`.dest-card[data-place="${p.id}"]`);
            if (!card) return;
            const badge = $(".dest-distance", card);
            badge.hidden = false;
            badge.textContent = `🚶 ${walkMinutes(d)} min`;
            badge.title = `About ${formatWalk(d)} (straight line)`;
            card.style.order = String(i);
            card.classList.toggle("is-nearest", i === 0);
        });
        status.textContent = "Sorted by distance from you · straight-line estimate";

        if (window.campusMap && window.L) {
            if (!userMarker) {
                userMarker = L.marker(latlng, {
                    icon: L.divIcon({ className: "", html: '<div class="you-dot"></div>', iconSize: [18, 18], iconAnchor: [9, 9] }),
                    interactive: false
                }).addTo(window.campusMap);
            } else {
                userMarker.setLatLng(latlng);
            }
        }
    }

    function requestLocation(silent) {
        const btn = $("#distanceBtn");
        if (!("geolocation" in navigator)) {
            if (!silent) toast("Location is not available on this device.");
            return;
        }
        btn.disabled = true;
        btn.textContent = "📍 Locating…";
        navigator.geolocation.getCurrentPosition(
            (pos) => {
                btn.disabled = false;
                btn.textContent = "📍 Refresh";
                applyLocation([pos.coords.latitude, pos.coords.longitude]);
            },
            () => {
                btn.disabled = false;
                btn.textContent = "📍 Walking time";
                if (!silent) toast("Please allow location access to see walking times.");
            },
            { enableHighAccuracy: true, timeout: 12000, maximumAge: 30000 }
        );
    }

    function initLocation() {
        const btn = $("#distanceBtn");
        if (!btn) return;
        btn.addEventListener("click", () => requestLocation(false));

        /* If permission was already given, show walking times straight away */
        if (navigator.permissions && navigator.permissions.query) {
            navigator.permissions.query({ name: "geolocation" })
                .then((res) => { if (res.state === "granted") requestLocation(true); })
                .catch(() => { /* not supported */ });
        }
    }


    /* =====================================================
       7. CAMPUS MAP (SRKR only)
    ===================================================== */
    function initMap() {
        const el = $("#map");
        if (!el || !window.L) {
            if (el) el.innerHTML = '<p class="map-fallback">Map could not load. The navigation buttons above still work.</p>';
            return;
        }

        const boundary = DATA.CAMPUS_BOUNDARY;
        const campusBounds = L.latLngBounds(boundary);
        const viewBounds = campusBounds.pad(0.06);

        const map = L.map(el, { zoomControl: false, maxZoom: 20, maxBounds: viewBounds, maxBoundsViscosity: 1 });
        map.fitBounds(campusBounds, { padding: [12, 12] });
        map.setMinZoom(map.getZoom());
        L.control.zoom({ position: "bottomleft" }).addTo(map);
        window.campusMap = map;

        L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
            maxZoom: 20, maxNativeZoom: 19, bounds: viewBounds, crossOrigin: true, attribution: "© OpenStreetMap"
        }).addTo(map);

        /* World polygon with a campus-shaped hole hides everything outside SRKR */
        L.polygon([[[-85, -180], [-85, 180], [85, 180], [85, -180]], boundary],
            { className: "nic-mask", interactive: false }).addTo(map);
        L.polygon(boundary, { className: "nic-boundary", interactive: false }).addTo(map);

        DATA.PLACES.forEach((p) => {
            const go = () => { window.location.href = navigateUrl(p.id); };
            if (p.corners) L.polygon(p.corners, { className: "nic-dest-area" }).addTo(map).on("click", go);
            L.marker(p.center, {
                icon: L.divIcon({
                    className: "",
                    html: `<div class="dest-pin" style="--place:${p.accent}"><span>${p.icon}</span></div>`,
                    iconSize: [40, 40], iconAnchor: [20, 40], tooltipAnchor: [0, -40]
                }),
                title: `Navigate to ${p.name}`
            })
                .addTo(map)
                .bindTooltip(p.name, { permanent: true, direction: "top", className: "nic-label" })
                .on("click", go);
        });
    }


    /* =====================================================
       8. THEME & SHARE
    ===================================================== */
    function initTheme() {
        const btn = $("#themeBtn");
        if (!btn) return;
        const html = document.documentElement;
        const paint = () => {
            const light = html.dataset.theme === "light";
            btn.textContent = light ? "🌙" : "☀️";
            const meta = $('meta[name="theme-color"]');
            if (meta) meta.content = light ? "#E9EEF0" : "#0E1417";
        };
        btn.addEventListener("click", () => {
            html.dataset.theme = html.dataset.theme === "light" ? "dark" : "light";
            try { localStorage.setItem("srkrGoTheme", html.dataset.theme); } catch (e) { /* private mode */ }
            paint();
        });
        paint();
    }

    function initShare() {
        const url = window.location.origin + window.location.pathname;
        document.querySelectorAll("[data-share]").forEach((btn) =>
            btn.addEventListener("click", async () => {
                const payload = {
                    title: "NIC 2026 · SRKR Go",
                    text: "Find every NIC 2026 venue and your room at SRKR Engineering College:",
                    url
                };
                try {
                    if (navigator.share) { await navigator.share(payload); return; }
                    await navigator.clipboard.writeText(url);
                    toast("Link copied — paste it in WhatsApp 👍");
                } catch (err) {
                    if (err && err.name !== "AbortError") toast(url);
                }
            }));
    }


    /* =====================================================
       9. CONNECT WITH THE DEVELOPER
    ===================================================== */
    function initDeveloperCard() {
        const dialog = $("#devDialog");
        if (!dialog || typeof dialog.showModal !== "function") return;   // old browsers: links stay in the page

        document.querySelectorAll("[data-open-dev]").forEach((btn) =>
            btn.addEventListener("click", () => dialog.showModal()));
        dialog.querySelectorAll("[data-close-dev]").forEach((btn) =>
            btn.addEventListener("click", () => dialog.close()));
        /* tap outside the card closes it */
        dialog.addEventListener("click", (e) => { if (e.target === dialog) dialog.close(); });
    }


    /* =====================================================
       BOOT
    ===================================================== */
    renderHeroFlag();
    renderCampStatus();
    renderPlaceCards();
    initRoomFinder();
    initMap();
    initLocation();
    initTheme();
    initShare();
    initDeveloperCard();

    document.querySelectorAll("[data-quick]").forEach((el) => {
        el.href = `../?nic=1&quick=${encodeURIComponent(el.dataset.quick)}`;
    });

    /* exposed for debugging in the console */
    window.NICPage = { search, placeName };
})();
