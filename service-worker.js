"use strict";

const VERSION = "40";
const CACHE_NAME = `srkr-go-pwa-v${VERSION}`;

// Map tiles the visitor has already seen, so the campus map still shows
// with weak or no network. Kept across app updates; capped in size.
const TILE_CACHE = "srkr-go-tiles-v1";
const TILE_LIMIT = 700;

// Files the main page (index.html) loads. index.html asks for each one
// as "file?v=VERSION", so after an update an old cached copy can never be
// mixed with the new page. Change VERSION with `npm run bump`, which also
// updates index.html; tests/static.spec.js checks the two match.
const PAGE_FILES = [
    "./srkr-error-report.js",
    "./style.css",
    "./srkr-intro.css",
    "./srkr-intro-aurora.css",
    "./srkr-features.css",
    "./user-manual.css",
    "./srkr-intro.js",
    "./srkr-loaders.js",
    "./data/menus.js",
    "./script.js",
    "./srkr-features.js",
    "./parallax.js",
    "./srkr-depth.js",
    "./srkr-depth.css",
    "./user-manual.js",
    "./srkr-app-navigation.js",
    "./srkr-tabbar.js",
    "./nic/nic-data.js",
    "./srkr-nic-mode.js",
    "./events/events-data.js",
    "./events/college-events.js",
    "./srkr-events.js",
    "./srkr-faculty-search.js",
    "./srkr-campus-info.js",
    "./srkr-ask.js",
    "./srkr-ask.css",
    "./srkr-i18n.js",
    "./srkr-extras.js",
    "./srkr-extras.css",
    "./srkr-shell.js",
    "./srkr-responsive.css",
    "./srkr-shell.css",
    "./srkr-responsive.js",
    "./srkr-voice-guidance.js",
    "./pwa-register.js"
];

// Everything else kept for offline use.
const OTHER_FILES = [
    "./",
    "./index.html",
    "./manifest.webmanifest",
    "./favicon.svg",
    "./srkr-campus-info.css",
    "./events/events-mode.css",
    "./events/",
    "./events/index.html",
    "./events/event.js",
    "./events/events.css",
    "./events/calendar.js",
    "./nic/nic-mode.css",
    "./assets/srkr-emblem.png",
    "./assets/pwa-192.png",
    "./assets/pwa-512.png",
    "./assets/apple-touch-icon.png",
    // The map and database libraries ship with the app (not from a CDN), so
    // they are always cached for offline use. Their files never change.
    "./vendor/leaflet/leaflet.css",
    "./vendor/leaflet/leaflet.js",
    "./vendor/leaflet/images/layers.png",
    "./vendor/leaflet/images/layers-2x.png",
    "./vendor/leaflet/images/marker-icon.png",
    "./vendor/leaflet/images/marker-icon-2x.png",
    "./vendor/leaflet/images/marker-shadow.png",
    "./vendor/supabase.js",
    // NIC 2026 page, so it opens offline even if never visited online
    "./nic/",
    "./nic/index.html",
    "./nic/nic.css",
    "./nic/indoor.css",
    "./nic/nic.js",
    "./nic/indoor.js",
    "./nic/manual.js",
    "./nic/feedback.js",
    "./srkr-error-report.js"
];

const APP_FILES = [
    ...OTHER_FILES,
    ...PAGE_FILES.map(file => `${file}?v=${VERSION}`)
];

self.addEventListener("install", event => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => cache.addAll(APP_FILES))
            .then(() => self.skipWaiting())
    );
});

self.addEventListener("activate", event => {
    event.waitUntil(
        caches.keys()
            .then(keys => Promise.all(
                keys
                    .filter(key =>
                        key.startsWith("srkr-go-pwa-") &&
                        key !== CACHE_NAME
                    )
                    .map(key => caches.delete(key))
            ))
            .then(() => self.clients.claim())
    );
});

self.addEventListener("fetch", event => {
    const request = event.request;

    if (request.method !== "GET") return;

    const url = new URL(request.url);

    // OpenStreetMap tiles: serve the saved copy at once, refresh it in the
    // background (stale-while-revalidate). Offline, the saved copy is used.
    if (/^[abc]?\.?tile\.openstreetmap\.org$/.test(url.hostname)) {
        event.respondWith(tileResponse(event, request));
        return;
    }

    // Never intercept other external resources or APIs.
    if (url.origin !== self.location.origin) return;

    if (
        url.pathname.includes("/rest/v1/") ||
        url.pathname.includes("/functions/v1/") ||
        url.pathname.includes("/auth/v1/") ||
        url.pathname.includes("/storage/v1/")
    ) return;

    // NIC 2026 and the events pages have their own pages and data files.
    const isSubPage =
        url.pathname.includes("/nic/") || url.pathname.includes("/events/");

    // Navigation: network first, cached app fallback.
    if (request.mode === "navigate") {
        event.respondWith(
            fetch(request)
                .then(response => {
                    // NIC / events pages keep their own offline copy
                    if (response.ok && isSubPage) {
                        const nicCopy = response.clone();
                        caches.open(CACHE_NAME)
                            .then(cache => cache.put(request, nicCopy));
                    }
                    // Only the main app page is the app's offline fallback
                    if (response.ok && !isSubPage) {
                        const copy = response.clone();
                        caches.open(CACHE_NAME)
                            .then(cache =>
                                cache.put("./index.html", copy)
                            );
                    }
                    return response;
                })
                .catch(async () => {
                    if (isSubPage) {
                        const nicPage = await caches.match(request, { ignoreSearch: true });
                        if (nicPage) return nicPage;
                    }
                    return (
                        await caches.match("./index.html")
                    ) || Response.error();
                })
        );
        return;
    }

    // NIC 2026 and events files: network first, so visitors always get the
    // latest version after an update; the cached copy is only the offline fallback.
    if (isSubPage) {
        event.respondWith(
            fetch(request)
                .then(response => {
                    if (response.ok && response.type === "basic") {
                        const copy = response.clone();
                        caches.open(CACHE_NAME)
                            .then(cache => cache.put(request, copy));
                    }
                    return response;
                })
                .catch(async () =>
                    (await caches.match(request, { ignoreSearch: true })) ||
                    Response.error()
                )
        );
        return;
    }

    // Local application assets: cache first.
    event.respondWith(
        caches.match(request).then(cached => {
            if (cached) return cached;

            return fetch(request).then(response => {
                if (
                    response.ok &&
                    response.type === "basic"
                ) {
                    const copy = response.clone();

                    caches.open(CACHE_NAME)
                        .then(cache => cache.put(request, copy));
                }

                return response;
            });
        })
    );
});


async function tileResponse(event, request) {
    const cache = await caches.open(TILE_CACHE);
    const cached = await cache.match(request);

    const network = fetch(request)
        .then(response => {
            if (response && (response.ok || response.type === "opaque")) {
                event.waitUntil(
                    cache.put(request, response.clone()).then(() => trimTiles(cache))
                );
            }
            return response;
        })
        .catch(() => null);

    if (cached) {
        event.waitUntil(network);
        return cached;
    }
    return (await network) || Response.error();
}

let trimming = false;
async function trimTiles(cache) {
    if (trimming) return;
    trimming = true;
    try {
        const keys = await cache.keys();
        // Oldest entries first (insertion order)
        for (let i = 0; i < keys.length - TILE_LIMIT; i++) {
            await cache.delete(keys[i]);
        }
    } finally {
        trimming = false;
    }
}
