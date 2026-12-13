/* =========================================================
   SRKR GO — EVENTS PAGE
   ---------------------------------------------------------
   events/            → every event (live, upcoming, past)
   events/?id=<id>    → one event: venues + live navigation
   Events with their own page (NIC 2026) are linked there.
========================================================= */

(function () {
    "use strict";

    const EVENTS = window.SRKR_EVENTS;
    const root = document.getElementById("eventRoot");
    if (!EVENTS || !root) return;

    const ROOT = "../";

    function esc(value) {
        return String(value == null ? "" : value).replace(/[&<>"']/g, function (c) {
            return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
        });
    }

    function statusChip(s) {
        const icon = s.state === "live" ? '<i class="live-dot"></i>' : s.state === "upcoming" ? "📅" : "✔️";
        return `<span class="event-state is-${s.state}">${icon} ${esc(s.label)}</span>`;
    }

    const id = new URLSearchParams(location.search).get("id");
    const event = id ? EVENTS.byId(id) : null;

    if (event && event.page) {
        location.replace(ROOT + event.page);
        return;
    }
    if (event) renderEvent(event);
    else renderList(id);

    initTheme();
    initShare();


    /* ---------- All events ---------- */
    function renderList(missingId) {
        const order = { live: 0, upcoming: 1, past: 2 };
        const items = EVENTS.list
            .map(function (e) { return { e: e, s: EVENTS.status(e) }; })
            .sort(function (a, b) {
                return order[a.s.state] - order[b.s.state] ||
                    (a.s.state === "past" ? b.e.start.localeCompare(a.e.start) : a.e.start.localeCompare(b.e.start));
            });

        root.innerHTML = `
            <section class="hero glass event-hero">
                <p class="eyebrow">S.R.K.R. Engineering College · Bhimavaram</p>
                <h1>Campus <span class="t-accent">Events</span></h1>
                <p class="welcome">Every venue of every event — tap one and SRKR Go walks you there.</p>
                ${missingId ? `<p class="event-missing">We couldn't find the event “${esc(missingId)}”. Here are all of them:</p>` : ""}
            </section>
            <section class="section">
                <div class="section-head"><h2>All events</h2><span class="hint">${items.length} event${items.length === 1 ? "" : "s"}</span></div>
                <div class="event-list">
                    ${items.map(function (x) {
                        return `<a class="event-card glass is-${x.s.state}" href="${esc(EVENTS.pageUrl(x.e, ROOT))}" style="--event:${esc(x.e.accent || "#2DD4BF")}">
                            <span class="event-emoji" aria-hidden="true">${esc(x.e.emoji)}</span>
                            <span class="event-body">
                                ${statusChip(x.s)}
                                <strong>${esc(x.e.name)}</strong>
                                <small>${esc(EVENTS.formatDates(x.e))} · ${x.e.venues.length} venue${x.e.venues.length === 1 ? "" : "s"}</small>
                                <small class="event-tagline">${esc(x.e.tagline)}</small>
                            </span>
                            <span class="event-go" aria-hidden="true">→</span>
                        </a>`;
                    }).join("")}
                </div>
            </section>
            <section class="section" id="collegeEvents" hidden>
                <div class="section-head"><h2>From the college website</h2><a class="hint" href="https://www.srkrec.ac.in/events/" target="_blank" rel="noopener">srkrec.ac.in ↗</a></div>
                <p class="hint sub">Updated automatically from the official SRKR events page.</p>
                <div class="event-list" id="collegeList"></div>
                <details class="college-past" hidden><summary>Past events</summary><div class="event-list" id="collegePast"></div></details>
            </section>
            <section class="section glass event-howto">
                <h2>Running an event at SRKR?</h2>
                <p class="hint sub">Add it to <code>events/events-data.js</code> with its dates and venues.
                It then gets its own page, a banner on the SRKR Go home screen while it's on,
                and a navigation mode that shows only its venues.</p>
            </section>`;
        renderCollege();
    }

    /* ---------- Auto-synced events from srkrec.ac.in ---------- */
    function renderCollege() {
        const college = window.SRKR_COLLEGE_EVENTS;
        if (!college) return;
        college.load().then(function (list) {
            const section = document.getElementById("collegeEvents");
            if (!section || !list.length) return;
            const current = list.filter(function (e) { return e.status.state !== "past"; });
            const past = list.filter(function (e) { return e.status.state === "past"; }).reverse();

            document.getElementById("collegeList").innerHTML = current.length
                ? current.map(collegeCard).join("")
                : '<p class="hint">No upcoming events published right now.</p>';
            if (past.length) {
                document.getElementById("collegePast").innerHTML = past.map(collegeCard).join("");
                section.querySelector(".college-past").hidden = false;
            }
            section.hidden = false;

            /* Open the card a link points at (#college-19) */
            const target = location.hash && document.getElementById(location.hash.slice(1));
            if (target) {
                const details = target.closest("details");
                if (details) details.open = true;
                target.classList.add("is-target");
                target.scrollIntoView({ block: "center" });
            }
        });
    }

    function collegeCard(e) {
        const actions = [
            e.locationId ? `<a class="dest-go" href="${ROOT}?go=${encodeURIComponent(e.locationId)}">Navigate →</a>` : "",
            e.registerUrl ? `<a class="pill-btn" href="${esc(e.registerUrl)}" target="_blank" rel="noopener">Register ↗</a>` : "",
            e.brochureUrl ? `<a class="pill-btn" href="${esc(e.brochureUrl)}" target="_blank" rel="noopener">Brochure ↗</a>` : "",
            e.status.state !== "past" ? calendarButtons({
                id: e.id,
                title: e.fullTitle || e.title,
                start: dayToISO(e.startDay),
                end: dayToISO(e.endDay),
                location: (e.venue ? e.venue + ", " : "") + "S.R.K.R. Engineering College, Bhimavaram",
                details: e.department,
                url: location.origin + location.pathname + "#" + e.id
            }) : ""
        ].join("");
        return `<article class="event-card glass college-card is-${e.status.state}" id="${esc(e.id)}">
            <span class="event-emoji" aria-hidden="true">🎓</span>
            <span class="event-body">
                ${statusChip(e.status)}
                <strong title="${esc(e.fullTitle)}">${esc(e.title)}</strong>
                <small>📅 ${esc(e.dateText)}</small>
                ${e.venue ? `<small>📍 ${esc(e.venue)}</small>` : ""}
                <small>${esc(e.department)}</small>
                ${actions ? `<span class="college-actions">${actions}</span>` : ""}
            </span>
        </article>`;
    }


    /* ---------- Add to calendar (events/calendar.js) ---------- */
    function calendarButtons(ev) {
        return window.SRKRCalendar ? window.SRKRCalendar.buttons(ev) : "";
    }

    /* IST day number (see college-events.js) → "YYYY-MM-DD" */
    function dayToISO(day) {
        return typeof day === "number" ? new Date(day * 86400000).toISOString().slice(0, 10) : "";
    }


    /* ---------- One event ---------- */
    function renderEvent(e) {
        document.title = e.name + " · SRKR Go";
        document.documentElement.style.setProperty("--event", e.accent || "#2DD4BF");
        const s = EVENTS.status(e);

        let days = "";
        if (s.totalDays > 1 && s.totalDays <= 10) {
            const start = new Date(e.start + "T00:00:00");
            days = `<ol class="camp-days" style="grid-template-columns:repeat(${s.totalDays},minmax(0,56px));justify-content:center">${Array.from({ length: s.totalDays }, function (_, i) {
                const d = new Date(start.getTime() + i * 86400000);
                const n = i + 1;
                const cls = s.state === "past" || (s.state === "live" && n < s.day) ? "past" : s.state === "live" && n === s.day ? "today" : "";
                return `<li class="${cls}"><small>Day ${n}</small><b>${d.getDate()}</b></li>`;
            }).join("")}</ol>`;
        }

        root.innerHTML = `
            <section class="hero glass event-hero">
                <p class="eyebrow">${esc(e.organiser || "S.R.K.R. Engineering College")}</p>
                <h1><span aria-hidden="true">${esc(e.emoji)}</span> <span class="t-accent">${esc(e.name)}</span></h1>
                <p class="welcome">${esc(e.tagline)}</p>
                <div class="chips">
                    <span class="chip">📅 ${esc(EVENTS.formatDates(e))}</span>
                    <span class="chip">📍 ${e.venues.length} venue${e.venues.length === 1 ? "" : "s"}</span>
                </div>
                <div class="camp-status">${statusChip(s)}${days}</div>
                ${s.state !== "past" ? `<div class="cal-row">${calendarButtons({
                    id: e.id,
                    title: e.name,
                    start: e.start,
                    end: e.end,
                    location: "S.R.K.R. Engineering College, Bhimavaram",
                    details: e.tagline,
                    url: location.href
                })}</div>` : ""}
            </section>

            <section class="section">
                <div class="section-head"><h2>Where to?</h2><span class="hint">Tap to start live navigation</span></div>
                <div class="dest-grid">
                    ${e.venues.map(function (v) {
                        return `<article class="dest-card" style="--place:${esc(e.accent || "#2DD4BF")}">
                            <div class="dest-top"><span class="dest-icon">${esc(v.icon)}</span></div>
                            <h3 class="dest-name">${esc(v.name)}</h3>
                            <p class="dest-tag">${esc(v.purpose)}</p>
                            ${v.rooms && v.rooms.length ? `<p class="dest-rooms">${v.rooms.map(function (r) { return "<span>" + esc(r) + "</span>"; }).join("")}</p>` : ""}
                            <div class="dest-actions">
                                <a class="dest-go" href="${esc(EVENTS.navigateUrl(e, v.id, ROOT))}" aria-label="Navigate to ${esc(v.name)}">Navigate <span aria-hidden="true">→</span></a>
                            </div>
                        </article>`;
                    }).join("")}
                </div>
            </section>

            <section class="section">
                <div class="section-head"><h2>Quick facilities</h2><span class="hint">Nearest to you</span></div>
                <div class="quick-grid">
                    <a class="quick-card" href="${ROOT}?event=${encodeURIComponent(e.id)}&amp;quick=boys"><span class="dest-icon">🚹</span><span><span class="dest-name">Boys Washroom</span><span class="dest-hi">nearest</span></span></a>
                    <a class="quick-card" href="${ROOT}?event=${encodeURIComponent(e.id)}&amp;quick=girls"><span class="dest-icon">🚺</span><span><span class="dest-name">Girls Washroom</span><span class="dest-hi">nearest</span></span></a>
                </div>
            </section>

            <p class="event-back"><a href="./">← All events</a></p>`;
    }


    /* ---------- Theme (same key as SRKR Go) ---------- */
    function initTheme() {
        const btn = document.getElementById("themeBtn");
        const html = document.documentElement;
        if (!btn) return;
        const paint = function () {
            const light = html.dataset.theme === "light";
            btn.textContent = light ? "🌙" : "☀️";
            const meta = document.querySelector('meta[name="theme-color"]');
            if (meta) meta.content = light ? "#E9EEF0" : "#0E1417";
        };
        btn.addEventListener("click", function () {
            html.dataset.theme = html.dataset.theme === "light" ? "dark" : "light";
            try { localStorage.setItem("srkrGoTheme", html.dataset.theme); } catch (err) { /* private mode */ }
            paint();
        });
        paint();
    }

    /* ---------- Share ---------- */
    function initShare() {
        const btn = document.querySelector("[data-share]");
        if (!btn) return;
        btn.addEventListener("click", function () {
            const data = { title: document.title, url: location.href };
            if (navigator.share) {
                navigator.share(data).catch(function () { /* cancelled */ });
            } else if (navigator.clipboard) {
                navigator.clipboard.writeText(location.href).then(function () { btn.textContent = "✅"; setTimeout(function () { btn.textContent = "📤"; }, 1500); });
            }
        });
    }
})();
