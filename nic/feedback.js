/**
 * =========================================================
 *  NIC 2026 — VISITOR FEEDBACK
 * ---------------------------------------------------------
 *  Quick feedback form on the NIC page: emoji rating, what
 *  the visitor used, home state and an optional comment.
 *
 *  Saved through SRKR Go's existing feedback backend
 *  (Supabase RPC `submit_srkr_feedback`), so NIC feedback
 *  appears with the rest of SRKR Go's community feedback,
 *  tagged "NIC 2026".
 *
 *  Depends on: nic-data.js (NIC_DATA.supabase), supabase-js.
 * =========================================================
 */

(function () {
    "use strict";

    const DATA = window.NIC_DATA;
    const root = document.getElementById("nicFeedback");
    if (!DATA || !root) return;

    const SENT_KEY = "nicFeedbackSent";
    const MAX_COMMENT = 400;

    const RATINGS = [
        { value: 1, emoji: "😞", label: "Poor" },
        { value: 2, emoji: "😐", label: "Okay" },
        { value: 3, emoji: "🙂", label: "Good" },
        { value: 4, emoji: "😀", label: "Great" },
        { value: 5, emoji: "🤩", label: "Loved it" }
    ];

    const FEATURES = ["Navigation", "Find my room", "Photo guide", "Washrooms", "User guide"];

    const STATES = [
        "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh", "Goa", "Gujarat",
        "Haryana", "Himachal Pradesh", "Jharkhand", "Karnataka", "Kerala", "Madhya Pradesh",
        "Maharashtra", "Manipur", "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Punjab",
        "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh",
        "Uttarakhand", "West Bengal", "Andaman & Nicobar Islands", "Chandigarh",
        "Dadra & Nagar Haveli and Daman & Diu", "Delhi", "Jammu & Kashmir", "Ladakh",
        "Lakshadweep", "Puducherry"
    ];

    const state = { rating: 0, features: new Set() };


    /* ---------------- RENDER ---------------- */
    root.innerHTML = `
        <form class="fb-form" novalidate>
            <fieldset class="fb-rating">
                <legend>How was SRKR Go for you? <span lang="hi">आपका अनुभव कैसा रहा?</span></legend>
                <div class="fb-faces" role="radiogroup" aria-label="Rating">
                    ${RATINGS.map((r) => `
                        <button type="button" class="fb-face" role="radio" aria-checked="false" data-rating="${r.value}" aria-label="${r.label}">
                            <span class="fb-emoji">${r.emoji}</span>
                            <small>${r.label}</small>
                        </button>`).join("")}
                </div>
            </fieldset>

            <div class="fb-more" hidden>
                <p class="fb-label">What did you use? <small>(optional)</small></p>
                <div class="fb-chips">
                    ${FEATURES.map((f) => `<button type="button" class="fb-chip" aria-pressed="false" data-feature="${f}">${f}</button>`).join("")}
                </div>

                <label class="fb-label" for="fbState">Your state <small>(optional)</small></label>
                <select id="fbState" class="fb-input">
                    <option value="">Select your state</option>
                    ${STATES.map((s) => `<option>${s}</option>`).join("")}
                </select>

                <label class="fb-label" for="fbComment">Anything we can improve? <small>(optional)</small></label>
                <textarea id="fbComment" class="fb-input" rows="3" maxlength="${MAX_COMMENT}"
                    placeholder="A wrong turn, a missing room, or what you liked…"></textarea>
                <p class="fb-count" aria-live="polite">0 / ${MAX_COMMENT}</p>

                <button type="submit" class="fb-submit">Send feedback</button>
                <p class="fb-status" role="status"></p>
            </div>
        </form>
        <div class="fb-thanks" hidden>
            <span class="fb-thanks-emoji">🙏</span>
            <h3>Thank you!</h3>
            <p>Your feedback helps make SRKR Go better for everyone. <span lang="hi">धन्यवाद!</span></p>
            <button type="button" class="fb-again link-btn">Send another</button>
        </div>`;

    const $ = (sel) => root.querySelector(sel);
    const form = $(".fb-form");
    const more = $(".fb-more");
    const comment = $("#fbComment");
    const status = $(".fb-status");
    const submit = $(".fb-submit");


    /* ---------------- INTERACTION ---------------- */
    root.querySelectorAll(".fb-face").forEach((btn) =>
        btn.addEventListener("click", () => {
            state.rating = Number(btn.dataset.rating);
            root.querySelectorAll(".fb-face").forEach((b) => {
                const on = b === btn;
                b.classList.toggle("on", on);
                b.setAttribute("aria-checked", String(on));
            });
            if (more.hidden) {
                more.hidden = false;
                more.classList.add("fb-reveal");
            }
            status.textContent = "";
        }));

    root.querySelectorAll(".fb-chip").forEach((chip) =>
        chip.addEventListener("click", () => {
            const f = chip.dataset.feature;
            if (state.features.has(f)) state.features.delete(f); else state.features.add(f);
            chip.setAttribute("aria-pressed", String(state.features.has(f)));
        }));

    comment.addEventListener("input", () => {
        $(".fb-count").textContent = `${comment.value.length} / ${MAX_COMMENT}`;
    });

    $(".fb-again").addEventListener("click", () => showForm());


    /* ---------------- SUBMIT ---------------- */
    /** Builds the single message stored by submit_srkr_feedback. */
    function buildMessage() {
        const r = RATINGS.find((x) => x.value === state.rating);
        const parts = [`[NIC 2026] ${"★".repeat(r.value)}${"☆".repeat(5 - r.value)} ${r.label}`];
        const st = $("#fbState").value;
        if (st) parts.push(`State: ${st}`);
        if (state.features.size) parts.push(`Used: ${[...state.features].join(", ")}`);
        const text = comment.value.trim();
        if (text) parts.push(text);
        return parts.join(" · ");
    }

    form.addEventListener("submit", async (e) => {
        e.preventDefault();
        if (!state.rating) {
            status.textContent = "Please pick a rating first.";
            return;
        }

        const client = DATA.supabase();
        if (!client || typeof client.rpc !== "function") {
            status.textContent = "Can't reach the server right now. Please check your internet and try again.";
            return;
        }

        submit.disabled = true;
        submit.textContent = "Sending…";
        status.textContent = "";

        try {
            const { error } = await client.rpc("submit_srkr_feedback", {
                p_category: state.rating <= 2 ? "website" : "suggestion",
                p_location_name: "NIC 2026",
                p_message: buildMessage(),
                p_device: window.srkrDeviceId?.() ?? null
            });
            if (error) throw error;

            try { localStorage.setItem(SENT_KEY, new Date().toISOString()); } catch (err) { /* private mode */ }
            showThanks();
        } catch (err) {
            console.error("NIC feedback:", err);
            status.textContent = "Couldn't send your feedback. Please try again.";
        } finally {
            submit.disabled = false;
            submit.textContent = "Send feedback";
        }
    });


    /* ---------------- STATES ---------------- */
    function showThanks() {
        form.hidden = true;
        $(".fb-thanks").hidden = false;
    }

    function showForm() {
        state.rating = 0;
        state.features.clear();
        form.reset();
        root.querySelectorAll(".fb-face").forEach((b) => { b.classList.remove("on"); b.setAttribute("aria-checked", "false"); });
        root.querySelectorAll(".fb-chip").forEach((c) => c.setAttribute("aria-pressed", "false"));
        $(".fb-count").textContent = `0 / ${MAX_COMMENT}`;
        more.hidden = true;
        status.textContent = "";
        form.hidden = false;
        $(".fb-thanks").hidden = true;
    }

    /* Already sent from this phone → show the thank-you card */
    try { if (localStorage.getItem(SENT_KEY)) showThanks(); } catch (e) { /* ignore */ }
})();
