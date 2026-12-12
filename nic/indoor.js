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

   API:  NICIndoor.open(placeId)       open the guide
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
    const style = document.createElement("style");
    style.textContent = `
        .nic-in { position: fixed; inset: 0; z-index: 100000; display: none; align-items: flex-end; justify-content: center;
            background: rgba(4, 10, 14, .72); -webkit-backdrop-filter: blur(6px); backdrop-filter: blur(6px);
            font-family: "DM Sans", "Noto Sans Devanagari", system-ui, -apple-system, "Segoe UI", sans-serif; }
        .nic-in.open { display: flex; }
        .nic-in-card { position: relative; width: min(480px, 100%); max-height: 100%; display: flex; flex-direction: column;
            background: #121A1F; color: #E6EDF0; border-radius: 24px 24px 0 0; overflow: hidden;
            box-shadow: 0 -10px 40px rgba(0,0,0,.45); animation: nicInUp .28s ease; }
        @media (min-width: 600px) { .nic-in { align-items: center; } .nic-in-card { border-radius: 24px; max-height: 94vh; } }
        @keyframes nicInUp { from { transform: translateY(40px); opacity: 0; } to { transform: none; opacity: 1; } }
        .nic-in-card::before { content: ""; display: block; height: 5px; flex-shrink: 0;
            background: linear-gradient(90deg, #FF9933 33%, #fff 33% 66%, #138808 66%); }
        .nic-in-head { display: flex; align-items: center; gap: 10px; padding: 12px 14px 8px; }
        .nic-in-head .ico { width: 38px; height: 38px; border-radius: 12px; display: grid; place-items: center;
            background: rgba(45,212,191,.14); font-size: 1.3rem; flex-shrink: 0; }
        .nic-in-head h3 { margin: 0; font-size: 1.05rem; line-height: 1.2; font-family: "Bricolage Grotesque", "DM Sans", sans-serif; }
        .nic-in-head small { display: block; color: #8A9BA3; font-size: .74rem; }
        .nic-in-head .sp { flex: 1; min-width: 0; }
        .nic-in-x, .nic-in-link { border: 1px solid rgba(255,255,255,.12); background: rgba(255,255,255,.06); color: inherit;
            border-radius: 12px; font: inherit; cursor: pointer; }
        .nic-in-x { width: 36px; height: 36px; font-size: 1.1rem; flex-shrink: 0; }
        .nic-in-link { padding: 6px 10px; font-size: .74rem; font-weight: 700; white-space: nowrap; }
        .nic-in-body { overflow-y: auto; padding: 0 14px 14px; }

        .nic-in-q { margin: 4px 0 10px; font-weight: 700; font-size: .95rem; }
        .nic-in-q span { display: block; color: #8A9BA3; font-weight: 500; font-size: .8rem; }
        .nic-in-route { width: 100%; display: flex; align-items: center; gap: 12px; text-align: left; margin-bottom: 10px;
            padding: 14px; border-radius: 16px; border: 1px solid rgba(255,255,255,.1); background: rgba(255,255,255,.05);
            color: inherit; font: inherit; cursor: pointer; transition: border-color .15s, transform .15s; }
        .nic-in-route:hover, .nic-in-route:focus-visible { border-color: #2DD4BF; transform: translateY(-1px); outline: none; }
        .nic-in-route .ri { font-size: 1.5rem; width: 34px; text-align: center; }
        .nic-in-route b { display: block; font-size: 1rem; }
        .nic-in-route small { color: #FF9933; font-weight: 700; font-size: .78rem; }
        .nic-in-route .go { margin-left: auto; color: #2DD4BF; font-weight: 800; }

        .nic-in-photo { position: relative; margin: 0 -14px; background: #0A1014; height: min(52vh, 440px); overflow: hidden; cursor: zoom-in; }
        .nic-in-photo img { width: 100%; height: 100%; object-fit: cover; display: block; animation: nicInFade .3s ease; }
        .nic-in-photo.zoom { cursor: zoom-out; }
        .nic-in-photo.zoom img { object-fit: contain; }
        @keyframes nicInFade { from { opacity: .2; } to { opacity: 1; } }
        .nic-in-ph { position: absolute; inset: 0; display: grid; place-content: center; text-align: center; gap: 8px; color: #8A9BA3;
            background: radial-gradient(circle at 50% 40%, rgba(255,153,51,.18), transparent 60%), linear-gradient(160deg, #18242B, #0C1317); }
        .nic-in-ph .big { font-size: 4rem; }
        .nic-in-floor { position: absolute; left: 12px; top: 12px; padding: 5px 10px; border-radius: 999px; font-size: .74rem; font-weight: 800;
            background: rgba(0,0,0,.62); color: #fff; letter-spacing: .02em; }
        .nic-in-count { position: absolute; right: 12px; top: 12px; padding: 5px 10px; border-radius: 999px; font-size: .74rem; font-weight: 800;
            background: #FF9933; color: #1B1206; }
        .nic-in-arrow { position: absolute; right: 12px; bottom: 12px; width: 54px; height: 54px; border-radius: 50%; display: grid; place-items: center;
            font-size: 1.7rem; background: rgba(0,0,0,.6); box-shadow: 0 0 0 3px #FF9933, 0 0 0 6px #fff, 0 0 0 9px #138808; }
        .nic-in-step h4 { margin: 12px 0 4px; font-size: 1.15rem; font-family: "Bricolage Grotesque", "DM Sans", sans-serif; }
        .nic-in-step p { margin: 0; line-height: 1.5; font-size: .95rem; }
        .nic-in-step p.hi { margin-top: 6px; color: #9FB0B8; font-size: .88rem; }
        .nic-in-step p b { color: #FFB45C; }
        .nic-in-done { margin-top: 10px; padding: 10px 12px; border-radius: 14px; background: rgba(34,164,71,.16); color: #7EE2A0; font-weight: 700; font-size: .88rem; }
        .nic-in-dots { display: flex; gap: 6px; justify-content: center; margin: 12px 0 2px; }
        .nic-in-dots i { width: 8px; height: 8px; border-radius: 50%; background: rgba(255,255,255,.18); transition: all .2s; }
        .nic-in-dots i.on { width: 22px; border-radius: 6px; background: #FF9933; }
        .nic-in-foot { display: flex; gap: 10px; padding: 10px 14px calc(12px + env(safe-area-inset-bottom)); border-top: 1px solid rgba(255,255,255,.08); }
        .nic-in-foot button { flex: 1; padding: 13px; border-radius: 14px; font: inherit; font-weight: 800; cursor: pointer; border: 0; }
        .nic-in-back { background: rgba(255,255,255,.08); color: inherit; }
        .nic-in-next { background: #2DD4BF; color: #04201C; }
        .nic-in-next.last { background: linear-gradient(90deg, #FF9933, #f5f5f5, #22A447); color: #0B1A10; }
        .nic-in-foot[hidden], .nic-in-link[hidden] { display: none; }
        .nic-in-foot button:disabled { opacity: .35; cursor: default; }
        @media (prefers-reduced-motion: reduce) { .nic-in-card, .nic-in-photo img { animation: none; } }

        /* button used on the NIC page and in the NIC mode card */
        .nic-inside-btn { display: inline-flex; align-items: center; gap: 6px; margin-top: 8px; padding: 8px 12px; border-radius: 12px;
            border: 1px solid rgba(255,153,51,.55); background: rgba(255,153,51,.14); color: inherit; font: inherit; font-size: .82rem;
            font-weight: 800; cursor: pointer; position: relative; z-index: 2; }
        .nic-inside-btn:hover { background: rgba(255,153,51,.24); }
    `;
    document.head.appendChild(style);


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
        const p = GALLERY_PLACES[placeId] || { icon: "📍", title: placeId, text: "" };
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

    function open(placeId) {
        mount();
        state = { placeId: placeId, guide: GUIDES[placeId] || null };
        if (state.guide) renderRoutes(); else renderGallery(placeId);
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
