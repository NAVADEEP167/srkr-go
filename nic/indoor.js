/* =========================================================
   NIC 2026 — INSIDE THE BUILDING (photo guide)
   ---------------------------------------------------------
   Step-by-step, photo-by-photo directions from a building's
   main entrance to the NIC rooms. Works on the NIC page
   (nic/index.html) and inside SRKR Go's NIC mode (?nic=1).

   • S Block: room picker → photo steps to S-201/202/203,
     S-406/407 and S-409.
   • Entrance photo + I-Block Auditorium, Tennis Court and
     Open Air Auditorium photos come from SRKR Go's approved
     GO FAN gallery (same Supabase endpoint as SRKR Go).

   API:  NICIndoor.open(placeId, [route]) open the guide
         NICIndoor.hasGuide(placeId)   true if a room guide exists
         NICIndoor.loadGallery(placeId) → Promise<photo urls[]>
========================================================= */

(function () {
    "use strict";

    if (window.NICIndoor) return;

    const SCRIPT_URL = (document.currentScript && document.currentScript.src) || window.location.href;
    const photo = function (file) {
        return new URL("photos/" + file, SCRIPT_URL).href;
    };

    const SUPABASE_URL = "https://ztyxinsabvxhpmgnumqf.supabase.co";
    const SUPABASE_KEY = "sb_publishable_TNl0SmFWyAx1wmkeA7_M7w_ylG47RaN";

    /* -----------------------------------------------------
       STEPS (photos sent by the SRKR Go developer)
    ----------------------------------------------------- */
    const S_STEPS = {
        entrance: {
            gallery: "s-block",
            fallbackIcon: "🏫",
            floor: "Ground floor",
            arrow: "⬆️",
            title: "S Block main entrance",
            text: "Walk in through the main entrance of S Block.",
            hi: "एस ब्लॉक के मुख्य द्वार से अंदर जाएँ।"
        },
        groundToFirst: {
            img: photo("s-block/01-ground-corridor.webp"),
            floor: "Ground floor",
            arrow: "➡️",
            title: "Turn right, stairs on the left",
            text: "Right after you enter you will see this corridor. Take the immediate RIGHT, walk about 20 steps — the staircase is on your LEFT. Climb up to the FIRST floor.",
            hi: "अंदर आते ही तुरंत दाएँ मुड़ें, लगभग 20 कदम चलें — सीढ़ियाँ बाईं ओर हैं। पहली मंज़िल तक चढ़ें।"
        },
        groundToThird: {
            img: photo("s-block/01-ground-corridor.webp"),
            floor: "Ground floor",
            arrow: "➡️",
            title: "Turn right, stairs on the left",
            text: "Right after you enter you will see this corridor. Take the immediate RIGHT, walk about 20 steps — the staircase is on your LEFT. Climb all the way to the THIRD floor. No need to turn anywhere on the first floor.",
            hi: "अंदर आते ही तुरंत दाएँ मुड़ें, लगभग 20 कदम चलें — सीढ़ियाँ बाईं ओर हैं। सीधे तीसरी मंज़िल तक चढ़ें।"
        },
        firstLanding: {
            img: photo("s-block/02-first-floor-landing.webp"),
            floor: "First floor",
            arrow: "➡️",
            title: "First floor — turn right",
            text: "At the top of the stairs on the first floor you will see this area. Take the immediate RIGHT.",
            hi: "पहली मंज़िल पर पहुँचकर यह जगह दिखेगी। तुरंत दाएँ मुड़ें।"
        },
        firstRightAgain: {
            img: photo("s-block/03-first-floor-right.webp"),
            floor: "First floor",
            arrow: "➡️",
            title: "Turn right again",
            text: "Take another RIGHT here, near the “Silence” board.",
            hi: "यहाँ “Silence” बोर्ड के पास फिर से दाएँ मुड़ें।"
        },
        rooms201: {
            img: photo("s-block/04-rooms-201-203.webp"),
            floor: "First floor",
            arrow: "🛏️",
            title: "S-201 · S-202 · S-203",
            text: "Your rooms are on the RIGHT side, just beside the washrooms. You have arrived!",
            hi: "आपके कमरे दाईं ओर हैं, वॉशरूम के ठीक पास। आप पहुँच गए!",
            final: true
        },
        benches: {
            img: photo("s-block/05-second-floor-benches.webp"),
            floor: "Second floor",
            arrow: "⬆️",
            title: "Second floor — keep climbing",
            text: "On the second floor you will see this area blocked with wooden benches. Ignore it and keep climbing to the THIRD floor.",
            hi: "दूसरी मंज़िल पर बेंचों से बंद यह जगह दिखेगी। इसे छोड़ दें और तीसरी मंज़िल तक चढ़ते रहें।"
        },
        s409Pass: {
            img: photo("s-block/06-s409-programme-officer.webp"),
            floor: "Third floor",
            arrow: "⬅️",
            title: "Third floor — turn left",
            text: "On the third floor you will see S-409 (Male Programme Officer’s room). Take the immediate LEFT.",
            hi: "तीसरी मंज़िल पर S-409 (पुरुष कार्यक्रम अधिकारी का कमरा) दिखेगा। तुरंत बाएँ मुड़ें।"
        },
        s409: {
            img: photo("s-block/06-s409-programme-officer.webp"),
            floor: "Third floor",
            arrow: "🧑‍💼",
            title: "S-409 · Male Programme Officer",
            text: "On the third floor, right in front of you, is S-409 — the room allotted to the Male Programme Officer. You have arrived!",
            hi: "तीसरी मंज़िल पर सामने S-409 है — पुरुष कार्यक्रम अधिकारी का कमरा। आप पहुँच गए!",
            final: true
        },
        rooms406: {
            img: photo("s-block/07-rooms-406-407.webp"),
            floor: "Third floor",
            arrow: "🛏️",
            title: "S-407 · S-406",
            text: "After the left turn, rooms S-407 and S-406 are on your RIGHT side.",
            hi: "बाएँ मुड़ने के बाद S-407 और S-406 आपकी दाईं ओर हैं।"
        },
        washrooms3: {
            img: photo("s-block/08-third-floor-washrooms.webp"),
            floor: "Third floor",
            arrow: "🚻",
            title: "Washrooms on the left",
            text: "The washrooms are on the LEFT side of the same corridor, opposite your rooms. You have arrived!",
            hi: "वॉशरूम उसी गलियारे में बाईं ओर हैं, आपके कमरों के सामने। आप पहुँच गए!",
            final: true
        }
    };

    const GUIDES = {
        "s-block": {
            icon: "🏫",
            title: "Inside S Block",
            subtitle: "NIC boys accommodation",
            question: "Which room is yours?",
            steps: S_STEPS,
            routes: [
                {
                    label: "S-201 · S-202 · S-203",
                    sub: "First floor · Boys",
                    icon: "1️⃣",
                    steps: ["entrance", "groundToFirst", "firstLanding", "firstRightAgain", "rooms201"]
                },
                {
                    label: "S-406 · S-407",
                    sub: "Third floor · Boys",
                    icon: "3️⃣",
                    steps: ["entrance", "groundToThird", "benches", "s409Pass", "rooms406", "washrooms3"]
                },
                {
                    label: "S-409",
                    sub: "Third floor · Male Programme Officer",
                    icon: "🧑‍💼",
                    steps: ["entrance", "groundToThird", "benches", "s409"]
                }
            ]
        }
    };

    /* Places whose look is shown from the GO FAN gallery */
    const GALLERY_PLACES = {
        "i-auditorium": { icon: "🎤", title: "I-Block Auditorium", text: "Culturals · Inauguration · Meetings. You have arrived when you see this.", hi: "जब यह दिखे, आप पहुँच गए।" },
        "tennis-court": { icon: "🍽️", title: "Tennis Court", text: "Food / dining area for NIC participants. You have arrived when you see this.", hi: "भोजन स्थल — जब यह दिखे, आप पहुँच गए।" },
        "open-air-auditorium": { icon: "🎭", title: "Open Air Auditorium", text: "You have arrived when you see this.", hi: "जब यह दिखे, आप पहुँच गए।" },
        "girls-hostel": { icon: "🏠", title: "Girls Hostel", text: "NIC girls accommodation. You have arrived when you see this.", hi: "जब यह दिखे, आप पहुँच गए।" },
        "s-block": { icon: "🏫", title: "S Block", text: "", hi: "" }
    };


    /* -----------------------------------------------------
       GO FAN GALLERY (approved photos, same as SRKR Go)
    ----------------------------------------------------- */
    let ownClient = null;
    function getClient() {
        try {
            /* SRKR Go's own client when running inside the app */
            if (typeof supabaseClient !== "undefined" && supabaseClient) return supabaseClient;
        } catch (e) { /* not in SRKR Go */ }
        if (ownClient) return ownClient;
        if (window.supabase && typeof window.supabase.createClient === "function") {
            ownClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
            return ownClient;
        }
        return null;
    }

    const galleryCache = {};
    function loadGallery(placeId) {
        if (galleryCache[placeId]) return galleryCache[placeId];
        const client = getClient();
        if (!client) return Promise.resolve([]);

        galleryCache[placeId] = client.functions
            .invoke("go-fan", { body: { action: "gallery", location_id: placeId } })
            .then(function (res) {
                const data = res && res.data;
                if (res.error || !data || data.ok !== true || !Array.isArray(data.posts)) return [];
                return data.posts
                    .map(function (p) { return { url: p.image_url || p.signed_url, caption: p.caption || "" }; })
                    .filter(function (p) { return typeof p.url === "string" && p.url.indexOf("https://") === 0; });
            })
            .catch(function () {
                delete galleryCache[placeId];
                return [];
            });
        return galleryCache[placeId];
    }


    /* -----------------------------------------------------
       STYLES
    ----------------------------------------------------- */
    /* Styles live in indoor.css — load them if the page hasn't already */
    if (!document.querySelector('link[href$="indoor.css"]')) {
        const link = document.createElement("link");
        link.rel = "stylesheet";
        link.href = new URL("indoor.css", SCRIPT_URL).href;
        document.head.appendChild(link);
    }


    /* -----------------------------------------------------
       OVERLAY
    ----------------------------------------------------- */
    const root = document.createElement("div");
    root.className = "nic-in";
    root.setAttribute("role", "dialog");
    root.setAttribute("aria-modal", "true");
    root.innerHTML = `
        <div class="nic-in-card">
            <div class="nic-in-head">
                <span class="ico"></span>
                <div class="sp"><h3></h3><small></small></div>
                <button type="button" class="nic-in-link" hidden>⇄ Room</button>
                <button type="button" class="nic-in-x" aria-label="Close">✕</button>
            </div>
            <div class="nic-in-body"></div>
            <div class="nic-in-foot">
                <button type="button" class="nic-in-back">← Back</button>
                <button type="button" class="nic-in-next">Next →</button>
            </div>
        </div>`;

    function mount() {
        if (!root.isConnected) document.body.appendChild(root);
    }
    if (document.body) mount(); else document.addEventListener("DOMContentLoaded", mount);

    const $ = function (sel) { return root.querySelector(sel); };
    const body = $(".nic-in-body");
    const foot = $(".nic-in-foot");
    const backBtn = $(".nic-in-back");
    const nextBtn = $(".nic-in-next");
    const roomBtn = $(".nic-in-link");

    let state = null; // { placeId, guide, route, index, steps[] }

    function emphasise(text) {
        return text.replace(/\b(RIGHT|LEFT|FIRST|SECOND|THIRD)\b/g, "<b>$1</b>");
    }

    function setHead(icon, title, sub) {
        $(".nic-in-head .ico").textContent = icon;
        $(".nic-in-head h3").textContent = title;
        $(".nic-in-head small").textContent = sub || "";
    }

    function renderRoutes() {
        const g = state.guide;
        state.route = null;
        setHead(g.icon, g.title, g.subtitle);
        roomBtn.hidden = true;
        foot.hidden = true;
        body.innerHTML = `<p class="nic-in-q">${g.question}<span>अपना कमरा चुनें</span></p>`;
        g.routes.forEach(function (r, i) {
            const b = document.createElement("button");
            b.type = "button";
            b.className = "nic-in-route";
            b.innerHTML = `<span class="ri">${r.icon}</span><span><b>${r.label}</b><small>${r.sub}</small></span><span class="go">→</span>`;
            b.addEventListener("click", function () { startRoute(i); });
            body.appendChild(b);
        });
        /* warm up the entrance photo */
        loadGallery(state.placeId);
    }

    function startRoute(i) {
        const g = state.guide;
        state.route = g.routes[i];
        state.steps = state.route.steps.map(function (k) { return g.steps[k]; });
        state.index = 0;
        roomBtn.hidden = g.routes.length < 2;
        foot.hidden = false;
        setHead(g.icon, state.route.label, state.route.sub);
        renderStep();
    }

    function photoBlock(step, count) {
        const wrap = document.createElement("div");
        wrap.className = "nic-in-photo";
        wrap.innerHTML =
            `<div class="nic-in-ph"><span class="big">${step.fallbackIcon || "📷"}</span><span>${step.title}</span></div>` +
            `<span class="nic-in-floor">${step.floor || ""}</span>` +
            (count ? `<span class="nic-in-count">${count}</span>` : "") +
            (step.arrow ? `<span class="nic-in-arrow">${step.arrow}</span>` : "");
        if (!step.floor) wrap.querySelector(".nic-in-floor").remove();

        function addImg(src, alt) {
            const img = document.createElement("img");
            img.src = src;
            img.alt = alt;
            img.decoding = "async";
            img.addEventListener("load", function () { const ph = wrap.querySelector(".nic-in-ph"); if (ph) ph.remove(); });
            img.addEventListener("error", function () { img.remove(); });
            wrap.insertBefore(img, wrap.firstChild);
        }

        if (step.img) {
            addImg(step.img, step.title);
        } else if (step.gallery) {
            const token = state;
            loadGallery(step.gallery).then(function (list) {
                if (list.length && token === state && wrap.isConnected) addImg(list[0].url, list[0].caption || step.title);
            });
        }
        wrap.addEventListener("click", function () { wrap.classList.toggle("zoom"); });
        return wrap;
    }

    function renderStep() {
        const step = state.steps[state.index];
        const total = state.steps.length;
        body.innerHTML = "";
        body.appendChild(photoBlock(step, "Step " + (state.index + 1) + " / " + total));

        const box = document.createElement("div");
        box.className = "nic-in-step";
        box.innerHTML =
            `<h4>${step.title}</h4><p>${emphasise(step.text)}</p>` +
            (step.hi ? `<p class="hi">${step.hi}</p>` : "") +
            (step.final ? `<div class="nic-in-done">🎉 Welcome to NIC 2026! Need help? Ask any SRKR NSS volunteer.</div>` : "") +
            `<div class="nic-in-dots">${state.steps.map(function (_, i) { return `<i class="${i === state.index ? "on" : ""}"></i>`; }).join("")}</div>`;
        body.appendChild(box);
        body.scrollTop = 0;

        backBtn.disabled = state.index === 0 && !state.guide.routes;
        backBtn.textContent = state.index === 0 && state.guide.routes ? "← Rooms" : "← Back";
        const last = state.index === total - 1;
        nextBtn.textContent = last ? "Done ✓" : "Next →";
        nextBtn.classList.toggle("last", last);

        /* preload the next photo */
        const nxt = state.steps[state.index + 1];
        if (nxt && nxt.img) { const im = new Image(); im.src = nxt.img; }
    }

    function next() {
        if (!state || !state.steps || foot.hidden) return;
        if (state.index < state.steps.length - 1) { state.index++; renderStep(); }
        else close();
    }
    function back() {
        if (!state || !state.steps || foot.hidden) return;
        if (state.index > 0) { state.index--; renderStep(); }
        else if (state.guide.routes) renderRoutes();
    }

    function renderGallery(placeId) {
        const shared = window.NIC_DATA && window.NIC_DATA.place(placeId);
        const p = GALLERY_PLACES[placeId] ||
            (shared ? { icon: shared.icon, title: shared.name, text: shared.purpose + ". You have arrived when you see this.", hi: "" }
                    : { icon: "📍", title: placeId, text: "" });
        setHead(p.icon, p.title, "What it looks like");
        roomBtn.hidden = true;
        body.innerHTML = `<div class="nic-in-photo"><div class="nic-in-ph"><span class="big">${p.icon}</span><span>Loading photos…</span></div></div>`;
        const token = state;
        loadGallery(placeId).then(function (list) {
            if (token !== state) return;
            if (!list.length) {
                body.innerHTML = `<div class="nic-in-photo"><div class="nic-in-ph"><span class="big">${p.icon}</span><span>No photos yet</span></div></div>` +
                    `<div class="nic-in-step"><h4>${p.title}</h4><p>${p.text}</p></div>`;
                foot.hidden = true;
                return;
            }
            state.guide = { icon: p.icon, title: p.title };
            state.steps = list.map(function (item) {
                return { img: item.url, title: p.title, text: item.caption ? item.caption + " — " + p.text : p.text, hi: p.hi, final: false };
            });
            state.index = 0;
            foot.hidden = false;
            renderStep();
        });
    }

    /**
     * @param {string} placeId   SRKR Go location id
     * @param {number} [route]   jump straight to a room route (S Block)
     */
    function open(placeId, route) {
        mount();
        state = { placeId: placeId, guide: GUIDES[placeId] || null };
        if (!state.guide) renderGallery(placeId);
        else if (typeof route === "number" && state.guide.routes[route]) startRoute(route);
        else renderRoutes();
        root.classList.add("open");
        document.documentElement.style.overflow = "hidden";
        $(".nic-in-x").focus({ preventScroll: true });
    }

    function close() {
        root.classList.remove("open");
        document.documentElement.style.overflow = "";
        state = null;
    }

    $(".nic-in-x").addEventListener("click", close);
    nextBtn.addEventListener("click", next);
    backBtn.addEventListener("click", back);
    roomBtn.addEventListener("click", function () { if (state && state.guide && state.guide.routes) renderRoutes(); });
    root.addEventListener("click", function (e) { if (e.target === root) close(); });
    document.addEventListener("keydown", function (e) {
        if (!root.classList.contains("open")) return;
        if (e.key === "Escape") close();
        else if (e.key === "ArrowRight") next();
        else if (e.key === "ArrowLeft") back();
    });

    /* swipe left / right between steps */
    let sx = null, sy = null;
    root.addEventListener("touchstart", function (e) { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
    root.addEventListener("touchend", function (e) {
        if (sx === null) return;
        const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
        sx = null;
        if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.4) { if (dx < 0) next(); else back(); }
    }, { passive: true });

    window.NICIndoor = {
        open: open,
        close: close,
        hasGuide: function (id) { return !!GUIDES[id]; },
        loadGallery: loadGallery
    };
})();
