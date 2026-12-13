/* =========================================================
   SRKR GO — CAMPUS INFO  (Tools tab)
   ---------------------------------------------------------
   Student information from the official college website
   (srkrec.ac.in), one tap away inside SRKR Go:

     🆘 Help & emergency   🏠 Hostels        📅 Academic calendar
     📚 Library            🎯 Student clubs  🚌 Transport
     💚 Well-being & sports                  📶 Wi-Fi & CITI

   Every card opens a sheet with phone / mail links, official
   links and "Navigate" buttons that start SRKR Go's route.
   Deep link: ?info=<card id>   (e.g. ?info=help)
   Styles: srkr-campus-info.css
========================================================= */

(function () {
    "use strict";

    if (window.SRKR_NIC_MODE || window.SRKR_EVENT_MODE) return;

    const SITE = "https://www.srkrec.ac.in";
    const CHECKED = "Dec 2026";

    /* ---------- tiny HTML helpers ---------- */
    function esc(value) {
        return String(value == null ? "" : value).replace(/[&<>"']/g, function (c) {
            return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
        });
    }
    const call = (label, number, note) =>
        `<a class="ci-action ci-call" href="tel:${esc(number.replace(/[^\d+]/g, ""))}"><span>📞</span><span><b>${esc(label)}</b><small>${esc(number)}${note ? " · " + esc(note) : ""}</small></span></a>`;
    const mail = (label, address) =>
        `<a class="ci-action" href="mailto:${esc(address)}"><span>✉️</span><span><b>${esc(label)}</b><small>${esc(address)}</small></span></a>`;
    const link = (label, url, note) =>
        `<a class="ci-action" href="${esc(url)}" target="_blank" rel="noopener"><span>🔗</span><span><b>${esc(label)}</b><small>${esc(note || url.replace(/^https?:\/\//, ""))}</small></span></a>`;
    const go = (label, id) =>
        `<button type="button" class="ci-action ci-go" data-go="${esc(id)}"><span>🧭</span><span><b>${esc(label)}</b><small>Start navigation</small></span></button>`;
    const list = (items) => `<ul class="ci-list">${items.map((i) => `<li>${i}</li>`).join("")}</ul>`;
    const h = (text) => `<h4 class="ci-h">${esc(text)}</h4>`;
    const p = (text) => `<p class="ci-p">${text}</p>`;
    const chips = (items) => `<div class="ci-chips">${items.map((i) => `<span>${esc(i)}</span>`).join("")}</div>`;
    const source = (path) =>
        `<p class="ci-source">Source: <a href="${SITE}${path}" target="_blank" rel="noopener">srkrec.ac.in${esc(path)}</a> · checked ${CHECKED}</p>`;

    /* ---------- the cards ---------- */
    const CARDS = [
        {
            id: "help",
            icon: "🆘",
            title: "Help & emergency",
            sub: "Anti-ragging, women helpline",
            urgent: true,
            body: () =>
                p("Save these numbers. Calls go straight from your phone.") +
                `<div class="ci-actions">` +
                call("Anti-Ragging Helpline", "9490501171", "24×7") +
                call("Women Helpline", "7207578052") +
                call("College office", "+91 9848823332") +
                mail("Grievances", "grievance@srkrec.ac.in") +
                link("Online grievance form", "https://srkrec.in/grievance") +
                call("National emergency", "112") +
                `</div>` +
                h("On campus") +
                list([
                    "Zero-tolerance anti-ragging policy, with the Anti-Ragging Committee and EAGLE Club.",
                    "Women Cell handles complaints confidentially.",
                    "An on-campus medical room. Hostel wardens also give medical support."
                ]) +
                `<div class="ci-actions">${go("Administrative Block", "admin")}</div>` +
                source("/well-being/")
        },
        {
            id: "hostels",
            icon: "🏠",
            title: "Hostels",
            sub: "Wardens & hostel phones",
            body: () =>
                `<div class="ci-actions">` +
                call("Hostel Office", "8074874235") +
                call("Boys Hostel", "9492123311") +
                call("Girls Hostel", "7995383711") +
                mail("Hostels email", "hostels@srkrec.ac.in") +
                `</div>` +
                h("Hostel administration") +
                `<table class="ci-table"><tbody>` +
                [
                    ["Dr. K. Kishore Raju", "Chief Warden", "Assoc. Prof. (IT)"],
                    ["Dr. A. V. S. Surya Varma", "Warden – Boys", "Asst. Prof. (ECE)"],
                    ["Dr. V. Nagavalli", "Warden – Girls", "Assoc. Prof. (ECE)"],
                    ["Dr. I. Swetha Monica", "Warden – Girls", "Asst. Prof. (EEE)"],
                    ["Ms. J. S. S. L. Bharani", "Warden – Girls", "Asst. Prof. (EEE)"],
                    ["Ms. P. D. S. S. Lakshmi Kumari", "Warden – Girls", "Asst. Prof. (IT)"]
                ].map((r) => `<tr><th>${esc(r[0])}</th><td>${esc(r[1])}<small>${esc(r[2])}</small></td></tr>`).join("") +
                `</tbody></table>` +
                p("Tip: type <b>warden</b> in the SRKR Go search to walk to a warden's room.") +
                `<div class="ci-actions">${go("Girls Hostel", "girls-hostel")}${go("Gym", "gym")}</div>` +
                source("/hostels/")
        },
        {
            id: "calendar",
            icon: "📅",
            title: "Academic calendar",
            sub: "2026-27 for every year",
            body: () =>
                h("2026-27") +
                `<div class="ci-actions">` +
                link("B.Tech · I Year", SITE + "/files/ac/I_YEAR_B.TECH_ACADEMIC_CALENDAR_2026-27.pdf", "PDF") +
                link("B.Tech · II, III & IV Year", SITE + "/files/ac/II_III_IV_B_TECH_AC%202026-27.pdf", "PDF") +
                link("M.Tech · I & II Year", SITE + "/files/ac/I_YEAR_M.TECH_ACADEMIC_CALENDAR_2026-27.pdf", "PDF") +
                link("BBA · I Year", SITE + "/files/ac/I_YEAR_BBA_ACADEMIC_2026-27.pdf", "PDF") +
                link("BBA · II Year", SITE + "/files/ac/II_YEAR_BBA_ACADEMIC_2026-27.pdf", "PDF") +
                link("BBA · III Year", SITE + "/files/ac/III_YEAR_BBA_ACADEMIC_2026-27.pdf", "PDF") +
                `</div>` +
                `<div class="ci-actions">${link("Older calendars", SITE + "/calender/")}</div>` +
                source("/calender/")
        },
        {
            id: "library",
            icon: "📚",
            title: "Library",
            sub: "OPAC, e-journals, NPTEL",
            body: () =>
                `<div class="ci-stats"><span><b>1.19 L</b>volumes</span><span><b>24,000+</b>titles</span><span><b>6,458</b>e-journals</span><span><b>252</b>PCs</span></div>` +
                p("A 4,160 m² fully automated RFID library. It has a Digital Learning Centre, a reading room, a book bank and a reference section.") +
                `<div class="ci-actions">` +
                go("Walk to the Library", "library") +
                link("OPAC · find a book", "https://library.srkrec.in/#/opac", "Check real-time availability") +
                link("Knimbus · e-library from home", "https://srkrec.knimbus.com/portal/v2/default/home") +
                link("ScienceDirect (Elsevier)", "https://www.sciencedirect.com/") +
                link("Springer", "https://link.springer.com") +
                link("NPTEL courses", "https://nptel.ac.in") +
                `</div>` +
                p("E-journals (IEEE, ASCE, Springer, Elsevier) open free on the campus LAN.") +
                source("/library/")
        },
        {
            id: "clubs",
            icon: "🎯",
            title: "Student clubs",
            sub: "Tech, arts, sports, NSS",
            body: () =>
                h("Technical clubs") +
                chips(["AI", "Coding", "Web Development", "Prompt Engineering", "Deep Technology", "Networking & Cybersecurity", "Quantum Technologies", "Embedded & IoT", "VLSI", "Drone", "E-Mobility", "Automotive", "Sustainability", "Content & Media"]) +
                h("Professional societies") +
                chips(["IEEE", "ISTE", "IETE", "IGBC", "IIPE"]) +
                h("Arts & culture") +
                chips(["Fine Arts", "Dance", "LOLO (music)", "Theatre", "Cine Club", "Language Nest"]) +
                h("Outreach") +
                chips(["NSS", "Women Empowerment Cell", "Unnat Bharat Abhiyan"]) +
                h("Sports clubs") +
                chips(["Cricket", "Football", "Volleyball", "Basketball", "Badminton", "Kabaddi", "Athletics"]) +
                h("Flagship events") +
                list([
                    "<b>SAMAGRA</b>: the 3-day annual techno-cultural fest.",
                    "<b>JAITRA</b>: the national-level sports carnival, held every January.",
                    "<b>Hackathons & project expos</b>: held across departments all year.",
                    "<b>NSS special camps</b>: 7-day village camps."
                ]) +
                `<div class="ci-actions">${link("Coding Club", "https://srkrcodingclub.in")}<a class="ci-action" href="events/"><span>🎉</span><span><b>Campus events</b><small>Live & upcoming, auto-updated</small></span></a></div>` +
                source("/student-clubs/")
        },
        {
            id: "transport",
            icon: "🚌",
            title: "Transport",
            sub: "Buses, fees, bus pass",
            body: () =>
                p("College buses connect Bhimavaram and nearby towns. They reach campus at least 15 minutes before classes start.") +
                chips(["GPS-tracked buses", "Lady attendants", "First-aid kits", "Verified drivers"]) +
                h("Indicative yearly fee") +
                `<table class="ci-table"><thead><tr><th>Zone</th><td>One-way · Round-trip</td></tr></thead><tbody>` +
                [
                    ["Bhimavaram (≤10 km)", "₹8,000 · ₹14,000"],
                    ["10 – 25 km", "₹12,000 · ₹20,000"],
                    ["25 – 50 km", "₹16,000 · ₹26,000"],
                    ["Beyond 80 km", "₹24,000 · ₹38,000"]
                ].map((r) => `<tr><th>${esc(r[0])}</th><td>${esc(r[1])}</td></tr>`).join("") +
                `</tbody></table>` +
                p("<small>The college publishes the final fee each academic year. Confirm with the Transport office.</small>") +
                h("Get a bus pass") +
                list([
                    "Pick your boarding point from the route list.",
                    "Fill in the transport form at the Admin Block, or on the portal.",
                    "Pay the fee at Accounts, then get the receipt stamped at the Transport office.",
                    "Collect your bus pass with a QR-coded ID."
                ]) +
                `<div class="ci-actions">${go("Transport office · Admin Block", "admin")}${go("Bus parking", "bus-parking")}${mail("Transport", "transport@srkrec.ac.in")}</div>` +
                source("/transportation/")
        },
        {
            id: "wellbeing",
            icon: "💚",
            title: "Well-being & sports",
            sub: "Counselling, medical, games",
            body: () =>
                h("Student well-being") +
                list([
                    "<b>Mental wellness</b>: confidential counselling, plus stress and anxiety support.",
                    "<b>Physical health</b>: on-campus medical room, hospital tie-ups and health camps.",
                    "<b>Academic counselling</b>: faculty mentors and one-on-one advising.",
                    "<b>Financial aid</b>: AP/Govt scholarships, merit awards and emergency help.",
                    "<b>Grievance redressal</b>: confidential, with timelines."
                ]) +
                `<div class="ci-actions">${call("Anti-Ragging Helpline", "9490501171", "24×7")}${call("Women Helpline", "7207578052")}${mail("Grievances", "grievance@srkrec.ac.in")}</div>` +
                h("Sports & games") +
                p("Department of Physical Education. Head: <b>Dr. Ch. Hari Mohan</b>.") +
                chips(["Cricket", "Football", "Basketball", "Volleyball", "Badminton", "Athletics", "Indoor games"]) +
                `<div class="ci-actions">${go("Cricket Ground", "cricket-ground")}${go("Basketball Court", "basketball-court")}${go("Badminton Court", "badminton")}${go("Gym", "gym")}${go("Tennis Court", "tennis-court")}${go("Pickleball Court", "pickleball-court")}</div>` +
                source("/well-being/")
        },
        {
            id: "wifi",
            icon: "📶",
            title: "Wi-Fi & CITI",
            sub: "Campus network, portals",
            body: () =>
                `<div class="ci-stats"><span><b>1 Gbps</b>campus LAN</span><span><b>16</b>outdoor Wi-Fi APs</span><span><b>150</b>PC CITI lab</span></div>` +
                p("The Centre for IT Infrastructure (CITI) runs the campus network, the Wi-Fi and the CITI lab. Go there for Wi-Fi access or account problems.") +
                h("Digital services") +
                list([
                    "<b>Microsoft 365</b>: an account for every student.",
                    "<b>CITI student portal</b>: registration, coursework and resources.",
                    "<b>Knimbus</b>: journals and e-books from home.",
                    "<b>Plagiarism check</b>: for project reports and papers."
                ]) +
                `<div class="ci-actions">${go("CITI Office (CSE Block)", "cse-citi-office")}${link("College portal", "https://www.srkrec.in")}${link("Exams & results", "https://www.srkrexams.in/")}${link("Plagiarism check tool", "https://sites.google.com/view/studentplugpolicy")}</div>` +
                source("/center-for-it-infrastructure/")
        }
    ];

    /* ---------- styles ---------- */
    if (!document.querySelector('link[href*="srkr-campus-info.css"]')) {
        const css = document.createElement("link");
        css.rel = "stylesheet";
        css.href = "srkr-campus-info.css";
        document.head.appendChild(css);
    }

    /* ---------- sheet ---------- */
    let sheet = null;

    function buildSheet() {
        sheet = document.createElement("dialog");
        sheet.className = "ci-sheet";
        sheet.setAttribute("aria-labelledby", "ciTitle");
        sheet.innerHTML =
            `<div class="ci-sheet-head"><span class="ci-sheet-icon" aria-hidden="true"></span><h3 id="ciTitle"></h3>` +
            `<button type="button" class="ci-close" aria-label="Close">✕</button></div>` +
            `<div class="ci-sheet-body"></div>`;
        document.body.appendChild(sheet);

        sheet.addEventListener("click", function (event) {
            if (event.target === sheet || event.target.closest(".ci-close")) {
                sheet.close();
                return;
            }
            const btn = event.target.closest("[data-go]");
            if (btn) {
                sheet.close();
                navigate(btn.dataset.go);
            }
        });
    }

    function open(id) {
        const card = CARDS.find((c) => c.id === id);
        if (!card) return false;
        if (!sheet) buildSheet();
        sheet.querySelector(".ci-sheet-icon").textContent = card.icon;
        sheet.querySelector("#ciTitle").textContent = card.title;
        const body = sheet.querySelector(".ci-sheet-body");
        body.innerHTML = card.body();
        body.scrollTop = 0;
        if (typeof sheet.showModal === "function") {
            if (!sheet.open) sheet.showModal();
        } else {
            sheet.setAttribute("open", "");
        }
        return true;
    }

    function navigate(id) {
        if (window.SRKREvents && typeof window.SRKREvents.goTo === "function") {
            window.SRKREvents.goTo(id);
            return;
        }
        if (window.SRKRTabs && typeof window.SRKRTabs.show === "function") window.SRKRTabs.show("home");
        if (window.SRKRNavigation && typeof window.SRKRNavigation.resume === "function") window.SRKRNavigation.resume(id);
    }

    /* ---------- cards in the Tools tab ---------- */
    function mount() {
        const host = document.querySelector("#srkrToolsView .srkr-tools-card");
        if (!host || host.querySelector(".ci-section")) return !!host;

        const section = document.createElement("div");
        section.className = "ci-section";
        section.innerHTML =
            `<h3 class="srkr-tools-heading">Campus info <span class="ci-from">from srkrec.ac.in</span></h3>` +
            `<div class="ci-grid">` +
            CARDS.map((c) =>
                `<button type="button" class="ci-card${c.urgent ? " is-urgent" : ""}" data-info="${c.id}">` +
                `<span class="ci-card-icon" aria-hidden="true">${c.icon}</span>` +
                `<span class="ci-card-text"><b>${esc(c.title)}</b><small>${esc(c.sub)}</small></span></button>`
            ).join("") +
            `</div>`;

        /* After "Quick tools", before "Campus features" */
        const featureHeading = Array.from(host.querySelectorAll(".srkr-tools-heading"))
            .find((el) => /campus features/i.test(el.textContent));
        host.insertBefore(section, featureHeading || null);

        section.addEventListener("click", function (event) {
            const btn = event.target.closest("[data-info]");
            if (btn) open(btn.dataset.info);
        });
        return true;
    }

    function start() {
        let tries = 0;
        (function attempt() {
            tries += 1;
            if (!mount() && tries < 40) setTimeout(attempt, 250);
        })();

        const wanted = new URLSearchParams(location.search).get("info");
        if (wanted) setTimeout(function () { open(wanted); }, 600);
    }

    window.SRKRCampusInfo = Object.freeze({ open: open, cards: CARDS.map((c) => c.id) });

    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
    else start();
})();
