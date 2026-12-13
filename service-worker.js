"use strict";

const CACHE_NAME = "srkr-go-pwa-v14";

const APP_FILES = [
    "./",
    "./index.html",
    "./manifest.webmanifest",
    "./favicon.svg",
    "./style.css",
    "./srkr-features.css",
    "./script.js",
    "./srkr-features.js",
    "./srkr-app-navigation.js",
    "./srkr-tabbar.js",
    "./srkr-nic-mode.js",
    "./events/events-data.js",
    "./events/college-events.js",
    "./srkr-events.js",
    "./srkr-campus-info.js",
    "./srkr-campus-info.css",
    "./events/events-mode.css",
    "./events/",
    "./events/index.html",
    "./events/event.js",
    "./events/events.css",
    "./srkr-faculty-search.js",
    "./srkr-responsive.css",
    "./srkr-responsive.js",
    "./nic/nic-data.js",
    "./nic/nic-mode.css",
    "./srkr-loaders.js",
    "./srkr-voice-guidance.js",
    "./user-manual.js",
    "./user-manual.css",
    "./parallax.js",
    "./assets/srkr-emblem.png",
    "./assets/pwa-192.png",
    "./assets/pwa-512.png",
    "./assets/apple-touch-icon.png"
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

    // Never intercept external resources, APIs or map tiles.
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
