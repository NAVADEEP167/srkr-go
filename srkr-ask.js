/* =========================================================
   SRKR GO — ASK SRKR AI
   ---------------------------------------------------------
   A chat where students ask anything about the college.
   The answers come from Claude through the "srkr-ask" Supabase
   Edge Function (supabase/functions/srkr-ask), which knows the
   app's campus data and can search srkrec.ac.in. Answers stream
   in as they are written.

   When an answer names a place on the campus map, a Navigate
   button appears under it.

   Open: Tools tab -> "Ask SRKR AI", the home dashboard bar,
   or window.SRKRAsk.open("optional question").
   Deep link: ?ask=1
   Styles: srkr-ask.css
========================================================= */

(function () {
    "use strict";

    /* Switched off for now: no AI key is set up, so every question would only
       get "isn't set up yet". With this false, the chat and every way into it
       (Tools tile, home bar, search link) stay hidden. Set it to true once the
       srkr-ask function has a GEMINI_API_KEY or ANTHROPIC_API_KEY secret.
       (localStorage srkrAskPreview = "on" shows it anyway, for testing.) */
    var ENABLED = false;
    var preview = false;
    try { preview = localStorage.getItem("srkrAskPreview") === "on"; } catch (e) { /* private mode */ }
    if (!ENABLED && !preview) return;

    var ENDPOINT = (typeof SUPABASE_URL !== "undefined" ? SUPABASE_URL : "https://ztyxinsabvxhpmgnumqf.supabase.co") +
        "/functions/v1/srkr-ask";
    var KEY = typeof SUPABASE_ANON_KEY !== "undefined" ? SUPABASE_ANON_KEY : "";
    var DAILY_LIMIT = 10;
    var STORE = "srkrAskChat";
    var MAX_KEPT = 20; // messages kept on this phone for the session

    var SUGGESTIONS = [
        "Where is the CSE HOD's room?",
        "What can I eat in the canteen under ₹50?",
        "How do I get a bus pass?",
        "Which clubs can I join?",
        "Where is the nearest washroom to the Library?",
        "What is the anti-ragging helpline number?"
    ];

    var dialog = null;
    var log = null;
    var input = null;
    var sendButton = null;
    var busy = false;
    var chat = readChat();

    function readChat() {
        try {
            var saved = JSON.parse(sessionStorage.getItem(STORE) || "[]");
            return Array.isArray(saved) ? saved.filter(function (m) {
                return m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string";
            }) : [];
        } catch (e) {
            return [];
        }
    }

    function saveChat() {
        try {
            sessionStorage.setItem(STORE, JSON.stringify(chat.slice(-MAX_KEPT)));
        } catch (e) { /* private mode: keep it in memory only */ }
    }

    function lang() {
        return window.SRKRi18n && typeof window.SRKRi18n.lang === "function" ? window.SRKRi18n.lang() : "en";
    }

    function esc(value) {
        return String(value == null ? "" : value).replace(/[&<>"']/g, function (c) {
            return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
        });
    }

    /* A small, safe Markdown: **bold**, "- " lists, links and line
       breaks. Everything is escaped first, so an answer can't add HTML. */
    function render(text) {
        var lines = esc(text).split("\n");
        var html = "";
        var inList = false;
        lines.forEach(function (line) {
            var item = /^\s*(?:[-*•]|\d+[.)])\s+(.*)$/.exec(line);
            if (item) {
                if (!inList) { html += "<ul>"; inList = true; }
                html += "<li>" + inline(item[1]) + "</li>";
                return;
            }
            if (inList) { html += "</ul>"; inList = false; }
            if (line.trim()) html += "<p>" + inline(line.replace(/^#+\s*/, "")) + "</p>";
        });
        if (inList) html += "</ul>";
        return html;
    }

    function inline(text) {
        return text
            .replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>")
            .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>')
            .replace(/(^|[\s(])(https?:\/\/[^\s<)]+[^\s<).,;:!?])/g, '$1<a href="$2" target="_blank" rel="noopener">$2</a>')
            .replace(/(^|[^\d+])((?:\+91[\s-]?)?[6-9]\d{9})(?!\d)/g, function (all, before, number) {
                return before + '<a href="tel:' + number.replace(/[^\d+]/g, "") + '">' + number + "</a>";
            });
    }

    /* ---------- places named in an answer -> Navigate buttons ---------- */
    function placesIn(text) {
        var locations = typeof campusLocations !== "undefined" ? campusLocations : null;
        if (!locations) return [];
        var lower = " " + text.toLowerCase().replace(/[*_]/g, "") + " ";
        var found = [];
        Object.keys(locations)
            .map(function (id) { return { id: id, name: String(locations[id].name || "") }; })
            .filter(function (p) { return p.name.length >= 3 && !/construction/i.test(p.name); })
            .sort(function (a, b) { return b.name.length - a.name.length; })
            .forEach(function (p) {
                var name = p.name.toLowerCase();
                var at = lower.indexOf(name);
                while (at !== -1) {
                    var before = lower.charAt(at - 1);
                    var after = lower.charAt(at + name.length);
                    if (!/[a-z0-9]/.test(before) && !/[a-z0-9]/.test(after)) break;
                    at = lower.indexOf(name, at + 1);
                }
                if (at === -1) return;
                /* "CSE Block" inside "CITI Office (CSE Block)" is the same mention */
                if (found.some(function (f) { return f.start <= at && at < f.start + f.name.length; })) return;
                found.push({ id: p.id, name: p.name, start: at });
            });
        return found.sort(function (a, b) { return a.start - b.start; }).slice(0, 3);
    }

    function navigate(id) {
        dialog.close();
        if (window.SRKREvents && typeof window.SRKREvents.goTo === "function") {
            window.SRKREvents.goTo(id);
            return;
        }
        if (window.SRKRTabs && typeof window.SRKRTabs.show === "function") window.SRKRTabs.show("home");
        if (window.SRKRNavigation && typeof window.SRKRNavigation.resume === "function") window.SRKRNavigation.resume(id);
    }

    /* ---------- the chat sheet ---------- */
    function build() {
        dialog = document.createElement("dialog");
        dialog.className = "srkr-ask";
        dialog.setAttribute("aria-labelledby", "srkrAskTitle");
        dialog.innerHTML =
            '<div class="srkr-ask-head">' +
                '<span class="srkr-ask-logo" aria-hidden="true">✦</span>' +
                '<div class="srkr-ask-titles"><h3 id="srkrAskTitle">Ask SRKR AI</h3>' +
                "<small>Answers from SRKR Go's campus data and srkrec.ac.in</small></div>" +
                '<button type="button" class="srkr-ask-new" data-ask-new hidden>New chat</button>' +
                '<button type="button" class="srkr-ask-close" aria-label="Close">✕</button>' +
            "</div>" +
            '<div class="srkr-ask-log" role="log" aria-live="polite"></div>' +
            '<form class="srkr-ask-form">' +
                '<textarea rows="1" maxlength="600" enterkeyhint="send" aria-label="Your question" ' +
                    'placeholder="Ask anything about SRKR…"></textarea>' +
                '<button type="submit" class="srkr-ask-send" aria-label="Send">➤</button>' +
            "</form>" +
            '<p class="srkr-ask-note">AI can make mistakes. Check fees, dates and rules with the college office. ' +
                "Don't type personal details. " + DAILY_LIMIT + " questions a day.</p>";
        document.body.appendChild(dialog);

        log = dialog.querySelector(".srkr-ask-log");
        input = dialog.querySelector("textarea");
        sendButton = dialog.querySelector(".srkr-ask-send");

        dialog.addEventListener("click", function (event) {
            if (event.target === dialog || event.target.closest(".srkr-ask-close")) {
                dialog.close();
                return;
            }
            var go = event.target.closest("[data-ask-go]");
            if (go) { navigate(go.getAttribute("data-ask-go")); return; }
            var suggestion = event.target.closest("[data-ask-suggest]");
            if (suggestion) { ask(suggestion.getAttribute("data-ask-suggest")); return; }
            if (event.target.closest("[data-ask-new]")) {
                if (busy) return;
                chat = [];
                saveChat();
                draw();
                input.focus();
            }
        });

        dialog.querySelector("form").addEventListener("submit", function (event) {
            event.preventDefault();
            ask(input.value);
        });

        input.addEventListener("keydown", function (event) {
            if (event.key === "Enter" && !event.shiftKey && !event.isComposing) {
                event.preventDefault();
                ask(input.value);
            }
        });
        input.addEventListener("input", grow);
    }

    function grow() {
        input.style.height = "auto";
        input.style.height = Math.min(input.scrollHeight, 120) + "px";
    }

    function welcome() {
        return '<div class="srkr-ask-welcome">' +
            "<p><b>Hi! Ask me anything about SRKR.</b> Rooms, faculty, food, buses, hostels, clubs, exams, admissions…</p>" +
            '<div class="srkr-ask-suggestions">' +
            SUGGESTIONS.map(function (s) {
                return '<button type="button" data-ask-suggest="' + esc(s) + '">' + esc(s) + "</button>";
            }).join("") +
            "</div></div>";
    }

    function bubble(message) {
        var el = document.createElement("div");
        el.className = "srkr-ask-msg srkr-ask-" + message.role;
        if (message.role === "user") {
            el.setAttribute("data-no-te", "");
            el.textContent = message.content;
        } else {
            fill(el, message);
        }
        return el;
    }

    function fill(el, message) {
        var html = '<div class="srkr-ask-text" data-no-te>' + render(message.content) + "</div>";
        if (message.sources && message.sources.length) {
            html += '<div class="srkr-ask-sources"><span>Sources</span>' + message.sources.map(function (s) {
                return '<a href="' + esc(s.url) + '" target="_blank" rel="noopener" data-no-te>' +
                    esc(s.title || s.url.replace(/^https?:\/\/(www\.)?/, "")) + "</a>";
            }).join("") + "</div>";
        }
        var places = placesIn(message.content);
        if (places.length) {
            html += '<div class="srkr-ask-go">' + places.map(function (p) {
                return '<button type="button" data-ask-go="' + esc(p.id) + '"><span aria-hidden="true">🧭</span>' +
                    '<span>Navigate to <b data-no-te>' + esc(p.name) + "</b></span></button>";
            }).join("") + "</div>";
        }
        el.innerHTML = html;
    }

    function draw() {
        log.innerHTML = chat.length ? "" : welcome();
        chat.forEach(function (m) { log.appendChild(bubble(m)); });
        dialog.querySelector("[data-ask-new]").hidden = chat.length === 0;
        log.scrollTop = log.scrollHeight;
    }

    function notice(text, kind) {
        var el = document.createElement("div");
        el.className = "srkr-ask-notice" + (kind ? " is-" + kind : "");
        el.textContent = text;
        log.appendChild(el);
        log.scrollTop = log.scrollHeight;
    }

    function setBusy(value) {
        busy = value;
        sendButton.disabled = value;
        dialog.classList.toggle("is-busy", value);
    }

    /* ---------- asking ---------- */
    async function ask(text) {
        var question = String(text || "").trim().slice(0, 600);
        if (!question || busy) return;
        if (!navigator.onLine) {
            notice("You're offline. Connect to the internet to ask SRKR AI.", "error");
            return;
        }

        var history = chat.slice(-6).map(function (m) { return { role: m.role, content: m.content }; });
        var welcomeBox = log.querySelector(".srkr-ask-welcome");
        if (welcomeBox) welcomeBox.remove();
        dialog.querySelector("[data-ask-new]").hidden = false;

        var userMessage = { role: "user", content: question };
        log.appendChild(bubble(userMessage));
        input.value = "";
        grow();

        var answer = { role: "assistant", content: "", sources: [] };
        var el = document.createElement("div");
        el.className = "srkr-ask-msg srkr-ask-assistant is-thinking";
        el.innerHTML = '<div class="srkr-ask-status"><i></i><i></i><i></i><span>Thinking…</span></div>';
        log.appendChild(el);
        log.scrollTop = log.scrollHeight;
        setBusy(true);

        var failed = null;
        try {
            var response = await fetch(ENDPOINT, {
                method: "POST",
                headers: { "Content-Type": "application/json", apikey: KEY, Authorization: "Bearer " + KEY },
                body: JSON.stringify({
                    question: question,
                    history: history,
                    lang: lang(),
                    device_id: window.srkrDeviceId ? window.srkrDeviceId() : null
                })
            });

            var type = response.headers.get("content-type") || "";
            if (!response.ok || type.indexOf("text/event-stream") === -1) {
                var data = null;
                try { data = await response.json(); } catch (e) { /* not JSON */ }
                failed = (data && data.message) || "SRKR AI couldn't answer right now. Please try again.";
            } else {
                failed = await readStream(response, answer, el);
            }
        } catch (error) {
            failed = "Couldn't reach SRKR AI. Check your internet and try again.";
        }

        answer.done = true;
        if (answer.content.trim()) {
            el.classList.remove("is-thinking");
            fill(el, answer);
            chat.push(userMessage, { role: "assistant", content: answer.content, sources: answer.sources });
            saveChat();
        } else {
            el.remove();
        }
        if (failed) notice(failed, "error");
        setBusy(false);
        log.scrollTop = log.scrollHeight;
        if (window.matchMedia("(pointer: fine)").matches) input.focus();
    }

    /* Reads the server-sent events: status, text, sources, done, error. */
    async function readStream(response, answer, el) {
        var reader = response.body.getReader();
        var decoder = new TextDecoder();
        var buffer = "";
        var error = null;
        var ended = false;
        var pending = false;

        function paint() {
            pending = false;
            if (answer.done) return; // the finished answer is already drawn
            el.classList.remove("is-thinking");
            el.innerHTML = '<div class="srkr-ask-text" data-no-te>' + render(answer.content) + '<span class="srkr-ask-caret"></span></div>';
            var nearBottom = log.scrollHeight - log.scrollTop - log.clientHeight < 120;
            if (nearBottom) log.scrollTop = log.scrollHeight;
        }

        function handle(event) {
            if (event.type === "text" && typeof event.text === "string") {
                answer.content += event.text;
                if (!pending) { pending = true; requestAnimationFrame(paint); }
            } else if (event.type === "status" && !answer.content) {
                var label = el.querySelector(".srkr-ask-status span");
                if (label) label.textContent = event.text;
            } else if (event.type === "sources" && Array.isArray(event.items)) {
                answer.sources = event.items.filter(function (s) {
                    return s && typeof s.url === "string" && /^https:\/\/([a-z0-9-]+\.)*srkrec\.ac\.in\//i.test(s.url);
                });
            } else if (event.type === "error") {
                error = event.message || "Something went wrong. Please try again.";
            } else if (event.type === "done") {
                ended = true;
            }
        }

        for (;;) {
            var chunk = await reader.read();
            if (chunk.done) break;
            buffer += decoder.decode(chunk.value, { stream: true });
            var parts = buffer.split("\n\n");
            buffer = parts.pop();
            parts.forEach(function (part) {
                part.split("\n").forEach(function (line) {
                    if (line.indexOf("data:") !== 0) return;
                    try { handle(JSON.parse(line.slice(5))); } catch (e) { /* skip a broken line */ }
                });
            });
        }
        if (!error && !ended) error = "The answer was cut off. Please ask again.";
        return error;
    }

    function open(question) {
        if (!dialog) build();
        draw();
        if (typeof dialog.showModal === "function") {
            if (!dialog.open) dialog.showModal();
        } else {
            dialog.setAttribute("open", "");
        }
        if (typeof question === "string" && question.trim()) {
            ask(question);
        } else if (window.matchMedia("(pointer: fine)").matches) {
            input.focus();
        }
        return true;
    }

    window.SRKRAsk = Object.freeze({ open: open });

    /* A small link under the place search, where students look first:
       if they can't find something, they can ask. */
    function addSearchLink() {
        var select = document.getElementById("destination");
        if (!select || document.querySelector(".srkr-ask-link")) return;
        var button = document.createElement("button");
        button.type = "button";
        button.className = "srkr-ask-link";
        button.innerHTML = '<span aria-hidden="true">✦</span><span>Can\'t find it? <b>Ask SRKR AI</b></span>';
        button.addEventListener("click", function () {
            var search = document.getElementById("destinationSearch");
            var typed = search && search.value.trim();
            open(typed && typed.length > 3 ? typed : undefined);
        });
        select.parentNode.insertBefore(button, select);
    }

    /* When the place search finds nothing, offer to ask the AI instead. */
    function watchSearch() {
        var list = document.getElementById("searchSuggestions");
        var search = document.getElementById("destinationSearch");
        if (!list || !search) return;
        function addRow() {
            if (!list.querySelector(".no-results") || list.querySelector(".srkr-ask-suggestion")) return;
            if (list.querySelector(".srkr-faculty-heading")) return; // faculty results are showing
            var query = search.value.trim();
            if (query.length < 3) return;
            var row = document.createElement("div");
            row.className = "search-suggestion srkr-ask-suggestion";
            row.setAttribute("role", "button");
            row.tabIndex = 0;
            row.innerHTML = '<span class="suggestion-icon" aria-hidden="true">✦</span>' +
                '<span class="suggestion-name"><b>Ask SRKR AI</b> <span data-no-te>“' + esc(query) + "”</span></span>";
            function go(event) {
                if (event.type === "keydown" && event.key !== "Enter" && event.key !== " ") return;
                event.preventDefault();
                event.stopPropagation();
                open(query);
            }
            row.addEventListener("click", go);
            row.addEventListener("keydown", go);
            list.appendChild(row);
        }
        new MutationObserver(addRow).observe(list, { childList: true });
    }

    function start() {
        addSearchLink();
        watchSearch();
        if (new URLSearchParams(location.search).get("ask")) setTimeout(open, 600);
    }
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
    else start();
})();
