/* =========================================================
   NIC 2026 — SRKR GO WELCOME PAGE
   ---------------------------------------------------------
   Navigation itself runs inside SRKR Go (NIC mode), so it
   works exactly like the main app:
       ../?nic=1&to=<location-id>
========================================================= */

const NIC_DESTINATIONS = [
    { id: "i-auditorium",        name: "I-Block Auditorium",  hi: "आई ब्लॉक सभागार", tag: "Culturals · Inauguration · Meetings", icon: "🎤", lat: 16.54516539008655, lng: 81.49580736766806 },
    { id: "open-air-auditorium", name: "Open Air Auditorium", hi: "खुला सभागार",       tag: "Open-air venue", icon: "🎭", lat: 16.543482,         lng: 81.496512,
      corners: [
          [16.543269252733264, 81.49674722689588],
          [16.543635962375912, 81.49672642381847],
          [16.543652580620932, 81.49631036227845],
          [16.543371178145435, 81.49626413321845]
      ] },
    { id: "s-block", rooms: ["First floor: S-201, S-202, S-203", "Third floor: S-406, S-407", "Third floor: S-409 · Male Programme Officer"],             name: "S Block",             hi: "एस ब्लॉक",          tag: "Boys accommodation", icon: "🏫", lat: 16.54569677913799, lng: 81.49619375822975,
      corners: [
          [16.54585639590504, 81.49637559210122],
          [16.545874496119914, 81.49619693854588],
          [16.545878673092325, 81.49603280966984],
          [16.545704632498218, 81.49602845226606],
          [16.545472114019407, 81.49603861954155],
          [16.545466544711093, 81.49619984348175],
          [16.54547629100055, 81.49637268716535],
          [16.5456948862203, 81.49638140197293]
      ] },
    { id: "girls-hostel", rooms: ["601 – 618", "620 – 623", "705"],        name: "Girls Hostel",        hi: "बालिका छात्रावास",  tag: "Girls accommodation", icon: "🏠", lat: 16.545479612500355, lng: 81.49531876102293 },
    { id: "tennis-court",        name: "Tennis Court",        hi: "टेनिस कोर्ट",       tag: "Food / dining", icon: "🍽️", lat: 16.5451843,         lng: 81.4960903,
      corners: [
          [16.545347176421842, 81.49599171709909],
          [16.545347176421842, 81.49620118024787],
          [16.545018221901596, 81.49617889693415],
          [16.545024630111897, 81.49598948876772]
      ] }
];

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

function navigateUrl(id) {
    return `../?nic=1&to=${encodeURIComponent(id)}`;
}

/* ---------------- WAVING FLAG (hero) ---------------- */
(function buildHeroFlag() {
    const holder = document.getElementById("heroFlag");
    if (!holder) return;

    let spokes = "";
    for (let i = 0; i < 24; i++) {
        const a = (i * 15 * Math.PI) / 180;
        spokes += `<line x1='45' y1='30' x2='${(45 + 8 * Math.cos(a)).toFixed(2)}' y2='${(30 + 8 * Math.sin(a)).toFixed(2)}'/>`;
    }
    const svg = "data:image/svg+xml;utf8," + encodeURIComponent(
        "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 90 60'>" +
        "<rect width='90' height='20' fill='#FF9933'/>" +
        "<rect y='20' width='90' height='20' fill='#FFFFFF'/>" +
        "<rect y='40' width='90' height='20' fill='#138808'/>" +
        "<g stroke='#000080' stroke-width='0.8' fill='none'><circle cx='45' cy='30' r='8.5' stroke-width='1.3'/>" + spokes + "</g>" +
        "<circle cx='45' cy='30' r='1.6' fill='#000080'/></svg>");

    const width = 81, height = 54, slices = 18, sw = width / slices;
    let cloth = "";
    for (let i = 0; i < slices; i++) {
        cloth += `<span class="flag-slice" style="width:${sw}px;height:${height}px;` +
            `background-image:url(&quot;${svg}&quot;);background-size:${width}px ${height}px;` +
            `background-position:-${(i * sw).toFixed(2)}px 0;animation-delay:-${(i * 0.08).toFixed(2)}s"></span>`;
    }
    holder.innerHTML = `<span class="pole"></span><span class="cloth">${cloth}</span>`;
})();

/* ---------------- DESTINATION CARDS ---------------- */
const list = document.getElementById("destList");
NIC_DESTINATIONS.forEach((d) => {
    const card = document.createElement("div");
    card.className = "dest-card";
    card.innerHTML = `
        <span class="dest-icon">${d.icon}</span>
        <span class="dest-name">${d.name}</span>
        <span class="dest-tag">${d.tag}</span>
        <span class="dest-hi">${d.hi}</span>
        ${d.rooms ? `<span class="dest-rooms">${d.rooms.map((r) => `<span>${r}</span>`).join("")}</span>` : ""}
        <a class="dest-go" href="${navigateUrl(d.id)}">NAVIGATE →</a>`;
    list.appendChild(card);
    addInsideButton(card, d.id);
});

/* ---------------- INSIDE THE BUILDING (photo guide, nic/indoor.js) ---------------- */
function addInsideButton(card, id) {
    if (!window.NICIndoor) return;
    const make = (label) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "nic-inside-btn";
        btn.textContent = label;
        btn.addEventListener("click", () => window.NICIndoor.open(id));
        card.querySelector(".dest-go").before(btn);
    };
    if (window.NICIndoor.hasGuide(id)) {
        make("🚪 Find your room · photo guide");
    } else {
        /* show "See photos" only when GO FAN has approved photos */
        window.NICIndoor.loadGallery(id).then((photos) => {
            if (photos.length) make("📸 See what it looks like");
        });
    }
}

/* ---------------- QUICK FACILITIES (SRKR Go nearest washroom) ---------------- */
document.querySelectorAll("[data-quick]").forEach((el) => {
    el.href = `../?nic=1&quick=${el.dataset.quick}`;
});

/* ---------------- CAMPUS-ONLY OVERVIEW MAP ---------------- */
const campusBounds = L.latLngBounds(CAMPUS_BOUNDARY);
const viewBounds = campusBounds.pad(0.06);

const map = L.map("map", {
    zoomControl: false,
    maxZoom: 20,
    maxBounds: viewBounds,
    maxBoundsViscosity: 1
});
map.fitBounds(campusBounds, { padding: [12, 12] });
map.setMinZoom(map.getZoom());
L.control.zoom({ position: "bottomleft" }).addTo(map);

L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 20,
    maxNativeZoom: 19,
    bounds: viewBounds,
    attribution: "© OpenStreetMap"
}).addTo(map);

// Cover everything outside SRKR (world polygon with a campus-shaped hole)
L.polygon([
    [[-85, -180], [-85, 180], [85, 180], [85, -180]],
    CAMPUS_BOUNDARY
], { className: "nic-mask", interactive: false }).addTo(map);

L.polygon(CAMPUS_BOUNDARY, { className: "nic-boundary", interactive: false }).addTo(map);

NIC_DESTINATIONS.forEach((d) => {
    const go = () => { window.location.href = navigateUrl(d.id); };
    if (d.corners) {
        L.polygon(d.corners, { className: "nic-dest-area" }).addTo(map).on("click", go);
    }
    L.marker([d.lat, d.lng], {
        icon: L.divIcon({
            className: "",
            html: `<div class="dest-pin"><span>${d.icon}</span></div>`,
            iconSize: [40, 40],
            iconAnchor: [20, 40],
            tooltipAnchor: [0, -40]
        })
    })
        .addTo(map)
        .bindTooltip(d.name, { permanent: true, direction: "top", className: "nic-label" })
        .on("click", go);
});

/* ---------------- THEME (shared with SRKR Go) ---------------- */
const themeBtn = document.getElementById("themeBtn");
function applyThemeIcon() {
    themeBtn.textContent = document.documentElement.dataset.theme === "light" ? "🌙" : "☀️";
}
themeBtn.addEventListener("click", () => {
    const next = document.documentElement.dataset.theme === "light" ? "dark" : "light";
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem("srkrGoTheme", next); } catch (e) { /* ignore */ }
    applyThemeIcon();
});
applyThemeIcon();
