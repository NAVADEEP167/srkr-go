/* =========================================================
   SRKR GO — APP SHELL
   - Desktop: the tab bar becomes a top navigation bar
     (brand + tabs + Events / NIC links).
   - Home: a live dashboard (greeting, live stats, quick actions).
   - Footer: website-style link columns and a bottom bar.
   Everything here only reads other modules; nothing depends on it.
========================================================= */
(function () {
    "use strict";

    function ready(fn) {
        if (document.readyState === "loading") {
            document.addEventListener("DOMContentLoaded", fn, { once: true });
        } else {
            fn();
        }
    }

    function el(tag, className, html) {
        var node = document.createElement(tag);
        if (className) node.className = className;
        if (html != null) node.innerHTML = html;
        return node;
    }

    function text(node) {
        return node ? node.textContent.replace(/\s+/g, " ").trim() : "";
    }

    function openTool(id) {
        if (window.SRKRTabs && typeof window.SRKRTabs.openTool === "function") {
            window.SRKRTabs.openTool(id);
        }
    }

    function goHomeAndFocusSearch() {
        var homeTab = document.querySelector('.srkr-tab[data-tab="home"]');
        if (document.body.getAttribute("data-srkr-tab") !== "home" && homeTab) homeTab.click();
        var search = document.getElementById("destinationSearch");
        var card = document.querySelector(".navigator-card");
        if (card) card.scrollIntoView({ behavior: "smooth", block: "start" });
        if (search) setTimeout(function () { search.focus({ preventScroll: true }); }, 350);
    }

    /* ---------- 1. Desktop top navigation ---------- */

    function buildTopNav() {
        var bar = document.querySelector(".srkr-tabbar");
        if (!bar || bar.querySelector(".srkr-shell-brand")) return !!bar;

        var brand = el("a", "srkr-shell-brand",
            '<img src="assets/srkr-emblem.png" alt="" width="30" height="30">' +
            '<span class="srkr-shell-brand-name">SRKR <b>Go</b></span>' +
            '<span class="srkr-shell-brand-tag">Campus OS</span>');
        brand.href = "./";
        brand.setAttribute("aria-label", "SRKR Go home");
        brand.addEventListener("click", function (event) {
            event.preventDefault();
            var homeTab = bar.querySelector('[data-tab="home"]');
            if (homeTab) homeTab.click();
            window.scrollTo({ top: 0, behavior: "smooth" });
        });

        var links = el("div", "srkr-shell-links",
            '<a href="events/">Events</a>' +
            '<a href="nic/" class="srkr-shell-nic"><i aria-hidden="true"></i>NIC 2026</a>' +
            '<button type="button" class="srkr-shell-cta">Find a place</button>');
        links.querySelector(".srkr-shell-cta").addEventListener("click", goHomeAndFocusSearch);

        bar.insertBefore(brand, bar.firstChild);
        bar.appendChild(links);
        return true;
    }

    /* ---------- 2. Live dashboard ---------- */

    function greeting(date) {
        var h = date.getHours();
        if (h < 5) return "Burning the midnight oil";
        if (h < 12) return "Good morning";
        if (h < 17) return "Good afternoon";
        return "Good evening";
    }

    function placesCount() {
        try {
            if (typeof campusLocations !== "undefined" && campusLocations) {
                return Object.keys(campusLocations).length;
            }
        } catch (e) { /* fall through */ }
        var options = document.querySelectorAll("#destination option[value]:not([value=''])");
        return options.length;
    }

    function stat(id, icon, label) {
        return '<div class="srkr-dash-stat" data-stat="' + id + '">' +
            '<span class="srkr-dash-stat-icon" aria-hidden="true">' + icon + "</span>" +
            '<span class="srkr-dash-stat-body"><strong>—</strong><small>' + label + "</small></span>" +
            "</div>";
    }

    function buildDashboard() {
        var main = document.querySelector("main");
        var card = document.querySelector(".navigator-card");
        if (!main || !card || document.querySelector(".srkr-dash")) return;

        var now = new Date();
        var dash = el("section", "srkr-dash");
        dash.setAttribute("aria-label", "SRKR Go dashboard");
        dash.innerHTML =
            '<div class="srkr-dash-hero">' +
                '<div class="srkr-dash-hello">' +
                    '<span class="srkr-dash-date">' +
                        now.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" }) +
                    "</span>" +
                    "<h2>" + greeting(now) + ' <span aria-hidden="true">👋</span></h2>' +
                    "<p>Late for class? Don't panic. Search any room, find your teacher and see what's on today.</p>" +
                "</div>" +
                '<div class="srkr-dash-actions">' +
                    '<button type="button" data-dash="search"><span aria-hidden="true">🔎</span>Find a place</button>' +
                    '<button type="button" data-dash="faculty"><span aria-hidden="true">👨‍🏫</span>Find faculty</button>' +
                    '<button type="button" data-dash="quick"><span aria-hidden="true">⚡</span>Facilities</button>' +
                    '<button type="button" data-dash="info:help"><span aria-hidden="true">🆘</span>Help</button>' +
                    (window.SRKRAsk
                        ? '<button type="button" class="srkr-dash-ask" data-dash="ask-ai">' +
                            '<span class="srkr-dash-ask-icon" aria-hidden="true">✦</span>' +
                            '<span class="srkr-dash-ask-text"><b>Ask SRKR AI</b><small>Any question about the college</small></span>' +
                            '<span class="srkr-dash-ask-go" aria-hidden="true">→</span></button>'
                        : "") +
                "</div>" +
            "</div>" +
            '<div class="srkr-dash-stats">' +
                stat("active", '<i class="srkr-dash-pulse"></i>', "Active now") +
                stat("users", "👥", "Students used it") +
                stat("places", "📍", "Places mapped") +
                stat("events", "🎉", "Events this fortnight") +
                stat("weather", "🌦️", "Campus weather") +
            "</div>";

        /* Navigation comes first: the dashboard sits under the search + map */
        var navCard = main.querySelector(".navigator-card");
        if (navCard) navCard.insertAdjacentElement("afterend", dash);
        else main.appendChild(dash);

        dash.addEventListener("click", function (event) {
            var button = event.target.closest("[data-dash]");
            if (!button) return;
            var id = button.getAttribute("data-dash");
            if (id === "search") goHomeAndFocusSearch();
            else openTool(id);
        });

        var statEvents = dash.querySelector('[data-stat="events"]');
        statEvents.setAttribute("role", "link");
        statEvents.tabIndex = 0;
        function openEvents() { window.location.href = "events/"; }
        statEvents.addEventListener("click", openEvents);
        statEvents.addEventListener("keydown", function (event) {
            if (event.key === "Enter" || event.key === " ") { event.preventDefault(); openEvents(); }
        });

        function setStat(id, value) {
            var strong = dash.querySelector('[data-stat="' + id + '"] strong');
            if (strong && value && strong.textContent !== value) {
                strong.textContent = value;
                strong.classList.remove("is-bump");
                void strong.offsetWidth;
                strong.classList.add("is-bump");
            }
        }

        /* Mirror the live counters that script.js already keeps fresh */
        function mirror(sourceId, statId) {
            var source = document.getElementById(sourceId);
            if (!source) return;
            function copy() {
                var value = text(source);
                if (value && !/loading/i.test(value)) setStat(statId, value);
            }
            copy();
            new MutationObserver(copy).observe(source, { childList: true, characterData: true, subtree: true });
        }
        mirror("activeUserCount", "active");
        mirror("userCount", "users");

        setStat("places", String(placesCount()));

        /* Weather: the map widget fills .srkr-weather-label */
        function readWeather() {
            var label = document.querySelector(".srkr-weather-label");
            if (!label) return false;
            function clean() {
                var v = text(label)
                    .replace(/^.*?SRKR\s*·\s*/, "")
                    .replace(/^[^A-Za-z0-9\u0C00-\u0C7F]+/, "");
                return v ? v.charAt(0).toUpperCase() + v.slice(1) : "";
            }
            if (!clean()) return false;
            setStat("weather", clean());
            new MutationObserver(function () {
                var v = clean();
                if (v) setStat("weather", v);
            }).observe(label, { childList: true, characterData: true, subtree: true });
            return true;
        }
        if (!readWeather()) {
            var tries = 0;
            var timer = setInterval(function () {
                if (readWeather() || ++tries > 40) clearInterval(timer);
            }, 1500);
        }

        /* Events: guides + college feed */
        var guideCount = 0;
        try {
            if (window.SRKR_EVENTS) guideCount = window.SRKR_EVENTS.featured().length;
        } catch (e) { guideCount = 0; }
        setStat("events", String(guideCount));
        if (window.SRKR_COLLEGE_EVENTS && typeof window.SRKR_COLLEGE_EVENTS.featured === "function") {
            window.SRKR_COLLEGE_EVENTS.featured(14).then(function (list) {
                setStat("events", String(guideCount + (list ? list.length : 0)));
            }).catch(function () {});
        }

        /* Keep the greeting right if the tab stays open */
        setInterval(function () {
            var h2 = dash.querySelector(".srkr-dash-hello h2");
            if (h2) h2.firstChild.nodeValue = greeting(new Date()) + " ";
        }, 5 * 60 * 1000);
    }

    /* ---------- 3. Website footer ---------- */

    var deferredInstall = null;
    window.addEventListener("beforeinstallprompt", function (event) {
        deferredInstall = event;
    });

    function buildFooter() {
        var footer = document.querySelector("body > footer, footer:not(.srkr-manual-footer)");
        if (!footer || footer.querySelector(".srkr-foot-cols")) return;

        var cols = el("div", "srkr-foot-cols",
            '<div class="srkr-foot-brand">' +
                '<div class="srkr-foot-logo"><img src="assets/srkr-emblem.png" alt="" width="34" height="34"><span>SRKR <b>Go</b></span></div>' +
                "<p>The smart campus companion for SRKR Engineering College, Bhimavaram. Walking routes, faculty, events and help — in your pocket, even offline.</p>" +
                '<button type="button" class="srkr-foot-install"><span aria-hidden="true">⬇</span> Install the app</button>' +
                '<small class="srkr-foot-install-note" hidden></small>' +
            "</div>" +
            '<nav class="srkr-foot-col" aria-label="Explore">' +
                "<h3>Explore</h3>" +
                '<button type="button" data-foot="search">Find a place</button>' +
                '<button type="button" data-foot="faculty">Find faculty</button>' +
                '<button type="button" data-foot="quick">Quick facilities</button>' +
                '<button type="button" data-foot="explore-campus">Explore campus</button>' +
            "</nav>" +
            '<nav class="srkr-foot-col" aria-label="Campus">' +
                "<h3>Campus</h3>" +
                '<a href="events/">Campus events</a>' +
                '<a href="nic/">NIC 2026 camp</a>' +
                '<button type="button" data-foot="info:calendar">Academic calendar</button>' +
                '<a href="https://www.srkrec.ac.in/" target="_blank" rel="noopener noreferrer">srkrec.ac.in ↗</a>' +
            "</nav>" +
            '<nav class="srkr-foot-col" aria-label="Support">' +
                "<h3>Support</h3>" +
                '<button type="button" data-foot="info:help">Help &amp; emergency</button>' +
                '<button type="button" data-foot="manual">User manual</button>' +
                '<button type="button" data-foot="feedback">Send feedback</button>' +
                '<button type="button" data-foot="alerts">Campus alerts</button>' +
            "</nav>");

        var bottom = el("div", "srkr-foot-bottom",
            "<span>SRKR Go · Built by a student who got lost on day one, so you won't</span>" +
            '<span class="srkr-foot-badges">' +
                '<span><i class="srkr-foot-dot"></i>All systems live</span>' +
                "<span>🔒 Your location stays on your device</span>" +
                "<span>📶 Works offline</span>" +
            "</span>");

        footer.insertBefore(cols, footer.firstChild);
        footer.appendChild(bottom);
        footer.classList.add("srkr-site-footer");

        cols.addEventListener("click", function (event) {
            var button = event.target.closest("[data-foot]");
            if (!button) return;
            var id = button.getAttribute("data-foot");
            if (id === "search") goHomeAndFocusSearch();
            else openTool(id);
        });

        var install = cols.querySelector(".srkr-foot-install");
        var note = cols.querySelector(".srkr-foot-install-note");
        var standalone = window.matchMedia && window.matchMedia("(display-mode: standalone)").matches;
        if (standalone) {
            install.hidden = true;
        }
        install.addEventListener("click", function () {
            if (deferredInstall) {
                deferredInstall.prompt();
                deferredInstall = null;
                return;
            }
            note.hidden = false;
            note.textContent = /iphone|ipad|ipod/i.test(navigator.userAgent)
                ? "In Safari, tap Share → Add to Home Screen."
                : "Open your browser menu → Install app / Add to Home screen.";
        });
        window.addEventListener("appinstalled", function () {
            install.hidden = true;
            note.hidden = false;
            note.textContent = "✓ Installed — open SRKR Go from your home screen.";
        });
    }

    /* ---------- start ---------- */

    ready(function () {
        /* Guest modes (?nic=1, ?event=…) keep their own focused home */
        if (!window.SRKR_NIC_MODE && !window.SRKR_EVENT_MODE) buildDashboard();
        buildFooter();

        /* The tab bar is built by srkr-tabbar.js; wait for it if needed */
        if (!buildTopNav()) {
            var observer = new MutationObserver(function () {
                if (buildTopNav()) observer.disconnect();
            });
            observer.observe(document.body, { childList: true });
            setTimeout(function () { observer.disconnect(); }, 10000);
        }
    });
})();
