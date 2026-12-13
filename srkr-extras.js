/* =========================================================
   SRKR Go — extras
   1. Share a place   (button under the selected destination)
   2. Walking time    (≈ N min walk in search and Explore)
   3. ?tool=<id>      (home-screen shortcuts / deep links)
   Normal mode only: NIC and event modes have their own UI.
========================================================= */
(function () {
    "use strict";

    if (window.SRKR_NIC_MODE || window.SRKR_EVENT_MODE) return;
    if (typeof campusLocations === "undefined") return;

    var params = new URLSearchParams(window.location.search);
    var WALK_M_PER_MIN = 75;   /* about 1.25 m/s, a relaxed campus pace */

    function t(key, fallback) {
        return window.SRKRi18n ? window.SRKRi18n.t(key, fallback) : fallback;
    }

    function toast(msg, tone) {
        if (window.SRKRLoaders && window.SRKRLoaders.toast) window.SRKRLoaders.toast(msg, { tone: tone || "success" });
    }

    function cleanName(id) {
        var loc = campusLocations[id];
        return loc ? String(loc.name || id).replace(/^[^\p{L}\p{N}]+/u, "").trim() : id;
    }

    /* =====================================================
       1. SHARE A PLACE
    ===================================================== */
    function shareUrl(id) {
        return window.location.origin + window.location.pathname + "?go=" + encodeURIComponent(id);
    }

    function sharePlace(id, button) {
        var name = cleanName(id);
        var url = shareUrl(id);
        var text = t("share.text", "Meet me at {place} — open SRKR Go to walk there:").replace("{place}", name);

        if (navigator.share) {
            navigator.share({ title: name + " · SRKR Go", text: text, url: url }).catch(function () { /* cancelled */ });
            return;
        }
        var done = function () {
            toast(t("share.copied", "Link copied — paste it in WhatsApp or anywhere."));
            if (button) {
                button.classList.add("is-done");
                setTimeout(function () { button.classList.remove("is-done"); }, 1800);
            }
        };
        if (navigator.clipboard && window.isSecureContext) {
            navigator.clipboard.writeText(text + " " + url).then(done, function () { window.prompt("Copy this link:", url); });
        } else {
            window.prompt("Copy this link:", url);
        }
    }

    function addShareButton() {
        var info = document.getElementById("locationInfo");
        if (!info) return;
        var nav = info.querySelector(".srkr-destination-navigation");
        var go = nav && nav.querySelector("[data-destination-id]");
        if (!go) return;
        var id = go.getAttribute("data-destination-id");
        var existing = info.querySelector(".srkr-share-place");
        if (existing && existing.dataset.id === id) return;
        if (existing) existing.remove();

        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "srkr-share-place";
        btn.dataset.id = id;
        btn.setAttribute("aria-label", "Share a link to " + cleanName(id));
        btn.innerHTML = '<span aria-hidden="true">🔗</span> <span data-i18n="share.button">' +
            t("share.button", "Share this place") + "</span>";
        btn.addEventListener("click", function () { sharePlace(id, btn); });
        nav.insertAdjacentElement("afterend", btn);
    }

    /* =====================================================
       2. WALKING TIME
    ===================================================== */
    var nameToId = null;

    function norm(s) {
        return String(s || "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
    }

    function buildNameIndex() {
        nameToId = {};
        Object.keys(campusLocations).forEach(function (id) {
            var loc = campusLocations[id];
            [loc.name, loc.shortName, loc.title].forEach(function (n) {
                if (n && !nameToId[norm(n)]) nameToId[norm(n)] = id;
            });
        });
    }

    function startPoint() {
        if (Array.isArray(window.currentUserPosition || null)) return window.currentUserPosition;
        try {
            if (typeof currentUserPosition !== "undefined" && currentUserPosition) return currentUserPosition;
        } catch (e) { /* not defined */ }
        return null;
    }

    function toLatLng(p) {
        if (!p) return null;
        if (Array.isArray(p)) return [p[0], p[1]];
        if (typeof p.lat === "number") return [p.lat, p.lng];
        if (typeof p.latitude === "number") return [p.latitude, p.longitude];
        return null;
    }

    var cache = { key: "", minutes: {} };

    function walkMinutes(id) {
        var from = toLatLng(startPoint());
        var loc = campusLocations[id];
        if (!from || !loc || typeof getDestinationPosition !== "function" || typeof distanceBetween !== "function") return null;
        var key = from[0].toFixed(4) + "," + from[1].toFixed(4);
        if (cache.key !== key) cache = { key: key, minutes: {} };
        if (id in cache.minutes) return cache.minutes[id];

        var to = getDestinationPosition(loc);
        if (!to) return (cache.minutes[id] = null);
        var straight = distanceBetween(from, to);
        var mins = null;
        /* Off campus (far away) → walking time is not useful */
        if (straight < 1500) {
            var metres = straight * 1.3;
            try {
                if (typeof findShortestRoadPath === "function" && typeof calculatePolylineDistance === "function") {
                    var r = findShortestRoadPath(from, to);
                    if (r && Array.isArray(r.path) && r.path.length > 1) {
                        var road = calculatePolylineDistance(r.path);
                        if (road > 0 && road < straight * 4) metres = road;
                    }
                }
            } catch (e) { /* fall back to the estimate */ }
            mins = Math.max(1, Math.round(metres / WALK_M_PER_MIN));
        }
        return (cache.minutes[id] = mins);
    }

    function walkLabel(mins) {
        return mins < 2 ? t("walk.here", "≈ 1 min walk") : t("walk.min", "≈ {n} min walk").replace("{n}", mins);
    }

    function badge(mins) {
        var b = document.createElement("span");
        b.className = "srkr-walk-time";
        b.textContent = walkLabel(mins);
        return b;
    }

    function idForText(name, subtitle) {
        if (!nameToId) buildNameIndex();
        var id = nameToId[norm(name)];
        if (!id && subtitle) id = nameToId[norm(String(subtitle).split("•")[0])];
        return id || null;
    }

    function decorateSuggestions() {
        document.querySelectorAll("#searchSuggestions .search-suggestion").forEach(function (row) {
            if (row.querySelector(".srkr-walk-time")) return;
            var n = row.querySelector(".suggestion-name");
            var s = row.querySelector(".suggestion-subtitle");
            if (!n) return;
            var id = idForText(n.textContent, s && s.textContent);
            var m = id && walkMinutes(id);
            if (m) (s || n).appendChild(badge(m));
        });
    }

    function decorateExplore() {
        document.querySelectorAll(".srkr-feature-list-item").forEach(function (row) {
            if (row.querySelector(".srkr-walk-time")) return;
            var n = row.querySelector(".srkr-feature-list-name");
            var meta = row.querySelector(".srkr-feature-list-meta");
            if (!n || !meta) return;
            var id = idForText(n.textContent);
            var m = id && walkMinutes(id);
            if (m) meta.appendChild(badge(m));
        });
    }

    var queued = false;
    function schedule() {
        if (queued) return;
        queued = true;
        requestAnimationFrame(function () {
            queued = false;
            addShareButton();
            decorateSuggestions();
            decorateExplore();
        });
    }

    /* =====================================================
       3. ?tool= deep links and skipping the intro for links
    ===================================================== */
    function handleDeepLinks() {
        var tool = params.get("tool");
        if (params.get("go") || params.get("info") || tool) {
            var welcome = document.getElementById("srkrWelcome");
            if (welcome) welcome.remove();
        }
        if (!tool) return;
        var tries = 0;
        (function attempt() {
            tries += 1;
            if (!window.SRKRTabs || !window.SRKRTabs.openTool || (tool === "faculty" && !document.querySelector(".faculty-finder-button"))) {
                if (tries < 40) setTimeout(attempt, 250);
                return;
            }
            if (tool !== "faculty" && tool !== "quick") window.SRKRTabs.show("tools");
            window.SRKRTabs.openTool(tool);
            params.delete("tool");
            var q = params.toString();
            history.replaceState(history.state, "", window.location.pathname + (q ? "?" + q : "") + window.location.hash);
        })();
    }

    function init() {
        document.addEventListener("srkr:lang", function () {
            document.querySelectorAll(".srkr-walk-time").forEach(function (b) { b.remove(); });
            schedule();
        });
        new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true });
        schedule();
        handleDeepLinks();
    }

    window.SRKRExtras = { sharePlace: sharePlace, walkMinutes: walkMinutes };

    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init, { once: true });
    else init();
})();
