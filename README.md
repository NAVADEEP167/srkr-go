# SRKR Go 🧭

**Smart campus navigation for Sagi Ramakrishnam Raju Engineering College (SRKR), Bhimavaram.**

SRKR Go is a student-built campus navigation web app (PWA). Students, visitors and event guests use it to find buildings, classrooms, facilities and faculty, and to walk there with live GPS guidance. It also brings the college's events and student information into one place.

🌐 **Live site:** [navadeep167.github.io/srkr-go](https://navadeep167.github.io/srkr-go/)
🇮🇳 **NIC 2026 guide:** [navadeep167.github.io/srkr-go/nic/](https://navadeep167.github.io/srkr-go/nic/)
🎉 **Campus events:** [navadeep167.github.io/srkr-go/events/](https://navadeep167.github.io/srkr-go/events/)

## Features

### Navigation
- 🔎 **Smart search**: one search box for places, classrooms, facilities and **faculty**. Type a name such as "kishore", a role such as "hod" or "warden", or a department, and SRKR Go walks you to that person's room. Search also handles aliases, typos and voice input.
- 🧭 **Live navigation**: turn-by-turn walking routes on the campus road network. A turn card shows the next move with an arrow and the distance to it ("Turn left · 42 m" → "Get ready to turn left" → "Turn left now"), plus remaining distance, walking time and a progress bar for the whole trip. If you leave the path it says so and reroutes, and voice guidance reads each new instruction. On arrival you get a trip summary (steps, pace, distance and time).
- 🗺️ **Interactive campus map**: surveyed block outlines, entrances and points of interest. The map is limited to the SRKR campus.
- ⚡ **Quick facilities**: the nearest washroom, water refill point or tea counter.
- 🔗 **Share a place**: a **Share this place** button under any destination sends a link (WhatsApp or anywhere) that opens SRKR Go already routing there.
- 🚶 **Walking time**: search results and Explore Campus show "≈ N min walk" from where you are, measured along the campus roads.
- 📱 **QR starting points**: start from a fixed spot with `?start=<location-id>`, or open straight into a route with `?go=<location-id>`.

### Tools tab
- ✦ **Ask SRKR AI**: a chat where students ask anything about the college: rooms, faculty, food prices, buses, hostels, clubs, exams, admissions. It answers from SRKR Go's own campus data and, when that isn't enough, looks at the official site srkrec.ac.in and links the pages it used. Answers stream in, follow-up questions work, and any campus place it names gets a **Navigate** button. It answers in Telugu too. Open it from the Tools tab, the home dashboard, the "Can't find it?" link under the place search, or a search that finds no place. 10 questions per phone per day.
- 🧰 **Every tool in one place**: search box, group chips (Find, Campus info, My stuff, Help), a "Recently used" row and a one-tap **Need help now?** strip.
- 🏫 **Campus info**, from the official college website:
  - Help & emergency numbers (anti-ragging, women helpline, grievances).
  - Hostels and wardens.
  - Academic calendar.
  - Library (OPAC, e-journals).
  - Student clubs.
  - Transport.
  - Well-being & sports.
  - Wi-Fi & CITI.

  Each card has call and mail links and **Navigate** buttons.
- ⭐ **Personal and community tools**: favorites, recent places, Freshers Mode, campus alerts, GO FAN community photos and feedback.

### Events
- 📅 **Add to calendar**: every upcoming event (college events and NIC) has **Google Calendar** and **Phone calendar** buttons. The phone calendar file (.ics) includes a reminder the day before.
- 🎉 **Events mode**: each event gets a page with its venues. While an event is on, the home screen shows a banner for it. `?event=<id>` opens SRKR Go limited to that event's venues.
- 🔄 **Auto-sync with srkrec.ac.in**: events published on the college website appear in SRKR Go automatically, matched to the right building. This uses a 30-minute cache and also works offline.
- 🇮🇳 **National Integration Camp 2026**: a dedicated guide for the camp (13–19 Dec 2026) with:
  - room finder,
  - S Block photo-by-photo indoor routes,
  - 11 languages,
  - walking times,
  - a camp-day tracker,
  - feedback,
  - a special navigation mode (`?nic=1`).

### App
- 🧭 **Navigation first**: after the intro, search and the campus map are the first thing on screen at every size. Live events are one slim row (with "+N more"), and the greeting dashboard sits below the map. New visitors get a choice, never a gate: a one-minute guide or straight into the app.
- 🎬 **Intro: campus flight**: a scroll-driven intro where a camera flies over SRKR's real campus plan (drawn from the app's own building and road data). A route draws itself from the main gate to the hostels, standing pins and a big stop number move at different depths, and each stop shows one feature (navigation, search, campus info, events and more). In the Aurora Night colours (`srkr-intro-aurora.css`), the campus plan glows in neon violet, cyan and pink under drifting aurora skies, a radar sweep turns over it, the route glows with a bright comet, pins glow, the title shimmers, and each stop's glass card has a turning edge of light. Tap **Watch the trailer** to let it play by itself, or press **Esc** to skip. It plays on the first visit only; after that SRKR Go opens straight to the app, and **Tools → Watch the intro** replays it.
- 🖥️ **App shell**: on laptops the tab bar becomes a top navigation bar (Home, Tools, Alerts, Manual, Events, NIC 2026, Find a place). The home screen opens with a live dashboard: a greeting, quick actions, and live stats (active users, students, places mapped, events this fortnight, campus weather). The footer is a full site footer with links, an install button and the developer credits.
- 🌌 **Depth everywhere**: the page sits in a 3D world: slow aurora glows, a perspective grid floor you fly over as you scroll, a campus skyline on the horizon and floating map shapes, each at its own speed with scrolling, the mouse and phone tilt. A soft glow follows your finger or mouse. Cards, tool tiles, panel cards and footer links tilt toward the pointer and catch a light sheen; the header, dashboard and footer bend away like pages on a drum as they scroll past; sections rise into view in 3D; and sheets, panels and the Tools list swing in, and the map frame casts a moving shadow (the map itself never moves). On phones the world moves twice as far with tilt, every tap sends out a glowing ripple with sparks, cards have a ring of light around their edge that turns while you touch them, and a fast scroll stretches the starfield into warp streaks. The headings shimmer in the Aurora gradient, a band of light sweeps across **Find My Route**, a scan line glides down the map frame and soft lights drift inside the main cards. Everything that moves is animated with transform or opacity only (no moving blur, blend modes or repainting), nothing on the page runs while the intro covers it, and a phone that still can't keep up switches itself to the lighter version. Slow phones get a lighter version; "reduce motion" and the footer's **Motion: Off** switch turn it all off. (`srkr-depth.js/.css`)
- 📱 **Responsive**: a single column on phones, a taller map on tablets, and the search and map side by side on laptops and big screens.
- 🌐 **తెలుగు**: switch the whole app to Telugu from the top of the Tools tab: tab bar, Tools, the home card, Campus info sheets and every panel (feature panels, feedback, faculty finder, quick facilities, user manual).
- 📴 **Installable and works offline**: a service worker caches the app, including the NIC 2026 page and the map and database libraries (Leaflet and supabase-js ship with the app in `vendor/`, so a blocked or slow CDN can't break the map). Map tiles you have already seen are saved, so the campus map still shows with weak or no network. If the map library ever fails to load, the page says so with a **Reload** button.
- 🚀 **Home-screen shortcuts**: long-press the installed SRKR Go icon to jump to Find Faculty, Need help, Campus events or NIC 2026 (`?tool=<id>` and `?info=<card>` links).
- 🌗 **Aurora Night theme**: deep space indigo with violet, cyan and pink glows in dark mode, and an iridescent violet → sky → orchid gradient on the main buttons; lavender white with violet → blue buttons in light mode. Body text meets WCAG AA contrast in both. Switch it by pulling the cord of a hanging brass pendant lamp (the lamp swings, and the bulb lights up in light mode). Fonts: Inter, Archivo and JetBrains Mono. There is also a built-in 📖 **user manual**.

## Built with

- **HTML, CSS and vanilla JavaScript**, with no framework and no build step.
- [Leaflet](https://leafletjs.com/) for the interactive map.
- [OpenStreetMap](https://www.openstreetmap.org/copyright) for map data.
- [Supabase](https://supabase.com/) for counters, alerts, feedback and GO FAN.
- The public events feed of [srkrec.ac.in](https://www.srkrec.ac.in/events/) for college events.

## Project structure

```text
srkr-go/
├── index.html                # Main application page
├── style.css                 # Main styles (theme tokens, layout, Tools tab)
├── srkr-error-report.js      # Device key + crash reports to Supabase (loads first)
├── data/menus.js             # Cafeteria and Porsch food menus (data only)
├── script.js                 # Map, search, routing, navigation, faculty directory
├── srkr-features.js/.css     # Campus feature panels (near me, explore, favorites…)
├── srkr-intro-aurora.css     # Intro in the Aurora Night colours (neon plan, aurora sky, radar sweep)
├── srkr-depth.js/.css        # 3D background world, card tilt, rise-in and map frame depth
├── srkr-tabbar.js            # Bottom tab bar and the Tools tab
├── srkr-faculty-search.js    # Faculty results in the main search
├── srkr-campus-info.js/.css  # Campus info sheets (help, hostels, library…)
├── srkr-ask.js/.css          # Ask SRKR AI chat (talks to the srkr-ask function)
├── srkr-events.js            # Event banners, ?event= mode, ?go= links
├── srkr-extras.js/.css       # Share a place, walking time, ?tool= links
├── srkr-intro.js/.css        # Welcome intro (campus flight camera, scenes, autoplay)
├── srkr-shell.js/.css        # Desktop top nav, live home dashboard, site footer
├── srkr-i18n.js              # English ⇄ Telugu switch
├── srkr-nic-mode.js          # NIC 2026 navigation mode (?nic=1)
├── srkr-responsive.js/.css   # Layout for small phones, tablets and desktops
├── srkr-voice-guidance.js    # Spoken turn-by-turn directions
├── user-manual.js/.css       # Built-in user manual
├── service-worker.js         # Offline cache (PWA)
├── vendor/                   # Leaflet 1.9.4 and supabase-js 2.120.1 (exact released files)
├── events/                   # Events pages, event data, college events sync, add to calendar
├── nic/                      # NIC 2026 guide (page, data, indoor photo routes)
├── assets/                   # Images, icons, emblem
├── supabase/                 # Supabase edge functions (go-fan, srkr-ask) and database migrations
├── scripts/                  # build-ai-knowledge.js: app data -> data/ai-knowledge.md for the AI
├── tests/                    # Automated browser tests (npm test)
├── docs/                     # Guides, such as splitting script.js
├── LICENSE                   # MIT License
└── README.md
```

## Adding an event

Open `events/events-data.js`, copy the template at the bottom of the list, then fill in the name, dates and venues, using location ids from `campusLocations` in `script.js`. The event then gets:
- its own page at `events/?id=<id>`,
- a home-screen banner while it is on,
- a navigation mode limited to its venues.

Events published on the college website appear on their own. They don't need an entry here.

## Run locally

1. Clone the repository:

   ```bash
   git clone https://github.com/NAVADEEP167/srkr-go.git
   cd srkr-go
   ```

2. Start a local web server. In VS Code, right-click `index.html` and choose **Open with Live Server**. Or run:

   ```bash
   python -m http.server 8000
   ```

3. Open [http://localhost:8000](http://localhost:8000) and allow location access. GPS navigation needs a supported browser and a position inside the SRKR campus.

> Opening `index.html` directly as a file stops location features from working. Use a local server instead.

## Tests

Automated browser tests live in `tests/` and run on GitHub Actions after every push (the ✓ or ✗ next to each commit). To run them on your own computer (needs Node.js and Python):

```bash
npm install
```

```bash
npx playwright install chromium
```

```bash
npm test
```

They check that:

- no secret keys are committed;
- every page has a Content-Security-Policy, and outside libraries are pinned to an exact version with an integrity hash that matches the real file;
- the home, NIC and events pages load without errors or blocked files;
- nothing scrolls sideways from 320 px phones to 1920 px screens;
- a first-time visitor can always get from the intro into the app;
- every destination gets a route, and walking one counts down to the arrival question.

The tests never contact the live database or other outside sites.

**Before every deploy, run `npm run bump`.** It raises the file version in `service-worker.js` and `index.html` together. The main page loads every file as `file?v=N`, so after an update a phone can't mix an old cached `script.js` with the new page (this once crashed the app on two phones; the crash reports caught it).

**Adding an outside site?** List it in the Content-Security-Policy `<meta>` tag at the top of each HTML page, or the browser will block it. When you update Leaflet or Supabase, update the version and the `integrity` hash together; the tests will tell you if they don't match.

## Crash reports

`srkr-error-report.js` loads first on every page. If something crashes in a visitor's browser, it sends a short report (the error message, file, line, page path and browser) to the `client_errors` table in Supabase. It sends no location, no search text and no personal data, at most 5 reports per visit, and the database rate-limits each device. Reports are skipped on `localhost`, and reports older than 30 days are deleted.

**To read them:** Supabase dashboard → **Table Editor** → `client_errors`, newest first. The same error showing up from many browsers means a real bug. `app_version` is when that version of the site was deployed.

The database change is saved in `supabase/migrations/`.

## Backups

Supabase's free plan does not keep backups you can restore. Feedback, alerts and GO FAN posts only exist in the database, so export them **once a month** (and before any big database change):

1. Open the Supabase dashboard → your project → **Table Editor**.
2. For each table that holds data people wrote: `feedback_posts`, `feedback_votes`, `campus_alerts`, `go_fan_posts`, `site_stats`, open it and choose **Export → Export table as CSV**.
3. GO FAN photos are files, not table rows: download them from **Storage** too.
4. Put the files in a dated folder (for example `srkr-go-backup-2026-12`) somewhere private, such as your Google Drive. **Don't commit them to GitHub**: this repository is public, and `backups/` is in `.gitignore` in case you keep a copy here.

**To restore:** in the Table Editor, open the empty table and choose **Insert → Import data from CSV**.

The code needs no backup: every version is in git, and any commit can be restored.

## Splitting script.js

`script.js` is being split into smaller files, one section at a time. The food menus are already in `data/menus.js`. See [docs/splitting-script-js.md](docs/splitting-script-js.md) for the steps and the next pieces to move.

## Backend

Alerts, feedback, counters and GO FAN use a Supabase project. This repository does not fully set up that backend: the database tables, Row Level Security policies, RPC functions and the `go-fan` Edge Function have to be created in your own project.

The `go-fan` Edge Function's code is in `supabase/functions/go-fan/`, and later database changes are in `supabase/migrations/`.

### Ask SRKR AI (`srkr-ask`)

**Switched off for now:** no AI key is set up, so the chat and every way into it are hidden (`ENABLED = false` at the top of `srkr-ask.js`). To turn it on, save a `GEMINI_API_KEY` (or `ANTHROPIC_API_KEY`) secret for the function and set `ENABLED = true`.

The chat calls the `srkr-ask` Edge Function (`supabase/functions/srkr-ask/`). It works with either AI, chosen by which secret is set:

- **Google Gemini (free):** secret `GEMINI_API_KEY`, from https://aistudio.google.com ("Get API key"; no card needed). The function picks the newest Gemini "flash" model from Google's model list (or set `GEMINI_MODEL`). Google's free tier has its own per-minute and per-day limits, and, as far as we know, Google may use free-tier questions to improve its products, so the chat asks students not to type personal details.
- **Claude (paid):** secret `ANTHROPIC_API_KEY`, from https://platform.claude.com. Uses `claude-haiku-5-5` through the official Anthropic SDK, with the campus data cached. If both secrets are set, Claude is used.

For both:

- **What it knows:** `data/ai-knowledge.md`, about 100 KB of text built from the app's own data (places and what is near each, blocks and rooms, the faculty directory, menus and prices, the campus info cards, events). It is sent with every question as the system prompt. For anything else it may search the web and open pages, limited to **srkrec.ac.in** (Claude enforces the domain; Gemini is told to use `site:srkrec.ac.in`, and the app shows only srkrec.ac.in sources). It is told to say when it doesn't know instead of guessing.
- **When the app's data changes**, rebuild the knowledge and merge it to `main`. The function reads that file from GitHub (refreshed every hour), so it needs no redeploy:
  ```bash
  node scripts/build-ai-knowledge.js
  ```
- **Setup:** deploy the function with "Verify JWT" off (see `supabase/config.toml`), and add the key as a secret under Edge Functions → Secrets in the Supabase dashboard. Never put a key in the frontend or in git.
- **Limits:** 10 questions per phone a day, 300 per network (the campus Wi-Fi) and 500 for everyone together, using the same `srkr_rate_limit_for_client` counter as GO FAN. A blocked question never reaches the AI.
- **Privacy:** the question, the last few chat messages and the device key go to the function; the question and chat go to Google (Gemini) or Anthropic (Claude) to be answered. Nothing is stored by SRKR Go apart from the daily counters. The chat stays in the browser tab only (sessionStorage).

### Lockouts and limits on campus Wi-Fi

Everyone on the campus Wi-Fi shares one public IP address, so limits keyed by IP would let one person lock out everyone. Instead, each browser makes a random **device key** once (`window.srkrDeviceId()` in `srkr-error-report.js`, kept in localStorage) and sends it with limited calls. The database stores only a hash of it.

- **Host password:** 2 wrong tries block that **device** for 1 hour. 10 wrong tries from one **network** in an hour block that network for an hour, so changing the device key doesn't help an attacker. A phone where the host password was entered correctly in the last 30 days is never blocked by other people's wrong tries.
- **Feedback:** 10 per device and 200 per network every 10 minutes. **Votes:** 120 per device, 3000 per network. **Crash reports:** 20 per device, 300 per network. **GO FAN uploads:** 5 per device and 60 per network an hour.

Any key in the frontend must be a **public/publishable key**, never a service-role or secret key. Protect data with Row Level Security.

### Outside requests and how often they happen

| Request | Used for | When / limit in the app |
|---|---|---|
| `increment_site_users`, `site_stats` | Visitor counter | Once per browser, then a read on page load |
| `heartbeat_srkr_active_user` | "Active now" count | Every 30 s while the tab is visible, at most one per 10 s |
| `feedback_posts` (read) + live updates | Community feedback | On open (reused for 20 s); live changes merged into one reload per 1.5 s, only while feedback is open |
| `submit_srkr_feedback`, `cast_srkr_feedback_vote` | Send feedback, vote | Button locked while sending; a vote updates its counts without reloading the list |
| `verify_srkr_host`, `srkr_host_*` | Host replies, deletes, alerts | Button locked while checking, so a double tap is one try |
| `campus_alerts` (read) | Campus alerts panel | On open; repeated refresh taps share one request |
| `go-fan` Edge Function | Photo gallery, uploads, host queue | A destination's photos are fetched once and kept 2 min; only the newest gallery answer is shown |
| `srkr-ask` Edge Function | Ask SRKR AI | Only when a question is sent; one at a time (Send is locked while answering); 10 per phone a day |
| `log_client_error` | Crash reports | At most 5 per visit, each crash once |
| Open-Meteo | Rain on the map | Every 15 min, kept 10 min when you come back to the tab |
| SRKR college events feed | College events | Kept 30 min in the browser |

Searches (places, faculty) run on data already in the app and make no requests.

## Data accuracy and privacy

- Campus coordinates and room details come from manual surveys and may contain errors. Please report corrections through the issue tracker or the in-app feedback.
- Campus info (phone numbers, wardens, fees, calendars) is copied from [srkrec.ac.in](https://www.srkrec.ac.in) and shows the date it was checked. The college website is the authority. Transport fees there are marked as indicative.
- The faculty directory shows names and professional details for student reference only. It does not publish personal phone numbers or track anyone's location.
- The Telugu translation covers the main screens and all panels. Place names, faculty names, designations and departments stay in English, and text people write (feedback, host replies, alerts, photo captions) is never translated. Corrections are welcome through the in-app feedback.
- **Add to calendar** and **Share** are plain links: SRKR Go sends nothing to a server for them. Saved map tiles stay on your device.
- SRKR Go is a student project and is **not an official SRKR Engineering College product**.

## Author

**Kothapalli Navadeep Kumar**
1st Year B.Tech, Computer Science and Information Technology (CSIT), SRKR Engineering College

## License

The **source code** is released under the [MIT License](LICENSE). © 2026 Kothapalli Navadeep Kumar.

The MIT License covers the code only. These belong to their owners and are **not** covered by it:

- The **SRKR name, emblem and logo** belong to S.R.K.R. Engineering College, Bhimavaram.
- **Campus information and college events** come from [srkrec.ac.in](https://www.srkrec.ac.in) and belong to the college.
- **Photos** (`nic/photos/`, GO FAN uploads) belong to the people who took them. Don't reuse them outside SRKR Go without permission.
- **Map data** is © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), available under the Open Database License (ODbL).
- **Leaflet** (BSD-2-Clause) and **Supabase JS** (MIT) keep their own licenses.

If you fork SRKR Go for another campus, replace the SRKR branding, data and photos with your own.
