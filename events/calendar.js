/* =========================================================
   SRKR Go — "Add to calendar" for events
   ---------------------------------------------------------
   Two plain links, no login and no data sent anywhere by us:
     • Google Calendar  (opens calendar.google.com with the event filled in)
     • Phone calendar   (an .ics file: iPhone, Android, Outlook)
   The .ics file has a reminder at 9 AM the day before.
   Events are all-day, from the first to the last day (IST).

   window.SRKRCalendar.buttons({
       id, title, start: "YYYY-MM-DD", end: "YYYY-MM-DD",
       location, details, url
   })  → HTML string
========================================================= */
(function () {
    "use strict";

    function esc(v) {
        return String(v == null ? "" : v).replace(/[&<>"']/g, function (c) {
            return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
        });
    }

    /* "2026-12-13" → "20261213"; plus whole days */
    function compact(isoDay, plusDays) {
        var p = String(isoDay).split("-").map(Number);
        var d = new Date(Date.UTC(p[0], p[1] - 1, p[2] + (plusDays || 0)));
        return d.getUTCFullYear() + String(d.getUTCMonth() + 1).padStart(2, "0") + String(d.getUTCDate()).padStart(2, "0");
    }

    function valid(ev) {
        return ev && ev.title && /^\d{4}-\d{2}-\d{2}$/.test(ev.start || "");
    }

    function googleUrl(ev) {
        var end = ev.end || ev.start;
        var q = new URLSearchParams({
            action: "TEMPLATE",
            text: ev.title,
            dates: compact(ev.start) + "/" + compact(end, 1),
            details: [ev.details, ev.url].filter(Boolean).join("\n\n"),
            location: ev.location || "S.R.K.R. Engineering College, Bhimavaram"
        });
        return "https://calendar.google.com/calendar/render?" + q.toString();
    }

    /* RFC 5545 text escaping and 75-octet line folding (approximate, by characters) */
    function icsText(v) {
        return String(v || "").replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
    }
    function fold(line) {
        var out = [];
        while (line.length > 74) { out.push(line.slice(0, 74)); line = " " + line.slice(74); }
        out.push(line);
        return out.join("\r\n");
    }

    function ics(ev) {
        var now = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+/, "");
        var lines = [
            "BEGIN:VCALENDAR",
            "VERSION:2.0",
            "PRODID:-//SRKR Go//Campus events//EN",
            "CALSCALE:GREGORIAN",
            "METHOD:PUBLISH",
            "BEGIN:VEVENT",
            "UID:" + icsText((ev.id || ev.title).replace(/\s+/g, "-")) + "@srkr-go",
            "DTSTAMP:" + now,
            "DTSTART;VALUE=DATE:" + compact(ev.start),
            "DTEND;VALUE=DATE:" + compact(ev.end || ev.start, 1),
            "SUMMARY:" + icsText(ev.title),
            "LOCATION:" + icsText(ev.location || "S.R.K.R. Engineering College, Bhimavaram"),
            "DESCRIPTION:" + icsText([ev.details, ev.url].filter(Boolean).join("\n\n")),
            ev.url ? "URL:" + ev.url : "",
            "BEGIN:VALARM",
            "ACTION:DISPLAY",
            "DESCRIPTION:" + icsText("Tomorrow: " + ev.title),
            "TRIGGER:-PT15H",
            "END:VALARM",
            "END:VEVENT",
            "END:VCALENDAR"
        ].filter(Boolean).map(fold);
        return lines.join("\r\n") + "\r\n";
    }

    function icsHref(ev) {
        return "data:text/calendar;charset=utf-8," + encodeURIComponent(ics(ev));
    }

    function fileName(ev) {
        return (String(ev.title).replace(/[^\w\- ]+/g, "").trim().replace(/\s+/g, "-").slice(0, 50) || "srkr-event") + ".ics";
    }

    function buttons(ev, cls) {
        if (!valid(ev)) return "";
        cls = cls || "pill-btn";
        return (
            '<a class="' + cls + ' cal-btn" href="' + esc(googleUrl(ev)) + '" target="_blank" rel="noopener" ' +
            'aria-label="Add ' + esc(ev.title) + ' to Google Calendar">📅 Google Calendar ↗</a>' +
            '<a class="' + cls + ' cal-btn" href="' + esc(icsHref(ev)) + '" download="' + esc(fileName(ev)) + '" ' +
            'aria-label="Add ' + esc(ev.title) + ' to your phone calendar">🔔 Phone calendar</a>'
        );
    }

    window.SRKRCalendar = Object.freeze({ buttons: buttons, googleUrl: googleUrl, ics: ics });
})();
