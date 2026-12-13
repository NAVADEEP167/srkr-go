/* SRKR GO — VOICE GUIDANCE + HAPTICS */
(function () {
    "use strict";

    var synth = window.speechSynthesis;
    if (!synth || typeof SpeechSynthesisUtterance === "undefined") return;

    var KEY = "srkrVoiceGuidance";
    var enabled = true;
    try { enabled = localStorage.getItem(KEY) !== "off"; } catch (e) {}

    var panel = document.querySelector(".srkr-navigation-panel");
    var instruction = document.getElementById("srkrNavigationInstructionText");
    var statusBox = document.getElementById("srkrNavigationStatus");
    var topRow = document.querySelector(".srkr-navigation-top");
    var icon = document.getElementById("srkrNavigationIcon");
    if (!panel || !instruction || !statusBox || !topRow) return;

    // Phones only allow speech after a tap.
    document.addEventListener("click", function () {
        try {
            var u = new SpeechSynthesisUtterance(" ");
            u.volume = 0;
            synth.speak(u);
        } catch (e) {}
    }, { once: true, capture: true });

    function clean(text) {
        return String(text || "")
            .replace(/[^\p{L}\p{N}\s.,'’-]/gu, " ")
            .replace(/\s+/g, " ").trim();
    }

    function speak(text) {
        text = clean(text);
        if (!enabled || !text) return;
        try {
            synth.cancel();
            var u = new SpeechSynthesisUtterance(text);
            u.lang = "en-IN";
            synth.speak(u);
        } catch (e) {}
    }

    function buzz(pattern) {
        if (enabled && navigator.vibrate) navigator.vibrate(pattern);
    }

    // Speak only when the instruction itself changes, not every metre.
    var lastKey = "", lastAt = 0;

    new MutationObserver(function () {
        if (!panel.classList.contains("visible")) return;
        var text = (instruction.dataset.speak || instruction.textContent).trim();
                if (
            !text ||
            text === "Follow the route" ||
            /updating guidance|waiting for movement/i.test(text)
        ) return;

        var key = text.replace(/\d+(\.\d+)?\s*(km|m)\b/gi, "#");
        if (key === lastKey || Date.now() - lastAt < 2500) return;

        lastKey = key;
        lastAt = Date.now();
        speak(text);
        if (/\bnow\b|get ready/i.test(text)) buzz(70);
    }).observe(instruction, { childList: true, characterData: true, subtree: true });

    var arrived = false, lastOff = 0;

    new MutationObserver(function () {
        var text = statusBox.textContent || "";

        if (/Destination Reached/i.test(text)) {
            if (!arrived) {
                arrived = true;
                speak("You have arrived at your destination.");
                buzz([90, 50, 90, 50, 220]);
            }
            return;
        }

        arrived = false;

        if (/away from the route/i.test(text) && Date.now() - lastOff > 20000) {
            lastOff = Date.now();
            speak("You are off route. Recalculating.");
            buzz([120, 60, 120]);
        }
    }).observe(statusBox, { childList: true, subtree: true, characterData: true });

    new MutationObserver(function () {
        if (!panel.classList.contains("visible")) {
            synth.cancel();
            lastKey = "";
            arrived = false;
        }
    }).observe(panel, { attributes: true, attributeFilter: ["class"] });

    // Mute button inside the navigation panel
    var button = document.createElement("button");
    button.type = "button";
    button.className = "srkr-voice-toggle";

    function paint() {
        button.textContent = enabled ? "🔊" : "🔇";
        button.setAttribute("aria-pressed", String(enabled));
        button.setAttribute("aria-label",
            enabled ? "Mute voice guidance" : "Turn on voice guidance");
    }

    button.addEventListener("click", function () {
        enabled = !enabled;
        try { localStorage.setItem(KEY, enabled ? "on" : "off"); } catch (e) {}
        if (!enabled) synth.cancel();
        paint();
    });

    paint();
    topRow.insertBefore(button, icon || null);
})();