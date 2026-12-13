/* =========================================================
   SRKR GO — EVENTS MODE
   ---------------------------------------------------------
   Reads events/events-data.js (SRKR_EVENTS).

   1. Home banner   — normal SRKR Go shows live / upcoming
                      events with a link to their page.
   2. Event mode    — ?event=<id>[&to=<venue>]
        • destinations limited to the event's venues
        • event banner + "what happens here" card
        • starts navigation with SRKR Go's own engine
   NIC 2026 keeps its dedicated mode (?nic=1).
   Styles: events/events-mode.css
========================================================= */

(function () {
    "use strict";

    const EVENTS = window.SRKR_EVENTS;
    if (!EVENTS || window.SRKR_NIC_MODE) return;

    const params = new URLSearchParams(window.location.search);
    const eventId = params.get("event");
    const event = eventId ? EVENTS.byId(eventId) : null;

    /* styles */
    const css = document.createElement("link");
    css.rel = "stylesheet";
    css.href = "events/events-mode.css?v=11";
    document.head.appendChild(css);

    function escapeHTML(value) {
        return String(value).replace(/[&<>"']/g, function (c) {
            return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
        });
    }

    if (event) startEventMode(event);
    else showHomeBanner();


    /* =====================================================
       1. HOME BANNER
    ===================================================== */
    function showHomeBanner() {
        const featured = EVENTS.featured().slice(0, 2);
        const main = document.querySelector("main");
        if (!featured.length || !main) return;

        const wrap = document.createElement("section");
        wrap.className = "srkr-event-strip";
        wrap.setAttribute("aria-label", "Campus events");

        featured.forEach(function (item) {
            const e = item.event;
            const s = item.status;
            const card = document.createElement("a");
            card.className = "srkr-event-banner is-" + s.state;
            card.href = EVENTS.pageUrl(e);
            card.style.setProperty("--event", e.accent || "#2DD4BF");
            card.innerHTML =
                `<span class="srkr-event-emoji" aria-hidden="true">${escapeHTML(e.emoji)}</span>` +
                `<span class="srkr-event-text">` +
                `<span class="srkr-event-status">${s.state === "live" ? '<i class="srkr-event-live"></i>' : "📅 "}${escapeHTML(s.label)} · ${escapeHTML(EVENTS.formatDates(e))}</span>` +
                `<strong>${escapeHTML(e.name)}</strong>` +
                `<small>${escapeHTML(e.tagline || "")}</small>` +
                `</span>` +
                `<span class="srkr-event-cta">Open guide <span aria-hidden="true">→</span></span>`;
            wrap.appendChild(card);
        });

        main.insertBefore(wrap, main.firstChild);
    }


    /* =====================================================
       2. EVENT MODE
    ===================================================== */
    function startEventMode(ev) {
        window.SRKR_EVENT_MODE = ev.id;
        document.documentElement.classList.add("event-mode");
        document.documentElement.style.setProperty("--event", ev.accent || "#2DD4BF");

        const venueIds = ev.venues.map(function (v) { return v.id; });
        const venueById = {};
        ev.venues.forEach(function (v) { venueById[v.id] = v; });

        /* Skip the welcome intro for event visitors */
        const welcome = document.getElementById("srkrWelcome");
        if (welcome) welcome.remove();

        /* Banner */
        const st = EVENTS.status(ev);
        const banner = document.createElement("div");
        banner.className = "srkr-event-mode-banner";
        banner.innerHTML =
            `<span class="srkr-event-mode-title">${escapeHTML(ev.emoji)} ${escapeHTML(ev.name)}` +
            ` <span class="srkr-event-mode-sub">· ${escapeHTML(st.label)}</span></span>` +
            `<a href="${escapeHTML(EVENTS.pageUrl(ev))}">← Event page</a>`;
        document.body.insertBefore(banner, document.body.firstChild);

        /* What happens at the venue being navigated to */
        const info = document.createElement("div");
        info.className = "srkr-event-place";
        info.hidden = true;
        banner.insertAdjacentElement("afterend", info);

        let shown = null;
        setInterval(function () {
            const nav = window.SRKRNavigation;
            const id = nav && typeof nav.getDestinationId === "function" ? nav.getDestinationId() : null;
            if (id === shown) return;
            shown = id;
            const v = venueById[id];
            if (!v) { info.hidden = true; return; }
            info.innerHTML =
                `<strong>${escapeHTML(v.icon)} ${escapeHTML(v.name)}</strong>` +
                `<span class="srkr-event-purpose">${escapeHTML(v.purpose)}</span>` +
                (v.rooms && v.rooms.length
                    ? `<span class="srkr-event-rooms">${v.rooms.map(function (r) { return "<span>" + escapeHTML(r) + "</span>"; }).join("")}</span>`
                    : "");
            info.hidden = false;
        }, 1000);

        /* Only the event's venues in "Choose your destination" */
        const select = document.getElementById("destination");
        function limit() {
            if (!select) return;
            Array.from(select.querySelectorAll("option")).forEach(function (o) {
                if (o.value && venueIds.indexOf(o.value) === -1) o.remove();
            });
            Array.from(select.querySelectorAll("optgroup")).forEach(function (g) {
                if (!g.querySelector("option")) g.remove();
            });
        }
        if (select) {
            limit();
            new MutationObserver(limit).observe(select, { childList: true, subtree: true });
        }

        /* ?to=<venue> → start navigation with SRKR Go's own API */
        const target = params.get("to");
        if (target && venueIds.indexOf(target) !== -1) {
            let tries = 0;
            (function startWhenReady() {
                tries += 1;
                const ready = window.SRKRNavigation &&
                    typeof window.SRKRNavigation.resume === "function" &&
                    select &&
                    Array.from(select.options).some(function (o) { return o.value === target; });
                if (!ready) {
                    if (tries < 60) setTimeout(startWhenReady, 250);
                    return;
                }
                window.SRKRNavigation.resume(target);
                params.delete("to");
                history.replaceState(history.state, "", window.location.pathname + "?" + params.toString() + window.location.hash);
            })();
        }

        /* ?quick=boys|girls → nearest washroom (SRKR Go's Quick Facilities) */
        const quick = params.get("quick");
        if ((quick === "boys" || quick === "girls") && typeof window.startNearestQuickFacilitySearch === "function") {
            setTimeout(function () {
                window.startNearestQuickFacilitySearch(quick);
                params.delete("quick");
                history.replaceState(history.state, "", window.location.pathname + "?" + params.toString() + window.location.hash);
            }, 1200);
        }
    }
})();
