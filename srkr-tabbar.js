/* =========================================================
   SRKR GO — APP TAB BAR (Home · Tools · Alerts · Manual)
   Does not touch GPS, routing or map logic.
========================================================= */
(function () {
    "use strict";

    if (window.SRKRTabs) return;

    var ICONS = {
        home:
            '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/></svg>',
        tools:
            '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="7.5" height="7.5" rx="2"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="2"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="2"/><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="2"/></svg>',
        alerts:
            '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9a6 6 0 0 1 12 0c0 6 2.5 7.5 2.5 7.5h-17S6 15 6 9z"/><path d="M10 20a2 2 0 0 0 4 0"/></svg>',
        manual:
            '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z"/><path d="M6.5 17H20v4H6.5A2.5 2.5 0 0 1 4 18.5"/></svg>'
    };

    var TABS = [
        { id: "home", label: "Home" },
        { id: "tools", label: "Tools" },
        { id: "alerts", label: "Alerts" },
        { id: "manual", label: "Manual" }
    ];

    /*
     * Every tool in one list. `run` opens it; `when` hides a tool
     * whose module is not loaded (e.g. campus info in NIC mode).
     * group: find · info · mine · help
     */
    var TOOLS = [
        { id: "ask-ai", icon: "✦", label: "Ask SRKR AI", desc: "Any question about the college", group: "find", keys: "ai chat assistant question ask help doubt claude bot" },
        { id: "faculty", icon: "👨‍🏫", label: "Find Faculty", desc: "Search a teacher, walk to their room", group: "find", keys: "teacher professor staff hod warden" },
        { id: "find-classroom", icon: "🔎", label: "Find Classroom", desc: "Rooms, labs and floors", group: "find", feature: true, keys: "room lab class floor" },
        { id: "quick", icon: "⚡", label: "Quick Facilities", desc: "Nearest washroom, water, tea", group: "find", keys: "washroom toilet water tea coffee restroom" },
        { id: "near-me", icon: "📍", label: "What's Near Me", desc: "Places around you right now", group: "find", feature: true, keys: "nearby around" },
        { id: "explore-campus", icon: "🧭", label: "Explore Campus", desc: "Browse every block and spot", group: "find", feature: true, keys: "map browse" },
        { id: "block-info", icon: "🏢", label: "Block Info", desc: "What is inside each block", group: "find", feature: true, keys: "building block" },

        { id: "info:help", icon: "🆘", label: "Help & Emergency", desc: "Anti-ragging, women helpline", group: "info", info: "help", keys: "emergency sos ragging women helpline grievance call" },
        { id: "events", icon: "🎉", label: "Campus Events", desc: "Live & upcoming, auto-updated", group: "info", keys: "fest hackathon workshop nic" },
        { id: "info:hostels", icon: "🏠", label: "Hostels", desc: "Wardens & hostel phones", group: "info", info: "hostels", keys: "warden boys girls" },
        { id: "info:calendar", icon: "📅", label: "Academic Calendar", desc: "2026-27 for every year", group: "info", info: "calendar", keys: "exam holidays semester schedule" },
        { id: "info:library", icon: "📚", label: "Library", desc: "OPAC, e-journals, NPTEL", group: "info", info: "library", keys: "books opac journal" },
        { id: "info:clubs", icon: "🎯", label: "Student Clubs", desc: "Tech, arts, sports, NSS", group: "info", info: "clubs", keys: "club nss ieee coding samagra jaitra" },
        { id: "info:transport", icon: "🚌", label: "Transport", desc: "Buses, fees, bus pass", group: "info", info: "transport", keys: "bus pass route fee" },
        { id: "info:wellbeing", icon: "💚", label: "Well-being & Sports", desc: "Counselling, medical, games", group: "info", info: "wellbeing", keys: "health medical counselling sports gym cricket" },
        { id: "info:wifi", icon: "📶", label: "Wi-Fi & CITI", desc: "Campus network, portals", group: "info", info: "wifi", keys: "internet wifi portal exams results microsoft" },

        { id: "favorites", icon: "⭐", label: "Favorites", desc: "Places you saved", group: "mine", feature: true, keys: "saved" },
        { id: "recent", icon: "🕘", label: "Recent", desc: "Where you went lately", group: "mine", feature: true, keys: "history" },
        { id: "freshers", icon: "🎓", label: "Freshers Mode", desc: "First-week guide to campus", group: "mine", feature: true, keys: "first year new student" },
        { id: "alerts", icon: "🚧", label: "Campus Alerts", desc: "Closures and notices", group: "mine", feature: true, keys: "notice closure" },
        { id: "go-fan", icon: "📸", label: "GO FAN", desc: "Campus photos by students", group: "mine", feature: true, keys: "photos gallery" },
        { id: "feedback", icon: "💬", label: "Feedback", desc: "Report a wrong spot or idea", group: "mine", keys: "report bug suggestion" },

        { id: "manual", icon: "📖", label: "User Manual", desc: "How SRKR Go works", group: "help", keys: "guide help how" },
        { id: "intro", icon: "🎬", label: "Watch the intro", desc: "Replay the campus flight", group: "help", keys: "intro trailer welcome animation replay" },
        { id: "developer", icon: "🧑‍💻", label: "Developer", desc: "Who built SRKR Go", group: "help", keys: "about contact creator" }
    ];

    var GROUPS = [
        { id: "all", label: "All" },
        { id: "find", label: "🧭 Find" },
        { id: "info", label: "🏫 Campus info" },
        { id: "mine", label: "⭐ My stuff" },
        { id: "help", label: "❓ Help" }
    ];
    var GROUP_TITLES = { find: "Find on campus", info: "Campus info", mine: "My stuff & community", help: "Help" };

    var RECENT_KEY = "srkrRecentTools";
    var toolFilter = "all";

    var currentView = "home";
    var manualOpen = false;
    var alertsOpen = false;
    var featureSnapshot = null;

    var bar = null;
    var toolsView = null;

    /* ---------- helpers ---------- */

    function clickIfExists(selector) {
        var element = document.querySelector(selector);

        if (element) {
            element.click();
        }
    }

    function openManual() {
        if (
            window.SRKRManual &&
            typeof window.SRKRManual.open === "function"
        ) {
            window.SRKRManual.open();
        }
    }

    function refreshMap() {
        window.setTimeout(function () {
            try {
                if (typeof map !== "undefined" && map) {
                    map.invalidateSize({ pan: false, animate: false });
                }
            } catch (error) {
                /* map is optional here */
            }
        }, 80);
    }

    function readActiveDestination() {
        try {
            return typeof activeDestinationId !== "undefined"
                ? activeDestinationId
                : null;
        } catch (error) {
            return null;
        }
    }

    function navigationIsPending() {
        try {
            return typeof navigationPending !== "undefined" &&
                navigationPending === true;
        } catch (error) {
            return false;
        }
    }

    /* ---------- active tab highlight ---------- */

    function render() {
        if (!bar) return;

        var activeId = manualOpen
            ? "manual"
            : alertsOpen
                ? "alerts"
                : currentView;

        bar.querySelectorAll("[data-tab]").forEach(function (button) {
            var active = button.dataset.tab === activeId;

            button.classList.toggle("is-active", active);

            if (active) {
                button.setAttribute("aria-current", "page");
            } else {
                button.removeAttribute("aria-current");
            }
        });
    }

    /* ---------- Home / Tools ---------- */

    function setView(view) {
        if (view !== "home" && view !== "tools") return;

        currentView = view;

        document.body.setAttribute("data-srkr-tab", view);

        render();

        window.scrollTo({ top: 0, behavior: "auto" });

        if (view === "home") {
            refreshMap();
        }
    }

    /* ---------- build the bar ---------- */

    function buildBar() {
        bar = document.createElement("nav");
        bar.className = "srkr-tabbar";
        bar.setAttribute("aria-label", "Main navigation");

        bar.innerHTML =
            '<div class="srkr-tabbar-inner">' +
            TABS.map(function (tab) {
                return (
                    '<button type="button" class="srkr-tab" data-tab="' +
                    tab.id +
                    '">' +
                    ICONS[tab.id] +
                    "<span>" +
                    tab.label +
                    "</span></button>"
                );
            }).join("") +
            "</div>";

        document.body.appendChild(bar);

        bar.addEventListener("click", function (event) {
            var button = event.target.closest("[data-tab]");

            if (!button) return;

            var id = button.dataset.tab;

            if (id === "home") {
                if (currentView === "home") {
                    window.scrollTo({ top: 0, behavior: "smooth" });
                } else {
                    setView("home");
                }
                return;
            }

            if (id === "tools") {
                setView("tools");
                return;
            }

            if (id === "alerts") {
                if (
                    window.SRKRFeatures &&
                    typeof window.SRKRFeatures.open === "function"
                ) {
                    window.SRKRFeatures.open("alerts");
                }
                return;
            }

            if (id === "manual") {
                openManual();
            }
        });
    }

    /* ---------- build the Tools page ---------- */

    function escapeText(value) {
        return String(value).replace(/[&<>"']/g, function (c) {
            return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
        });
    }

    function toolAvailable(tool) {
        if (tool.info) return !!window.SRKRCampusInfo;
        if (tool.id === "ask-ai") return !!window.SRKRAsk;
        if (tool.id === "intro") return !window.SRKR_NIC_MODE && !window.SRKR_EVENT_MODE;
        if (tool.id === "events") return !!window.SRKR_EVENTS && !window.SRKR_NIC_MODE && !window.SRKR_EVENT_MODE;
        if (tool.feature) return !!(window.SRKRFeatures && typeof window.SRKRFeatures.open === "function");
        return true;
    }

    function readRecentTools() {
        try {
            var list = JSON.parse(localStorage.getItem(RECENT_KEY) || "[]");
            return Array.isArray(list) ? list : [];
        } catch (error) {
            return [];
        }
    }

    function rememberTool(id) {
        try {
            var list = readRecentTools().filter(function (x) { return x !== id; });
            list.unshift(id);
            localStorage.setItem(RECENT_KEY, JSON.stringify(list.slice(0, 4)));
        } catch (error) {
            /* private mode */
        }
    }

    function tileHTML(tool) {
        return (
            '<button type="button" class="srkr-tool' + (tool.id === "info:help" ? " is-urgent" : "") +
            '" data-tool="' + tool.id + '">' +
            '<span class="srkr-tool-icon" aria-hidden="true">' + tool.icon + "</span>" +
            '<span class="srkr-tool-text"><b>' + escapeText(tool.label) + "</b>" +
            "<small>" + escapeText(tool.desc) + "</small></span></button>"
        );
    }

    function runTool(id) {
        var tool = TOOLS.find(function (t) { return t.id === id; });
        if (!tool) return;
        rememberTool(id);

        if (tool.info) {
            window.SRKRCampusInfo.open(tool.info);
        } else if (tool.feature) {
            window.SRKRFeatures.open(tool.id);
        } else {
            switch (tool.id) {
                case "faculty": clickIfExists(".faculty-finder-button"); break;
                case "quick": clickIfExists(".quick-facilities-button"); break;
                case "feedback": clickIfExists(".srkr-feedback-trigger"); break;
                case "developer": clickIfExists("#developerProfileButton"); break;
                case "manual": openManual(); break;
                case "intro": location.href = "./?intro=1"; break;
                case "events": window.location.href = "events/"; break;
                case "ask-ai": window.SRKRAsk.open(); break;
            }
        }
        window.setTimeout(renderTools, 300);
    }

    function buildToolsView() {
        toolsView = document.createElement("section");
        toolsView.id = "srkrToolsView";
        toolsView.className = "srkr-tools-view";
        toolsView.setAttribute("aria-label", "Tools");

        toolsView.innerHTML =
            '<div class="srkr-tools-card">' +
            '<div class="srkr-tools-top">' +
            '<span class="srkr-tools-eyebrow">SRKR GO • TOOLS</span>' +
            "<h2>What do you need?</h2>" +
            '<label class="srkr-tools-search">' +
            '<span aria-hidden="true">🔍</span>' +
            '<input id="srkrToolsSearch" type="search" autocomplete="off" enterkeyhint="search" ' +
            'placeholder="Search: library, bus, washroom…" aria-label="Search tools">' +
            "</label>" +
            '<div class="srkr-tools-chips" role="tablist" aria-label="Tool groups">' +
            GROUPS.map(function (g) {
                return '<button type="button" role="tab" class="srkr-tools-chip" data-group="' + g.id + '">' + g.label + "</button>";
            }).join("") +
            "</div></div>" +
            '<div id="srkrToolsBody"></div>' +
            '<p class="srkr-tools-empty" hidden>No tool matches that. Try the search box on the Home tab for places and faculty.</p>' +
            '<div id="srkrToolsFeatureSlot" hidden></div>' +
            "</div>";

        var main = document.querySelector("main");

        if (main) {
            main.insertAdjacentElement("afterend", toolsView);
        } else {
            document.body.appendChild(toolsView);
        }

        toolsView.addEventListener("click", function (event) {
            var chip = event.target.closest("[data-group]");
            if (chip) {
                toolFilter = chip.dataset.group;
                renderTools();
                return;
            }
            var button = event.target.closest("[data-tool]");
            if (button) runTool(button.dataset.tool);
        });

        var search = toolsView.querySelector("#srkrToolsSearch");
        search.addEventListener("input", renderTools);
        search.addEventListener("keydown", function (event) {
            if (event.key === "Enter") {
                /* Without this the Enter also "clicks" the first button of the sheet it opens */
                event.preventDefault();
                var first = toolsView.querySelector("#srkrToolsBody [data-tool]");
                if (first) {
                    search.blur();
                    runTool(first.dataset.tool);
                }
            }
        });

        renderTools();
        adoptFeatureLauncher();
    }

    function renderTools() {
        if (!toolsView) return;
        var body = toolsView.querySelector("#srkrToolsBody");
        var query = toolsView.querySelector("#srkrToolsSearch").value.trim().toLowerCase();
        var words = query.split(/\s+/).filter(Boolean);
        var tools = TOOLS.filter(toolAvailable);

        toolsView.querySelectorAll("[data-group]").forEach(function (chip) {
            var on = chip.dataset.group === toolFilter && !query;
            chip.classList.toggle("is-active", on);
            chip.setAttribute("aria-selected", on ? "true" : "false");
        });

        var html = "";

        if (query) {
            /* Search runs over every group */
            var hits = tools.filter(function (t) {
                var tr = window.SRKRi18n ? window.SRKRi18n.tr : function () { return ""; };
                var text = (t.label + " " + t.desc + " " + (t.keys || "") + " " + tr(t.label) + " " + tr(t.desc)).toLowerCase();
                return words.every(function (w) { return text.indexOf(w) !== -1; });
            });
            if (hits.length) {
                html = '<h3 class="srkr-tools-heading">' + hits.length + " result" + (hits.length === 1 ? "" : "s") + "</h3>" +
                    '<div class="srkr-tools-list">' + hits.map(tileHTML).join("") + "</div>";
            }
            toolsView.querySelector(".srkr-tools-empty").hidden = hits.length > 0;
            body.innerHTML = html;
            return;
        }
        toolsView.querySelector(".srkr-tools-empty").hidden = true;

        if (toolFilter === "all" && window.SRKRCampusInfo) {
            html += '<button type="button" class="srkr-tools-sos" data-tool="info:help">' +
                '<span aria-hidden="true">🆘</span><span><b>Need help now?</b>' +
                "<small>Anti-ragging · Women helpline · Grievances</small></span><i>Call →</i></button>";
        }

        if (toolFilter === "all") {
            var recent = readRecentTools()
                .map(function (id) { return tools.find(function (t) { return t.id === id; }); })
                .filter(Boolean);
            if (recent.length) {
                html += '<h3 class="srkr-tools-heading">Recently used</h3>' +
                    '<div class="srkr-tools-list is-recent">' + recent.map(tileHTML).join("") + "</div>";
            }
        }

        ["find", "info", "mine", "help"].forEach(function (group) {
            if (toolFilter !== "all" && toolFilter !== group) return;
            var list = tools.filter(function (t) {
                return t.group === group && !(toolFilter === "all" && t.id === "info:help" && window.SRKRCampusInfo);
            });
            if (!list.length) return;
            html += '<h3 class="srkr-tools-heading">' + GROUP_TITLES[group] + "</h3>" +
                '<div class="srkr-tools-list">' + list.map(tileHTML).join("") + "</div>";
        });

        body.innerHTML = html;
    }

    /* Move the existing 9-feature launcher into Tools. */
    function adoptFeatureLauncher() {
        var slot = document.getElementById("srkrToolsFeatureSlot");
        var launcher = document.getElementById("srkrFeatureLauncher");

        if (slot && launcher && launcher.parentElement !== slot) {
            slot.appendChild(launcher);
        }
    }

    /* ---------- cooperation with existing features ---------- */

    function wireEvents() {
        /* Manual open / close */
        document.addEventListener("srkr:popup-opened", function (event) {
            if (event.detail && event.detail.popupId === "manual") {
                manualOpen = true;
                render();
            }
        });

        document.addEventListener("srkr:popup-closed", function (event) {
            if (event.detail && event.detail.popupId === "manual") {
                manualOpen = false;
                render();
            }
        });

        /* Feature panels */
        document.addEventListener("srkr:feature-opened", function (event) {
            alertsOpen = Boolean(
                event.detail && event.detail.featureId === "alerts"
            );

            featureSnapshot = { destination: readActiveDestination() };

            render();
        });

        document.addEventListener("srkr:feature-closed", function () {
            alertsOpen = false;
            render();

            /*
             * If a feature started a route, return to the map.
             * Checked after the closing code finishes.
             */
            window.setTimeout(function () {
                if (
                    currentView !== "home" &&
                    featureSnapshot &&
                    (
                        navigationIsPending() ||
                        readActiveDestination() !== featureSnapshot.destination
                    )
                ) {
                    setView("home");
                }

                featureSnapshot = null;
            }, 0);
        });

        /* Navigation started from the main flow */
        document.addEventListener(
            "srkr:destination-changed",
            function (event) {
                if (
                    event.detail &&
                    event.detail.destinationId &&
                    currentView !== "home"
                ) {
                    setView("home");
                }
            }
        );

        /*
         * Faculty "Show on Map" / "Navigate" and Quick Facilities options
         * need the map visible before they run.
         */
        document.addEventListener(
            "click",
            function (event) {
                if (currentView === "home") return;

                var target =
                    event.target instanceof Element ? event.target : null;

                if (
                    target &&
                    target.closest(
                        ".faculty-map-button, .faculty-route-button, .quick-facility-option"
                    )
                ) {
                    setView("home");
                }
            },
            true
        );
    }

    /* ---------- public API ---------- */

    window.SRKRTabs = {
        current: function () {
            return currentView;
        },
        show: setView,
        openTool: runTool
    };

    /* ---------- start ---------- */

    function init() {
        buildBar();
        buildToolsView();
        wireEvents();

        document.body.setAttribute("data-srkr-tab", "home");
        render();

        /* Safety net if the launcher was created late. */
        window.addEventListener("load", adoptFeatureLauncher);
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init, { once: true });
    } else {
        init();
    }

})();