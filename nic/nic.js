/* =========================================================
   NIC 2026 — SRKR CAMPUS NAVIGATOR
   Small standalone navigator built on SRKR Go's road data.
   Routes from anywhere on campus to 5 NIC destinations.
========================================================= */

/* ---------------- 1. DESTINATIONS ----------------
   lat/lng  = the point we walk you to (entrance / access point)
   corners  = optional outline drawn on the map
   Set lat/lng to null to hide a destination until coordinates are ready.
--------------------------------------------------- */
const NIC_DESTINATIONS = [
    {
        id: "s-block",
        name: "S Block",
        hi: "एस ब्लॉक",
        icon: "🏫",
        lat: 16.5458143107958,
        lng: 81.49601823378183,
        corners: [
            [16.54585639590504, 81.49637559210122],
            [16.545874496119914, 81.49619693854588],
            [16.545878673092325, 81.49603280966984],
            [16.545704632498218, 81.49602845226606],
            [16.545472114019407, 81.49603861954155],
            [16.545466544711093, 81.49619984348175],
            [16.54547629100055, 81.49637268716535],
            [16.5456948862203, 81.49638140197293]
        ]
    },
    {
        id: "girls-hostel",
        name: "Girls Hostel",
        hi: "बालिका छात्रावास",
        icon: "🏠",
        lat: null,          // TODO: paste girls hostel latitude
        lng: null           // TODO: paste girls hostel longitude
    },
    {
        id: "tennis-court",
        name: "Tennis Court",
        hi: "टेनिस कोर्ट",
        icon: "🎾",
        lat: null,          // TODO: paste tennis court latitude
        lng: null           // TODO: paste tennis court longitude
    },
    {
        id: "i-auditorium",
        name: "I-Block Auditorium",
        hi: "आई ब्लॉक सभागार",
        icon: "🎤",
        lat: 16.54516539008655,
        lng: 81.49580736766806
    },
    {
        id: "open-air-auditorium",
        name: "Open Air Auditorium",
        hi: "खुला सभागार",
        icon: "🎭",
        lat: 16.543482,
        lng: 81.496512,
        corners: [
            [16.543269252733264, 81.49674722689588],
            [16.543635962375912, 81.49672642381847],
            [16.543652580620932, 81.49631036227845],
            [16.543371178145435, 81.49626413321845]
        ]
    }
];

/* ---------------- 2. CAMPUS DATA (from SRKR Go script.js) ---------------- */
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

const CAMPUS_ROADS = [
    [[16.545837247732706, 81.49595243251528], [16.542845865459974, 81.49577895644991]],
    [[16.545414825323963, 81.49592252284889], [16.54541864815534, 81.49711093359332]],
    [[16.54541864815534, 81.49711093359332], [16.54235844734003, 81.49711492155042]],
    [[16.54275793913939, 81.49714084326129], [16.542970109088806, 81.49580288418491]],
    [[16.54284013112946, 81.49666428257684], [16.54321286180772, 81.4967101440653]],
    [[16.542920411644097, 81.49620566769225], [16.54329123073048, 81.49625352315847]],
    [[16.54321286180772, 81.4967101440653], [16.54329123073048, 81.49625352315847]],
    [[16.5436849863169, 81.49712887939496], [16.5437346835664, 81.49583478782826]],
    [[16.54415902108753, 81.49586669147237], [16.544103589663138, 81.49712289746064]],
    [[16.545212519010548, 81.49590355605272], [16.54534058395476, 81.49526747714756]],
    [[16.54534058395476, 81.49526747714756], [16.54578212065535, 81.49559050154433]]
];

/* ---------------- 3. SETTINGS ---------------- */
const ROAD_SNAP_METERS = 6;            // joins road ends that nearly touch
const NODE_MERGE_METERS = 3;
const ARRIVE_METERS = 18;
const TURN_ANGLE = 35;                 // degrees counted as a turn
const MAX_GPS_ACCURACY = 60;
const GEOFENCE_MARGIN_METERS = 150;    // allow a little outside the boundary
const WALK_SPEED = 1.3;                // metres per second

/* ---------------- 4. GEOMETRY ---------------- */
const REF_LAT = 16.5445;
const REF_LNG = 81.4962;
const M_PER_LAT = 110574;
const M_PER_LNG = 111320 * Math.cos(REF_LAT * Math.PI / 180);

function toXY(p) {
    return { x: (p[1] - REF_LNG) * M_PER_LNG, y: (p[0] - REF_LAT) * M_PER_LAT };
}
function toLatLng(q) {
    return [q.y / M_PER_LAT + REF_LAT, q.x / M_PER_LNG + REF_LNG];
}
function dist(a, b) {
    const p = toXY(a), q = toXY(b);
    return Math.hypot(p.x - q.x, p.y - q.y);
}
function bearing(a, b) {
    const p = toXY(a), q = toXY(b);
    return (Math.atan2(q.x - p.x, q.y - p.y) * 180 / Math.PI + 360) % 360;
}
function projectOnSegment(p, a, b) {
    const P = toXY(p), A = toXY(a), B = toXY(b);
    const dx = B.x - A.x, dy = B.y - A.y;
    const len2 = dx * dx + dy * dy;
    let t = len2 ? ((P.x - A.x) * dx + (P.y - A.y) * dy) / len2 : 0;
    t = Math.max(0, Math.min(1, t));
    const Q = { x: A.x + t * dx, y: A.y + t * dy };
    return { point: toLatLng(Q), t, d: Math.hypot(P.x - Q.x, P.y - Q.y) };
}
function segmentIntersection(a, b, c, d) {
    const A = toXY(a), B = toXY(b), C = toXY(c), D = toXY(d);
    const r = { x: B.x - A.x, y: B.y - A.y };
    const s = { x: D.x - C.x, y: D.y - C.y };
    const den = r.x * s.y - r.y * s.x;
    if (Math.abs(den) < 1e-9) return null;
    const t = ((C.x - A.x) * s.y - (C.y - A.y) * s.x) / den;
    const u = ((C.x - A.x) * r.y - (C.y - A.y) * r.x) / den;
    if (t < 0 || t > 1 || u < 0 || u > 1) return null;
    return { t, u };
}
function insidePolygon(p, poly) {
    let inside = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
        const [yi, xi] = poly[i], [yj, xj] = poly[j];
        if ((yi > p[0]) !== (yj > p[0]) &&
            p[1] < (xj - xi) * (p[0] - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
}
function distanceToCampus(p) {
    if (insidePolygon(p, CAMPUS_BOUNDARY)) return 0;
    let best = Infinity;
    for (let i = 0; i < CAMPUS_BOUNDARY.length; i++) {
        const a = CAMPUS_BOUNDARY[i], b = CAMPUS_BOUNDARY[(i + 1) % CAMPUS_BOUNDARY.length];
        best = Math.min(best, projectOnSegment(p, a, b).d);
    }
    return best;
}

/* ---------------- 5. ROAD GRAPH ---------------- */
function buildGraph(roads) {
    // Collect split points (as fractions) for every road
    const cuts = roads.map(() => [0, 1]);

    for (let i = 0; i < roads.length; i++) {
        for (let j = 0; j < roads.length; j++) {
            if (i === j) continue;
            const [a, b] = roads[i], [c, d] = roads[j];

            if (j > i) {
                const hit = segmentIntersection(a, b, c, d);
                if (hit) { cuts[i].push(hit.t); cuts[j].push(hit.u); }
            }
            // road j's endpoints that nearly touch road i
            [c, d].forEach((end) => {
                const pr = projectOnSegment(end, a, b);
                if (pr.d <= ROAD_SNAP_METERS) cuts[i].push(pr.t);
            });
        }
    }

    const nodes = [];
    const adj = [];
    function nodeFor(p) {
        for (let k = 0; k < nodes.length; k++) {
            if (dist(nodes[k], p) <= NODE_MERGE_METERS) return k;
        }
        nodes.push(p);
        adj.push([]);
        return nodes.length - 1;
    }
    function link(u, v) {
        if (u === v) return;
        const w = dist(nodes[u], nodes[v]);
        adj[u].push({ to: v, w });
        adj[v].push({ to: u, w });
    }

    const edges = [];
    roads.forEach(([a, b], i) => {
        const ts = [...new Set(cuts[i].map((t) => +t.toFixed(5)))].sort((x, y) => x - y);
        let prev = null;
        ts.forEach((t) => {
            const p = [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])];
            const n = nodeFor(p);
            if (prev !== null && prev !== n) {
                link(prev, n);
                edges.push([prev, n]);
            }
            prev = n;
        });
    });

    return { nodes, adj, edges };
}

const GRAPH = buildGraph(CAMPUS_ROADS);

function snapToGraph(p) {
    let best = null;
    GRAPH.edges.forEach(([u, v]) => {
        const pr = projectOnSegment(p, GRAPH.nodes[u], GRAPH.nodes[v]);
        if (!best || pr.d < best.d) best = { ...pr, u, v };
    });
    return best;
}

function dijkstra(sources, targets) {
    // sources / targets: [{node, cost}]
    const n = GRAPH.nodes.length;
    const d = new Array(n).fill(Infinity);
    const prev = new Array(n).fill(-1);
    const done = new Array(n).fill(false);
    sources.forEach((s) => { if (s.cost < d[s.node]) d[s.node] = s.cost; });

    for (;;) {
        let u = -1;
        for (let k = 0; k < n; k++) if (!done[k] && (u < 0 || d[k] < d[u])) u = k;
        if (u < 0 || d[u] === Infinity) break;
        done[u] = true;
        GRAPH.adj[u].forEach(({ to, w }) => {
            if (d[u] + w < d[to]) { d[to] = d[u] + w; prev[to] = u; }
        });
    }

    let best = null;
    targets.forEach((t) => {
        const total = d[t.node] + t.cost;
        if (!best || total < best.total) best = { node: t.node, total };
    });
    if (!best || best.total === Infinity) return null;

    const chain = [];
    for (let k = best.node; k !== -1; k = prev[k]) chain.unshift(k);
    return chain;
}

function computeRoute(start, dest) {
    const s = snapToGraph(start);
    const t = snapToGraph(dest);
    let middle;

    const sameEdge = (s.u === t.u && s.v === t.v) || (s.u === t.v && s.v === t.u);
    if (sameEdge) {
        middle = [s.point, t.point];
    } else {
        const chain = dijkstra(
            [{ node: s.u, cost: dist(s.point, GRAPH.nodes[s.u]) },
             { node: s.v, cost: dist(s.point, GRAPH.nodes[s.v]) }],
            [{ node: t.u, cost: dist(t.point, GRAPH.nodes[t.u]) },
             { node: t.v, cost: dist(t.point, GRAPH.nodes[t.v]) }]
        );
        if (!chain) return null;
        middle = [s.point, ...chain.map((k) => GRAPH.nodes[k]), t.point];
    }

    // Walk straight if the road detour is silly (already very close)
    const direct = dist(start, dest);
    if (direct < 40) return [start, dest];

    const path = [start, ...middle, dest].filter((p, i, arr) =>
        i === 0 || dist(p, arr[i - 1]) > 1);
    return path;
}

function pathLength(path) {
    let total = 0;
    for (let i = 1; i < path.length; i++) total += dist(path[i - 1], path[i]);
    return total;
}

function nextInstruction(path) {
    // Find the first real turn along the path
    let travelled = 0;
    for (let i = 1; i < path.length - 1; i++) {
        travelled += dist(path[i - 1], path[i]);
        const inB = bearing(path[i - 1], path[i]);
        const outB = bearing(path[i], path[i + 1]);
        let turn = ((outB - inB + 540) % 360) - 180;
        if (Math.abs(turn) >= TURN_ANGLE) {
            const side = turn > 0 ? "right" : "left";
            const sharp = Math.abs(turn) > 120 ? "sharp " : "";
            return {
                arrow: turn > 0 ? "↱" : "↰",
                text: `In ${Math.round(travelled)} m, turn ${sharp}${side}`,
                speech: `In ${Math.round(travelled)} metres, turn ${sharp}${side}`
            };
        }
    }
    const total = pathLength(path);
    return {
        arrow: "⬆",
        text: `Go straight ${Math.round(total)} m to destination`,
        speech: `Go straight for ${Math.round(total)} metres`
    };
}

/* ---------------- 6. MAP ---------------- */
const map = L.map("map", { zoomControl: true }).setView([16.5444, 81.4962], 17);
L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 20,
    maxNativeZoom: 19,
    attribution: "© OpenStreetMap"
}).addTo(map);

L.polygon(CAMPUS_BOUNDARY, {
    color: "#1b2a6b", weight: 2, dashArray: "6 6", fillOpacity: 0.03
}).addTo(map);

map.fitBounds(L.polygon(CAMPUS_BOUNDARY).getBounds(), { padding: [10, 10] });

const destMarkers = {};
NIC_DESTINATIONS.forEach((d) => {
    if (d.lat == null) return;
    if (d.corners) {
        L.polygon(d.corners, { color: "#f47b20", weight: 2, fillOpacity: 0.18 }).addTo(map);
    }
    destMarkers[d.id] = L.marker([d.lat, d.lng], {
        icon: L.divIcon({ className: "", html: `<div class="dest-pin">${d.icon}</div>`, iconSize: [28, 28], iconAnchor: [14, 26] })
    }).addTo(map).bindTooltip(d.name);
    destMarkers[d.id].on("click", () => selectDestination(d.id));
});

/* ---------------- 7. STATE + UI ---------------- */
const $ = (id) => document.getElementById(id);
const ui = {
    list: $("destList"), status: $("status"), card: $("navCard"),
    arrow: $("navArrow"), instruction: $("navInstruction"), meta: $("navMeta"),
    voice: $("voiceBtn"), stop: $("stopBtn"), recenter: $("recenterBtn")
};

let activeDest = null;
let userPos = null;
let manualStart = false;
let watchId = null;
let userMarker = null;
let routeLine = null;
let voiceOn = true;
let lastSpoken = "";
let followUser = true;

NIC_DESTINATIONS.forEach((d) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "dest-btn";
    btn.dataset.id = d.id;
    btn.innerHTML = `<span class="icon">${d.icon}</span>
        <span><div class="name">${d.name}</div><div class="hi">${d.lat == null ? "Coming soon" : d.hi}</div></span>`;
    btn.disabled = d.lat == null;
    btn.addEventListener("click", () => selectDestination(d.id));
    ui.list.appendChild(btn);
});

function setStatus(msg) { ui.status.innerHTML = msg; }

function speak(text) {
    if (!voiceOn || !("speechSynthesis" in window) || text === lastSpoken) return;
    lastSpoken = text;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "en-IN";
    window.speechSynthesis.speak(u);
}

function selectDestination(id) {
    const d = NIC_DESTINATIONS.find((x) => x.id === id);
    if (!d || d.lat == null) return;
    activeDest = d;
    lastSpoken = "";
    followUser = true;
    document.querySelectorAll(".dest-btn").forEach((b) =>
        b.classList.toggle("active", b.dataset.id === id));
    ui.card.classList.remove("hidden", "arrived");
    ui.recenter.classList.remove("hidden");
    ui.instruction.textContent = "Getting your location…";
    ui.meta.textContent = `To ${d.name}`;
    document.querySelector(".map-wrap").scrollIntoView({ behavior: "smooth" });
    startGPS();
    update();
}

function stopNavigation() {
    activeDest = null;
    if (routeLine) { map.removeLayer(routeLine); routeLine = null; }
    ui.card.classList.add("hidden");
    ui.recenter.classList.add("hidden");
    document.querySelectorAll(".dest-btn").forEach((b) => b.classList.remove("active"));
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    setStatus("Navigation stopped. Choose another destination.");
}

function drawUser() {
    if (!userPos) return;
    if (!userMarker) {
        userMarker = L.marker(userPos, {
            icon: L.divIcon({ className: "", html: '<div class="user-dot"></div>', iconSize: [18, 18], iconAnchor: [9, 9] }),
            zIndexOffset: 1000
        }).addTo(map);
    } else {
        userMarker.setLatLng(userPos);
    }
}

function update() {
    drawUser();
    if (!activeDest || !userPos) return;

    const dest = [activeDest.lat, activeDest.lng];
    const offCampus = distanceToCampus(userPos);

    if (offCampus > GEOFENCE_MARGIN_METERS) {
        if (routeLine) { map.removeLayer(routeLine); routeLine = null; }
        ui.arrow.textContent = "📍";
        ui.instruction.textContent = "You are outside SRKR campus";
        ui.meta.innerHTML = `<a style="color:#fff" target="_blank" rel="noopener"
            href="https://www.google.com/maps/dir/?api=1&destination=${dest[0]},${dest[1]}&travelmode=walking">Open in Google Maps</a>`;
        return;
    }

    const remaining = dist(userPos, dest);
    if (remaining <= ARRIVE_METERS) {
        if (routeLine) { map.removeLayer(routeLine); routeLine = null; }
        ui.card.classList.add("arrived");
        ui.arrow.textContent = "✓";
        ui.instruction.textContent = `You have arrived at ${activeDest.name}`;
        ui.meta.textContent = "Welcome! स्वागत है!";
        speak(`You have arrived at ${activeDest.name}`);
        return;
    }

    const path = computeRoute(userPos, dest);
    if (!path) {
        ui.instruction.textContent = "No route found";
        return;
    }

    const len = pathLength(path);
    const mins = Math.max(1, Math.round(len / WALK_SPEED / 60));
    const step = nextInstruction(path);

    if (routeLine) routeLine.setLatLngs(path);
    else routeLine = L.polyline(path, { color: "#1a73e8", weight: 7, opacity: 0.9 }).addTo(map);

    ui.card.classList.remove("arrived");
    ui.arrow.textContent = step.arrow;
    ui.instruction.textContent = step.text;
    ui.meta.textContent = `${activeDest.name} · ${Math.round(len)} m · ~${mins} min walk`;
    speak(step.speech);

    if (followUser) map.panTo(userPos, { animate: true });
}

/* ---------------- 8. GPS ---------------- */
function startGPS() {
    if (watchId !== null || manualStart) return;
    if (!("geolocation" in navigator)) {
        setStatus("GPS not available. Tap on the map to set where you are.");
        return;
    }
    watchId = navigator.geolocation.watchPosition(
        (pos) => {
            if (manualStart) return;
            const acc = pos.coords.accuracy;
            if (acc > MAX_GPS_ACCURACY && userPos) {
                setStatus(`Weak GPS signal (±${Math.round(acc)} m). Move to an open area.`);
                return;
            }
            userPos = [pos.coords.latitude, pos.coords.longitude];
            setStatus(`GPS accuracy ±${Math.round(acc)} m`);
            update();
        },
        (err) => {
            setStatus(err.code === 1
                ? "Location permission denied. Tap on the map to set where you are."
                : "Could not get your location. Tap on the map to set where you are.");
        },
        { enableHighAccuracy: true, maximumAge: 2000, timeout: 15000 }
    );
}

map.on("click", (e) => {
    manualStart = true;
    userPos = [e.latlng.lat, e.latlng.lng];
    setStatus('Start point set manually. <a href="#" id="useGps">Use my GPS instead</a>');
    const link = document.getElementById("useGps");
    if (link) link.onclick = (ev) => { ev.preventDefault(); manualStart = false; setStatus("Using GPS…"); startGPS(); };
    update();
});

map.on("dragstart", () => { followUser = false; });
ui.recenter.addEventListener("click", () => {
    followUser = true;
    if (userPos) map.setView(userPos, 19);
});
ui.stop.addEventListener("click", stopNavigation);
ui.voice.addEventListener("click", () => {
    voiceOn = !voiceOn;
    ui.voice.textContent = voiceOn ? "🔊 Voice on" : "🔇 Voice off";
    if (!voiceOn && "speechSynthesis" in window) window.speechSynthesis.cancel();
});

/* ---------------- 9. QR / LINK SUPPORT ----------------
   nic/?to=s-block              → opens straight into navigation
   nic/?to=s-block&from=16.54,81.49 → fixed start (for printed QR boards)
--------------------------------------------------------- */
(function handleQuery() {
    const q = new URLSearchParams(location.search);
    const from = q.get("from");
    if (from) {
        const [la, ln] = from.split(",").map(Number);
        if (!isNaN(la) && !isNaN(ln)) {
            userPos = [la, ln];
            manualStart = true;
            setStatus("Start point set from QR code. Tap the map to change it.");
        }
    }
    if (q.get("to")) selectDestination(q.get("to"));
})();
