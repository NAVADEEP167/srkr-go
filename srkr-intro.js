/* =========================================================
   SRKR GO — INTRO TRAILER
   ---------------------------------------------------------
   The welcome intro is a scroll-driven trailer of SRKR Go:
     00 title · 01 live navigation · 02 smart search
     03 campus info · 04 events · 05 everyday features · 06 start
   • Scroll (or swipe) through it: every scene has depth layers
     that move at different speeds (--p = scene position).
   • "Watch the trailer" plays it by itself, a scene every few
     seconds; touching, scrolling or a key press pauses it.
   • Behind the scenes a camera flies over SRKR's real campus plan
     (.tr-flight): scroll moves it from stop to stop, a route draws
     itself and standing pins drift at a different depth to the map.
   • Mouse / phone-tilt parallax of the background is in parallax.js.
   • Start / Skip / Manual keep the onboarding flow in index.html.
   Styles: srkr-intro.css
========================================================= */
(function () {
    "use strict";

    var intro = document.getElementById("srkrWelcome");
    var scroller = document.getElementById("srkrIntroScroll");
    var progress = document.getElementById("srkrIntroProgress");
    var skipButton = document.getElementById("srkrSkipIntro");
    var startButton = document.getElementById("srkrStartButton");
    if (!intro || !scroller || !progress || !skipButton || !startButton) return;

    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    var scenes = Array.prototype.slice.call(scroller.querySelectorAll("[data-intro-scene]"));
    var dotsNav = intro.querySelector(".tr-dots");
    var playToggle = intro.querySelector(".tr-play-toggle");
    var live = intro.querySelector(".tr-sr");
    var SCENE_MS = 5200;
    var current = 0;
    var introReady = false;

    function alive() { return intro.isConnected && !intro.classList.contains("is-closing"); }
    function behavior() { return reduce.matches ? "auto" : "smooth"; }

    /* ---------- go to a scene ---------- */
    function goTo(index) {
        var scene = scenes[Math.max(0, Math.min(scenes.length - 1, index))];
        if (scene) scroller.scrollTo({ top: scene.offsetTop, behavior: behavior() });
    }


    /* =====================================================
       CAMPUS FLIGHT — camera keyframes, one per scene
       x / y in plan units, z = zoom (1 = whole campus), t = tilt°
    ===================================================== */
    var flight = intro.querySelector(".tr-flight");
    var cam = flight && flight.querySelector(".tr-fl-cam");
    var mapSvg = cam && cam.querySelector(".tr-fl-map");
    var routeEl = cam && cam.querySelector(".tr-fl-route");
    var youEl = cam && cam.querySelector(".tr-fl-you");
    var numeral = flight && flight.querySelector(".tr-fl-numeral");
    /* The route and the "you" dot change on every scroll frame. In their own
       small SVG layer on top of the map, only they repaint, not the whole plan. */
    if (mapSvg && routeEl) {
        var routeSvg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        routeSvg.setAttribute("class", "tr-fl-routes");
        routeSvg.setAttribute("width", mapSvg.getAttribute("width"));
        routeSvg.setAttribute("height", mapSvg.getAttribute("height"));
        routeSvg.setAttribute("viewBox", mapSvg.getAttribute("viewBox"));
        routeSvg.setAttribute("focusable", "false");
        ["tr-fl-route-base", "tr-fl-route", "tr-fl-you"].forEach(function (cls) {
            var node = mapSvg.querySelector("." + cls);
            if (node) routeSvg.appendChild(node);
        });
        mapSvg.parentNode.insertBefore(routeSvg, mapSvg.nextSibling);
    }
    var routeLen = 0;
    try { routeLen = routeEl ? routeEl.getTotalLength() : 0; } catch (e) { routeLen = 0; }
    var KEYS = [
        { x: 560, y: 1180, z: 1.05, t: 52 },   /* 00 welcome: whole campus */
        { x: 320, y: 1800, z: 2.6, t: 48 },    /* 01 navigation: main gate */
        { x: 330, y: 1640, z: 3.0, t: 34 },    /* 02 search: library + CSE */
        { x: 240, y: 690, z: 2.4, t: 50 },     /* 03 campus info: canteen, hostels */
        { x: 370, y: 760, z: 2.8, t: 40 },     /* 04 events: auditorium */
        { x: 700, y: 1450, z: 1.7, t: 56 },    /* 05 everyday: ECE side */
        { x: 560, y: 1150, z: 1.0, t: 28 }     /* 06 start: back to the whole campus */
    ];
    function ease(f) { return f * f * (3 - 2 * f); }
    function lerp(a, b, f) { return a + (b - a) * f; }
    function flyTo(pos) {
        if (!cam || !mapSvg) return;
        var i = Math.max(0, Math.min(KEYS.length - 1, Math.floor(pos)));
        var j = Math.min(KEYS.length - 1, i + 1);
        var f = ease(Math.max(0, Math.min(1, pos - i)));
        var a = KEYS[i], b = KEYS[j];
        var vw = flightW || window.innerWidth;
        var vh = flightH || window.innerHeight;
        /* read the route point before writing any style, so the browser
           doesn't have to restyle in the middle of the frame */
        var r = 0, pt = null;
        if (routeEl && routeLen) {
            r = Math.max(0, Math.min(1, (pos - .55) / 2.6));
            pt = routeEl.getPointAtLength(r * routeLen);
        }
        var fit = Math.min(vw / mapSvg.width.baseVal.value, vh / mapSvg.height.baseVal.value) * 1.1;
        var zoom = Math.exp(lerp(Math.log(a.z), Math.log(b.z), f)) * fit;
        var tilt = 0; /* flat, top-down map: no 3D tilt */
        var x = lerp(a.x, b.x, f), y = lerp(a.y, b.y, f);
        cam.style.transform = "translate3d(" + (vw / 2).toFixed(1) + "px," + (vh * .56).toFixed(1) + "px,0) rotateX(" +
            tilt.toFixed(2) + "deg) scale(" + zoom.toFixed(4) + ") translate(" + (-x).toFixed(1) + "px," + (-y).toFixed(1) + "px)";
        cam.style.setProperty("--tilt", tilt.toFixed(2) + "deg");
        cam.style.setProperty("--inv", (1 / zoom).toFixed(4));
        /* the route walks from the main gate (stop 1) to the hostels (stop 3) */
        if (pt) {
            routeEl.style.strokeDashoffset = String(1000 - r * 1000);
            if (youEl) { youEl.setAttribute("cx", pt.x.toFixed(1)); youEl.setAttribute("cy", pt.y.toFixed(1)); }
        }
        /* the big stop number rushes past faster than the map: foreground depth */
        if (numeral) {
            var k = pos - Math.round(pos);
            numeral.style.transform = "translate3d(0," + (-k * vh * .9).toFixed(1) + "px,0)";
            numeral.style.opacity = String(Math.max(0, 1 - Math.abs(k) * 2.4));
        }
    }

    /* ---------- scroll: progress bar + per-scene depth ---------- */
    var raf = 0;
    /* Scene positions are read once (and again after a resize), never in the
       middle of a frame after styles were written: that forced a full layout
       on every scroll frame. */
    var sceneTops = [], sceneHeights = [], measuredAt = 0, flightW = 0, flightH = 0;
    function measure() {
        if (flight) { flightW = flight.clientWidth; flightH = flight.clientHeight; }
        sceneTops = scenes.map(function (s) { return s.offsetTop; });
        sceneHeights = scenes.map(function (s) { return s.offsetHeight; });
        measuredAt = Date.now();
    }
    window.addEventListener("resize", function () { measuredAt = 0; });
    function frame() {
        raf = 0;
        if (!measuredAt || Date.now() - measuredAt > 2000) measure();
        var top = scroller.scrollTop;
        var h = scroller.clientHeight || 1;
        var max = scroller.scrollHeight - h;
        /* scene position from the real scene offsets, so scenes taller than
           the screen (landscape phones) still fly and count correctly */
        var pos = 0, probe = top + h * .4, act = 0;
        for (var n = 0; n < scenes.length; n++) {
            var st = sceneTops[n], sh = sceneHeights[n] || h;
            if (probe >= st) act = n;
            if (top >= st) pos = n + Math.min(1, Math.max(0, (top - st) / Math.max(1, sh - (sh > h ? h * .6 : 0))));
        }
        flyTo(Math.min(scenes.length - 1, pos));
        if (!playing) progress.style.width = (max > 0 ? Math.min(100, Math.max(0, top / max * 100)) : 0) + "%";
        if (introReady && act !== current) setActive(act);
        scenes.forEach(function (scene, n) {
            var p = (sceneTops[n] - top) / h;          /* 0 = in view, 1 = below, -1 = above */
            if (p > 1.4 || p < -1.4) return;
            var a = Math.min(1, Math.abs(p));
            scene.style.setProperty("--p", p.toFixed(3));
            scene.style.setProperty("--a", a.toFixed(3));
            scene.style.setProperty("--vis", Math.max(0, 1 - a * 1.35).toFixed(3));
        });
    }
    function onScroll() { if (!raf) raf = requestAnimationFrame(frame); }
    scroller.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    frame();

    /* ---------- dots ---------- */
    if (dotsNav) {
        dotsNav.innerHTML = scenes.map(function (s, i) {
            return '<button type="button" data-dot="' + i + '" aria-label="' + (s.dataset.title || "Scene " + (i + 1)) + '"></button>';
        }).join("");
        dotsNav.addEventListener("click", function (e) {
            var b = e.target.closest("[data-dot]");
            if (!b) return;
            pause();
            goTo(Number(b.dataset.dot));
        });
    }

    /* ---------- active scene ---------- */
    function setActive(index) {
        if (index === current && scenes[index].classList.contains("is-active")) return;
        current = index;
        scenes.forEach(function (s, i) { s.classList.toggle("is-active", i === index); });
        if (dotsNav) dotsNav.querySelectorAll("[data-dot]").forEach(function (d, i) {
            if (i === index) d.setAttribute("aria-current", "step"); else d.removeAttribute("aria-current");
        });
        intro.dataset.scene = String(index);
        var num = (index < 10 ? "0" : "") + index;
        var hudStop = intro.querySelector("[data-hud-stop]");
        var hudNum = intro.querySelector("[data-hud-num]");
        if (hudStop) hudStop.textContent = "Stop " + num + " · " + (scenes[index].dataset.title || "");
        if (hudNum) hudNum.textContent = num;
        if (numeral) numeral.textContent = num;
        if (live) live.textContent = scenes[index].dataset.title || "";
        sceneEnter(scenes[index]);
        if (playing) schedule();
    }

    if ("IntersectionObserver" in window) {
        var io = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) setActive(scenes.indexOf(entry.target));
            });
        }, { root: scroller, threshold: 0.55 });
        scenes.forEach(function (s) { io.observe(s); });
    }
    setActive(0);
    introReady = true;

    /* ---------- buttons ---------- */
    scroller.addEventListener("click", function (e) {
        if (e.target.closest("[data-intro-next]")) {
            pause();
            goTo(current + 1);
        } else if (e.target.closest("[data-intro-replay]")) {
            scroller.scrollTo({ top: 0, behavior: "auto" });
            setTimeout(function () { play(true); }, 80);
        }
    });
    intro.addEventListener("click", function (e) {
        var b = e.target.closest("[data-intro-play]");
        if (!b) return;
        if (playing) pause(); else play(current === 0 || current === scenes.length - 1);
    });

    /* Skip uses the same Start flow (manual checkpoint included) */
    skipButton.addEventListener("click", function () {
        pause();
        startButton.click();
    });

    /* ---------- keyboard ---------- */
    intro.addEventListener("keydown", function (e) {
        if (e.target.closest("input, textarea, select")) return;
        if (e.key === "ArrowDown" || e.key === "PageDown") { e.preventDefault(); pause(); goTo(current + 1); }
        else if (e.key === "ArrowUp" || e.key === "PageUp") { e.preventDefault(); pause(); goTo(current - 1); }
        else if (e.key === "Home") { e.preventDefault(); pause(); goTo(0); }
        else if (e.key === "End") { e.preventDefault(); pause(); goTo(scenes.length - 1); }

    });

    /* Esc skips the intro wherever focus is (not while a dialog is open) */
    document.addEventListener("keydown", function (e) {
        if (e.key !== "Escape" || !alive()) return;
        var manual = document.getElementById("srkrUserManual");
        var cp = document.getElementById("srkrManualCheckpoint");
        if ((manual && !manual.hidden) || (cp && !cp.hidden)) return;
        e.preventDefault();
        pause();
        skipButton.click();
    });

    /* =====================================================
       TRAILER (autoplay)
    ===================================================== */
    var playing = false;
    var timer = 0;

    function schedule() {
        clearTimeout(timer);
        progress.style.transition = "none";
        progress.style.width = "0%";
        if (current >= scenes.length - 1) { pause(); return; }
        void progress.offsetWidth;   /* restart the bar */
        progress.style.transition = "width " + SCENE_MS + "ms linear";
        progress.style.width = "100%";
        timer = setTimeout(function () {
            if (!alive() || !playing) return;
            goTo(current + 1);
        }, SCENE_MS);
    }

    function play(fromStart) {
        playing = true;
        intro.classList.add("tr-playing");
        updateToggle();
        var target = fromStart || current === 0 ? 1 : current;
        if (target !== current) goTo(target);
        else schedule();
    }

    function pause() {
        if (!playing) return;
        playing = false;
        clearTimeout(timer);
        intro.classList.remove("tr-playing");
        progress.style.transition = "";
        updateToggle();
        frame();
    }

    function updateToggle() {
        if (!playToggle) return;
        playToggle.hidden = !playing && !intro.classList.contains("tr-played");
        if (playing) intro.classList.add("tr-played");
        playToggle.querySelector(".tr-play-icon").textContent = playing ? "❚❚" : "▶";
        playToggle.querySelector(".tr-play-label").textContent = playing ? "Pause" : "Play";
        playToggle.setAttribute("aria-label", playing ? "Pause the trailer" : "Play the trailer");
    }

    /* Any hands-on scrolling pauses the trailer */
    ["wheel", "touchstart"].forEach(function (type) {
        scroller.addEventListener(type, pause, { passive: true });
    });

    /* =====================================================
       SCENE EFFECTS
    ===================================================== */
    function sceneEnter(scene) {
        var i = scenes.indexOf(scene);
        if (i === 2) startTyping(); else stopTyping();
        if (i === 4) fillEvents();
        if (i === scenes.length - 1) countUp(scene);
    }

    /* ---------- 02 — search demo ---------- */
    var DEMO = [
        { q: "library", r: [["📚", "Library", "Campus Facilities · ≈ 2 min walk"], ["📖", "Department Library", "CSE Block · First Floor"], ["🏦", "SBI ATM", "Near the Library"]] },
        { q: "kishore", r: [["👨‍🏫", "Dr. K. Kishore Raju", "Chief Warden · Hostels"], ["🏢", "IT Block", "Walk to the faculty room"]] },
        { q: "washroom", r: [["🚹", "Nearest washroom", "I Block · ≈ 1 min walk"], ["💧", "Water refill", "Civil Block"], ["☕", "Tea & coffee", "Civil Block"]] },
        { q: "hackathon", r: [["💻", "Campus events", "Live & upcoming · auto-updated"], ["📅", "Add to calendar", "Reminder the day before"]] }
    ];
    var typed = scenes[2] && scenes[2].querySelector(".tr-typed");
    var results = scenes[2] && scenes[2].querySelector(".tr-results");
    var typingTimer = 0;
    var demoIndex = 0;

    function esc(s) {
        return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; });
    }

    function showResults(item) {
        results.innerHTML = item.r.map(function (r, i) {
            return '<li style="--i:' + i + '"><span>' + r[0] + "</span><span><b>" + esc(r[1]) + "</b><small>" + esc(r[2]) + "</small></span></li>";
        }).join("");
    }

    function startTyping() {
        if (!typed || !results) return;
        stopTyping();
        if (reduce.matches) {
            typed.textContent = DEMO[0].q;
            showResults(DEMO[0]);
            return;
        }
        var item = DEMO[demoIndex % DEMO.length];
        var n = 0;
        typed.textContent = "";
        results.innerHTML = "";
        (function type() {
            if (!alive()) return;
            n += 1;
            typed.textContent = item.q.slice(0, n);
            if (n < item.q.length) {
                typingTimer = setTimeout(type, 95 + Math.random() * 70);
            } else {
                showResults(item);
                demoIndex += 1;
                typingTimer = setTimeout(startTyping, 2300);
            }
        })();
    }
    function stopTyping() { clearTimeout(typingTimer); }

    /* ---------- 04 — real events when we have them ---------- */
    var eventsFilled = false;
    function fillEvents() {
        if (eventsFilled) return;
        eventsFilled = true;
        var box = scenes[4] && scenes[4].querySelector(".tr-events");
        if (!box) return;
        var items = [];
        try {
            if (window.SRKR_EVENTS && window.SRKR_EVENTS.featured) {
                window.SRKR_EVENTS.featured().forEach(function (x) {
                    items.push({ icon: x.event.emoji, title: x.event.name, label: x.status.label, live: x.status.state === "live" });
                });
            }
        } catch (e) { /* keep the sample cards */ }
        var college = window.SRKR_COLLEGE_EVENTS ? window.SRKR_COLLEGE_EVENTS.featured(21) : Promise.resolve([]);
        college.then(function (list) {
            (list || []).forEach(function (e) {
                items.push({ icon: "🎓", title: e.title, label: e.status.label, live: e.status.state === "live" });
            });
        }).catch(function () {}).then(function () {
            if (items.length < 2 || !box.isConnected) return;
            box.innerHTML = items.slice(0, 3).map(function (it, i) {
                return '<div class="tr-event" style="--i:' + i + '"><span>' + esc(it.icon) + "</span><span>" +
                    '<small class="' + (it.live ? "is-live" : "") + '">' + (it.live ? "● " : "") + esc(it.label) + "</small>" +
                    "<b>" + esc(it.title.length > 46 ? it.title.slice(0, 44) + "…" : it.title) + "</b></span></div>";
            }).join("");
        });
    }

    /* ---------- 06 — counters ---------- */
    function countUp(scene) {
        var places = document.querySelectorAll("#destination option[value]:not([value=''])").length;
        scene.querySelectorAll("[data-count]").forEach(function (el) {
            var end = el.dataset.count === "64" && places > 10 ? places : Number(el.dataset.count);
            if (reduce.matches || end === 0) { el.textContent = String(end); return; }
            var t0 = performance.now();
            (function step(t) {
                var k = Math.min(1, (t - t0) / 1100);
                el.textContent = String(Math.round(end * (1 - Math.pow(1 - k, 3))));
                if (k < 1 && alive()) requestAnimationFrame(step);
            })(t0);
        });
    }

    /* Stop everything once the intro closes */
    new MutationObserver(function () {
        if (!alive()) { pause(); stopTyping(); }
    }).observe(intro, { attributes: true, attributeFilter: ["class"] });
})();
