/* =========================================================
   SRKR GO — DEPTH  (the "unreal parallax" layer)
   ---------------------------------------------------------
   1. A background world behind the page, in four depths:
      aurora glows, a perspective grid floor, a campus skyline
      and floating shapes. Each depth moves at its own speed
      with scrolling, the mouse and phone tilt.
   2. Cards tilt toward the mouse or finger, lift and catch a
      moving light sheen.
   3. Cards rise out of the page in 3D as they scroll into view.
   4. The map frame gets a moving shadow and rim. The map itself
      is never moved or transformed, so taps stay exact.

   Off for "reduce motion" and when the footer's Motion switch is
   off; lighter on slow phones; paused while navigating and when
   the tab is hidden. Input comes from parallax.js
   (window.srkrParallax, smoothed -1..1).
   Styles: srkr-depth.css
========================================================= */
(function () {
    "use strict";

    var root = document.documentElement;
    var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    var finePointer = window.matchMedia("(pointer: fine)");
    var coarsePointer = window.matchMedia("(pointer: coarse)");
    /* Phones: tilting moves the world much more, like a window into 3D space. */
    function gain() { return coarsePointer.matches ? (lite ? 1.4 : 2) : 1; }
    var lite = (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 3 ||
        !!(navigator.connection && navigator.connection.saveData);

    var CARDS = [
        ".srkr-dash-hero", ".srkr-dash-stat", ".srkr-dash-actions button",
        ".srkr-tool", ".ci-action", ".srkr-ask-suggestions button", ".srkr-ask-go button",
        ".srkr-feature-card", ".srkr-tools-chip", ".user-stat",
        ".footer-social-link", ".srkr-event-place", ".srkr-manual-button"
    ].join(",");
    /* Whole sections that curve away in 3D as they scroll past the middle of
       the screen. Never the card that holds the map: the map stays flat. */
    var SECTIONS = [".college-header", ".srkr-dash", ".user-counter", ".footer-content", ".srkr-foot-col"].join(",");
    var REVEAL = [
        ".srkr-dash-hero", ".srkr-dash-stat", ".srkr-tool", ".srkr-foot-col", ".user-counter",
        ".srkr-feature-card", ".srkr-manual-section"
    ].join(",");

    function motionOn() {
        var userOn = true;
        try { userOn = localStorage.getItem("srkrParallax") !== "off"; } catch (e) { /* private mode */ }
        return userOn && !reduceMotion.matches;
    }

    function navigating() {
        return !!document.querySelector(".srkr-navigation-panel.visible");
    }

    /* ---------- 1. Background world ---------- */
    var world = null;
    var layers = [];

    /* Floating shapes for one screen height; the layer holds them twice
       (0-100vh and 100-200vh) so scrolling can wrap without a jump. */
    var SHAPES = [
        ["ring", 8, 14, 46], ["pin", 84, 10, 26], ["diamond", 70, 34, 18], ["plus", 18, 46, 16],
        ["ring", 90, 58, 30], ["pin", 30, 74, 20], ["diamond", 12, 88, 22], ["ring", 56, 82, 60],
        ["plus", 62, 18, 14], ["pin", 46, 40, 16], ["diamond", 94, 86, 14], ["plus", 38, 94, 12]
    ];

    function shapeHtml(list, offset) {
        return list.map(function (s) {
            return '<i class="dw-shape dw-' + s[0] + '" style="left:' + s[1] + "%;top:" + (s[2] + offset) +
                "vh;--s:" + s[3] + "px;--d:" + (6 + (s[1] % 7)) + 's"></i>';
        }).join("");
    }

    function skyline() {
        /* Original, simple block outlines of a campus: not any real building. */
        var blocks = [
            [0, 70], [60, 110], [150, 80], [215, 150], [300, 95], [370, 130], [450, 70], [505, 175],
            [585, 105], [660, 140], [745, 85], [810, 120], [890, 160], [975, 90], [1040, 125], [1120, 75]
        ];
        var rects = blocks.map(function (b, i) {
            var w = (blocks[i + 1] ? blocks[i + 1][0] : 1200) - b[0] - 8;
            return '<rect x="' + b[0] + '" y="' + (200 - b[1]) + '" width="' + w + '" height="' + b[1] + '" rx="3"/>' +
                '<rect class="dw-win" x="' + b[0] + '" y="' + (200 - b[1]) + '" width="' + w + '" height="' + b[1] + '"/>';
        }).join("");
        return '<svg viewBox="0 0 1200 200" preserveAspectRatio="xMidYMax slice" focusable="false">' +
            '<defs><pattern id="dwWin" width="18" height="22" patternUnits="userSpaceOnUse">' +
            '<rect x="5" y="6" width="7" height="9" rx="1.5"/></pattern></defs>' + rects +
            '<rect x="0" y="198" width="1200" height="2"/></svg>';
    }

    function buildWorld() {
        world = document.createElement("div");
        world.id = "srkrDepthWorld";
        world.setAttribute("aria-hidden", "true");
        var mid = lite ? SHAPES.slice(0, 5) : SHAPES.slice(0, 8);
        var near = lite ? [] : SHAPES.slice(8);
        world.innerHTML =
            '<div class="dw-layer dw-aurora" data-x="10" data-y="8" data-scroll="0.02"><i></i><i></i><i></i></div>' +
            '<div class="dw-spot"></div>' +
            '<div class="dw-layer dw-floor" data-x="14" data-y="6" data-scroll="0"><div class="dw-grid"></div></div>' +
            '<div class="dw-layer dw-skyline" data-x="22" data-y="10" data-scroll="-0.04">' + skyline() + "</div>" +
            '<div class="dw-layer dw-float dw-mid" data-x="40" data-y="26" data-scroll="0.35" data-wrap="1">' +
                shapeHtml(mid, 0) + shapeHtml(mid, 100) + "</div>" +
            (near.length
                ? '<div class="dw-layer dw-float dw-near" data-x="70" data-y="44" data-scroll="0.7" data-wrap="1">' +
                    shapeHtml(near, 0) + shapeHtml(near, 100) + "</div>"
                : "");
        document.body.insertBefore(world, document.body.firstChild);
        layers = Array.prototype.map.call(world.querySelectorAll(".dw-layer"), function (el) {
            return {
                el: el,
                x: parseFloat(el.dataset.x),
                y: parseFloat(el.dataset.y),
                scroll: parseFloat(el.dataset.scroll),
                wrap: el.dataset.wrap === "1"
            };
        });
        grid = world.querySelector(".dw-grid");
        spot = world.querySelector(".dw-spot");
    }

    /* ---------- the motion loop: runs only while something moves ---------- */
    var grid = null;
    var spot = null;
    var sections = [];
    /* Where the glow should be: the finger or mouse, else follows tilt. */
    var aimAt = null;
    var spotPos = { x: 0.5, y: 0.35 };
    var smooth = { x: 0, y: 0, s: window.scrollY || 0 };
    var raf = 0;
    var still = 0;
    var active = false;

    function frame() {
        raf = 0;
        if (!active || document.hidden || navigating()) { rest(); return; }
        /* The intro or the manual covers the page: nothing here needs to
           move until it closes. */
        if (covered()) { rest(); return; }
        watchSpeed();

        var input = window.srkrParallax || { x: 0, y: 0 };
        var targetS = window.scrollY || 0;
        var dx = input.x - smooth.x;
        var dy = input.y - smooth.y;
        var ds = targetS - smooth.s;
        smooth.x += dx * 0.12;
        smooth.y += dy * 0.12;
        smooth.s += ds * 0.18;

        /* Only the map frame reads the tilt. Setting it on <html> made the browser
           restyle the whole page on every frame. */
        if (!mapBox || !mapBox.isConnected) mapBox = document.querySelector(".map-container");
        if (mapBox) {
            mapBox.style.setProperty("--px", smooth.x.toFixed(2));
            mapBox.style.setProperty("--py", smooth.y.toFixed(2));
        }

        var vh = window.innerHeight;
        /* Section positions come from a cache: reading them live after writing
           transforms forced a layout on every frame. */
        if (Date.now() - placesAt > 1500) measureSections();
        var scrollNow = window.scrollY || 0;
        var g = gain();
        layers.forEach(function (l) {
            var y = l.y * g * smooth.y - smooth.s * l.scroll;
            if (l.wrap) y = -((((-y) % vh) + vh) % vh); // keep inside the doubled layer
            l.el.style.transform = "translate3d(" + (l.x * g * smooth.x).toFixed(1) + "px," + y.toFixed(1) + "px,0)";
        });

        /* Warp: a fast scroll speeds the starfield up into light streaks (script.js). */
        window.srkrWarp = 1 + Math.min(Math.abs(ds) / 5, lite ? 10 : 30);
        /* Flying over the floor: the grid slides one cell at a time. */
        /* The glow drifts after the pointer (or the tilt on phones). */
        var goalX = aimAt ? aimAt.x : 0.5 + input.x * 0.35;
        var goalY = aimAt ? aimAt.y : 0.35 + input.y * 0.25;
        var dsx = goalX - spotPos.x;
        var dsy = goalY - spotPos.y;
        spotPos.x += dsx * 0.1;
        spotPos.y += dsy * 0.1;
        if (spot) spot.style.transform = "translate3d(" + (spotPos.x * window.innerWidth).toFixed(0) + "px," +
            (spotPos.y * vh).toFixed(0) + "px,0)";

        /* Sections bend away from the middle of the screen, like pages on a drum. */
        var mid = vh / 2;
        sections.forEach(function (el, i) {
            var place = places[i];
            if (!place) return;
            var top = place.top - scrollNow;
            if (top + place.height < -100 || top > vh + 100) return;
            /* A section taller than the screen would tilt as one slab: keep it flat. */
            if (place.height > vh * 0.9) { el.style.transform = ""; return; }
            var d = Math.max(-1, Math.min(1, (top + place.height / 2 - mid) / vh));
            var tilt = lite ? 0 : d * -7 + smooth.y * -1.5;
            var turn = lite ? 0 : smooth.x * 1.6;
            el.style.transform = "perspective(1400px) rotateX(" + tilt.toFixed(2) + "deg) rotateY(" + turn.toFixed(2) +
                "deg) translate3d(0," + (d * 18).toFixed(1) + "px,0) scale(" + (1 - Math.abs(d) * 0.03).toFixed(3) + ")";
        });

        if (Math.abs(dsx) + Math.abs(dsy) > 0.002) still = 0;
        if (grid) grid.style.transform = "translate3d(0," + ((smooth.s * 0.5) % 60).toFixed(1) + "px,0)";

        if (Math.abs(dx) + Math.abs(dy) < 0.002 && Math.abs(ds) < 0.5 &&
            Math.abs(dsx) + Math.abs(dsy) < 0.002) still++;
        else still = 0;
        if (still < 20) raf = requestAnimationFrame(frame);
        else window.srkrWarp = 1;
    }

    function covered() {
        return !!document.getElementById("srkrWelcome") ||
            document.body.classList.contains("srkr-manual-open");
    }

    function wake() {
        still = 0;
        if (!raf && active) raf = requestAnimationFrame(frame);
    }

    function rest() {
        window.srkrWarp = 1;
        sections.forEach(function (el) { el.style.transform = ""; });
        if (mapBox) {
            mapBox.style.setProperty("--px", "0");
            mapBox.style.setProperty("--py", "0");
        }
    }

    var mapBox = null;
    var places = [];
    var placesAt = 0;

    /* Where each section sits on the page, ignoring transforms (offsetTop does). */
    function measureSections() {
        places = sections.map(function (el) {
            var top = 0;
            for (var node = el; node; node = node.offsetParent) top += node.offsetTop;
            return { top: top, height: el.offsetHeight };
        });
        placesAt = Date.now();
    }

    /* If this phone can't keep up (frames take over 26 ms), switch to the
       lighter version by itself. */
    var frameTimes = [];
    var lastFrameAt = 0;
    function watchSpeed() {
        var now = performance.now();
        if (lastFrameAt && now - lastFrameAt < 200) frameTimes.push(now - lastFrameAt);
        lastFrameAt = now;
        if (lite || frameTimes.length < 90) return;
        var sorted = frameTimes.slice().sort(function (a, b) { return a - b; });
        frameTimes = [];
        if (sorted[Math.floor(sorted.length / 2)] > 26) {
            lite = true;
            root.classList.add("srkr-depth-lite");
        }
    }

    /* ---------- 2. Card tilt and sheen ---------- */
    function prepareCard(card) {
        if (card.__srkrDepth) return;
        card.__srkrDepth = true;
        card.classList.add("srkr-depth-card");
        if (!card.querySelector(":scope > .srkr-depth-sheen")) {
            var sheen = document.createElement("span");
            sheen.className = "srkr-depth-sheen";
            sheen.setAttribute("aria-hidden", "true");
            card.appendChild(sheen);
        }
    }

    function aim(card, event) {
        var r = card.getBoundingClientRect();
        var x = (event.clientX - r.left) / r.width;
        var y = (event.clientY - r.top) / r.height;
        card.style.setProperty("--cx", (x * 2 - 1).toFixed(3));
        card.style.setProperty("--cy", (y * 2 - 1).toFixed(3));
        card.style.setProperty("--mx", (x * 100).toFixed(1) + "%");
        card.style.setProperty("--my", (y * 100).toFixed(1) + "%");
    }

    function release(card) {
        card.classList.remove("is-aimed", "is-pressed");
        card.style.setProperty("--cx", "0");
        card.style.setProperty("--cy", "0");
    }

    var hovered = null;

    document.addEventListener("pointermove", function (event) {
        if (!active) return;
        aimAt = { x: event.clientX / window.innerWidth, y: event.clientY / window.innerHeight };
        if (event.pointerType !== "mouse") return;
        var card = event.target.closest && event.target.closest(".srkr-depth-card");
        if (hovered && hovered !== card) release(hovered);
        hovered = card;
        if (!card) return;
        card.classList.add("is-aimed");
        aim(card, event);
    }, { passive: true });

    document.addEventListener("pointerdown", function (event) {
        if (!active) return;
        var card = event.target.closest && event.target.closest(".srkr-depth-card");
        if (!card) return;
        aim(card, event);
        card.classList.add("is-pressed");
        if (event.pointerType !== "mouse") {
            var end = function () {
                release(card);
                document.removeEventListener("pointerup", end);
                document.removeEventListener("pointercancel", end);
            };
            document.addEventListener("pointerup", end);
            document.addEventListener("pointercancel", end);
        }
    }, { passive: true });

    document.addEventListener("pointerup", function () {
        if (hovered) hovered.classList.remove("is-pressed");
    }, { passive: true });

    /* ---------- Taps send out a glowing ripple and a few sparks ---------- */
    var fx = null;

    function ripple(x, y) {
        if (!fx) {
            fx = document.createElement("div");
            fx.id = "srkrDepthFx";
            fx.setAttribute("aria-hidden", "true");
            document.body.appendChild(fx);
        }
        if (fx.childElementCount > 6) return; // a burst of taps: don't pile up
        var burst = document.createElement("div");
        burst.className = "dfx-burst";
        burst.style.left = x + "px";
        burst.style.top = y + "px";
        var html = "<i class=\"dfx-ring\"></i>";
        var sparks = lite ? 4 : 8;
        for (var i = 0; i < sparks; i++) {
            var angle = (360 / sparks) * i + Math.random() * 30;
            var dist = 26 + Math.random() * 30;
            html += "<i class=\"dfx-spark\" style=\"--a:" + angle.toFixed(0) + "deg;--r:" + dist.toFixed(0) +
                "px;--c:var(--glow-" + (1 + (i % 3)) + ")\"></i>";
        }
        burst.innerHTML = html;
        fx.appendChild(burst);
        setTimeout(function () { burst.remove(); }, 750);
    }

    document.addEventListener("pointerdown", function (event) {
        if (!active || navigating() || event.button > 0) return;
        ripple(event.clientX, event.clientY);
    }, { passive: true });

    /* ---------- 3. Rise into view ---------- */
    var revealer = "IntersectionObserver" in window ? new IntersectionObserver(function (entries) {
        var batch = 0;
        entries.forEach(function (entry) {
            if (!entry.isIntersecting) return;
            var el = entry.target;
            el.style.setProperty("--reveal-delay", Math.min(batch++, 8) * 45 + "ms");
            el.classList.add("is-revealed");
            revealer.unobserve(el);
        });
    }, { rootMargin: "0px 0px -6% 0px", threshold: 0.08 }) : null;

    function prepareReveal(el) {
        if (el.__srkrReveal || !revealer) return;
        el.__srkrReveal = true;
        /* Only things below the screen rise in; what you see first is there at once. */
        var r = el.getBoundingClientRect();
        if (r.top < window.innerHeight && r.bottom > 0 && r.height > 0) return;
        el.classList.add("srkr-depth-reveal");
        revealer.observe(el);
    }

    function scan() {
        if (!active) return;
        sections = Array.prototype.filter.call(document.querySelectorAll(SECTIONS), function (el) {
            return !el.querySelector("#map");
        });
        sections.forEach(function (el) { el.classList.add("srkr-depth-section"); });
        document.querySelectorAll(CARDS).forEach(prepareCard);
        document.querySelectorAll(REVEAL).forEach(prepareReveal);
    }

    /* New cards appear as panels open; look for them at most twice a second. */
    var scanQueued = false;
    function queueScan() {
        if (scanQueued) return;
        scanQueued = true;
        setTimeout(function () { scanQueued = false; scan(); placesAt = 0; }, 500);
    }

    /* ---------- on / off ---------- */
    function update() {
        var on = motionOn();
        if (on === active) return;
        active = on;
        root.classList.toggle("srkr-depth-on", on);
        root.classList.toggle("srkr-depth-lite", on && lite);
        if (on) {
            if (!world) buildWorld();
            scan();
            wake();
        } else {
            rest();
            /* Show anything that was waiting to rise in. */
            document.querySelectorAll(".srkr-depth-reveal").forEach(function (el) { el.classList.add("is-revealed"); });
            layers.forEach(function (l) { l.el.style.transform = ""; });
            sections.forEach(function (el) { el.style.transform = ""; });
        }
    }

    function start() {
        update();
        window.addEventListener("scroll", wake, { passive: true });
        window.addEventListener("pointermove", wake, { passive: true });
        window.addEventListener("deviceorientation", wake, { passive: true });
        window.addEventListener("resize", wake, { passive: true });
        document.addEventListener("visibilitychange", wake);
        document.addEventListener("srkr:popup-closed", wake);
        if (reduceMotion.addEventListener) reduceMotion.addEventListener("change", update);
        /* The footer's "Motion: On/Off" switch (parallax.js) */
        document.addEventListener("click", function (event) {
            if (event.target.closest && event.target.closest(".px-toggle")) setTimeout(update, 0);
        });
        new MutationObserver(queueScan).observe(document.body, { childList: true, subtree: true });
    }

    window.SRKRDepth = Object.freeze({ isOn: function () { return active; }, isLite: function () { return lite; } });

    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
    else start();
})();
