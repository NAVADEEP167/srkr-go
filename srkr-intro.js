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

    function alive() { return intro.isConnected && !intro.classList.contains("is-closing"); }
    function behavior() { return reduce.matches ? "auto" : "smooth"; }

    /* ---------- go to a scene ---------- */
    function goTo(index) {
        var scene = scenes[Math.max(0, Math.min(scenes.length - 1, index))];
        if (scene) scroller.scrollTo({ top: scene.offsetTop, behavior: behavior() });
    }

    /* ---------- scroll: progress bar + per-scene depth ---------- */
    var raf = 0;
    function frame() {
        raf = 0;
        var top = scroller.scrollTop;
        var h = scroller.clientHeight || 1;
        var max = scroller.scrollHeight - h;
        if (!playing) progress.style.width = (max > 0 ? Math.min(100, Math.max(0, top / max * 100)) : 0) + "%";
        scenes.forEach(function (scene) {
            var p = (scene.offsetTop - top) / h;          /* 0 = in view, 1 = below, -1 = above */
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
