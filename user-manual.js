/* =========================================================
   SRKR GO — USER MANUAL PANEL
   Independent controller.
   Does not modify navigation logic.
========================================================= */

(function () {

    "use strict";


    function initUserManual() {

        const panel =
            document.getElementById("srkrUserManual");

        const openButton =
            document.getElementById("srkrOpenManual");

        const closeButton =
            document.getElementById("srkrCloseManual");

        const doneButton =
            document.getElementById("srkrManualDone");

        const content =
            document.getElementById("srkrManualContent");


        if (
            /* openButton lives in the intro, which returning visitors
               never get, so the manual must work without it */
            !panel ||
            !closeButton ||
            !doneButton ||
            !content
        ) {
            return;
        }


        let previousFocus = null;

        const welcomeScreen =
            document.getElementById("srkrWelcome");

        let welcomeWasAriaHidden = null;


        /* =====================================================
           OPEN MANUAL
        ===================================================== */

        function openManual() {
    previousFocus = document.activeElement;

    // Remember that this user has opened the manual.
    try {
        localStorage.setItem("srkrGoManualOpened_v1", "true");
    } catch (error) {
        console.warn("SRKR Go: Could not save manual visit.", error);
    }

            if (welcomeScreen) {

                welcomeWasAriaHidden =
                    welcomeScreen.getAttribute("aria-hidden");

                welcomeScreen.setAttribute(
                    "aria-hidden",
                    "true"
                );

            }


            panel.hidden = false;
document.dispatchEvent(
    new CustomEvent("srkr:popup-opened", {
        detail: {
            popupId: "manual"
        }
    })
);
            document.body.classList.add(
                "srkr-manual-open"
            );


            closeButton.focus();

        }


        /* =====================================================
           CLOSE MANUAL
        ===================================================== */

        function closeManual() {

            if (panel.hidden) {
                return;
            }


            panel.hidden = true;
document.dispatchEvent(
    new CustomEvent("srkr:popup-closed", {
        detail: {
            popupId: "manual"
        }
    })
);
            document.body.classList.remove(
                "srkr-manual-open"
            );


            if (welcomeScreen) {

                if (welcomeWasAriaHidden === null) {

                    welcomeScreen.removeAttribute(
                        "aria-hidden"
                    );

                } else {

                    welcomeScreen.setAttribute(
                        "aria-hidden",
                        welcomeWasAriaHidden
                    );

                }

            }


            if (
                previousFocus &&
                typeof previousFocus.focus === "function"
            ) {

                previousFocus.focus();

            } else if (openButton && openButton.isConnected) {

                openButton.focus();

            }

        }

window.SRKRManual = {
    isOpen: function () {
        return !panel.hidden;
    },

    open: openManual,

    close: closeManual
};
        /* =====================================================
           MANUAL UPGRADES
           progress · search · current section · Try it · install
        ===================================================== */

        (function setupManualUpgrades() {

            const dialog = panel.querySelector(".srkr-manual-panel");
            const progress = document.getElementById("srkrManualProgress");
            const search = document.getElementById("srkrManualSearch");

            const navLinks = Array.from(
                panel.querySelectorAll('.srkr-manual-nav a[href^="#"]')
            );
            const sections = Array.from(
                panel.querySelectorAll(".srkr-manual-section")
            );
            const items = Array.from(
                panel.querySelectorAll(
                    ".srkr-manual-steps li, .srkr-manual-tips li, " +
                    ".srkr-manual-feature-list article, .srkr-manual-faq details"
                )
            );

            /* ---------- progress + current section ---------- */

            /* Scrolling the manual must not measure the page on every
               scroll event: section positions are measured once (again
               after a search, a resize or reopening), all reads happen
               before any write, and the work runs at most once a frame.
               The bar grows with transform (no layout), and the nav is
               only touched when the current section changes. */
            let sectionTops = null;
            let maxScroll = 0;
            let currentId = undefined;
            let scrollFrame = 0;

            /* offsetTop ignores transforms, so a section still sliding in
               is measured where it will land */
            function topOf(el) {
                let y = 0;
                while (el) { y += el.offsetTop; el = el.offsetParent; }
                return y;
            }

            function measure() {
                const base = topOf(content);
                sectionTops = sections.map(function (section) {
                    return section.classList.contains("is-filtered")
                        ? Infinity
                        : topOf(section) - base;
                });
                maxScroll = content.scrollHeight - content.clientHeight;
            }

            function remeasure() {
                sectionTops = null;
            }

            function updateProgress() {
                if (!sectionTops) measure();
                if (!progress) return;
                const k = maxScroll > 0
                    ? Math.min(1, Math.max(0, content.scrollTop / maxScroll))
                    : 0;
                progress.style.transform = "scaleX(" + k.toFixed(4) + ")";
            }

            function updateCurrent() {
                if (!sectionTops) measure();
                const line = content.scrollTop + 60;
                let current = null;

                sections.forEach(function (section, i) {
                    if (sectionTops[i] <= line) current = section.id;
                });

                if (current === currentId) return;
                currentId = current;

                navLinks.forEach(function (link) {
                    link.classList.toggle(
                        "is-current",
                        link.getAttribute("href") === "#" + current
                    );
                });
            }

            content.addEventListener("scroll", function () {
                if (scrollFrame) return;
                scrollFrame = requestAnimationFrame(function () {
                    scrollFrame = 0;
                    updateProgress();
                    updateCurrent();
                });
            }, { passive: true });

            window.addEventListener("resize", remeasure, { passive: true });

            /* ---------- search ---------- */

            const empty = document.createElement("div");
            empty.className = "srkr-manual-empty is-filtered";
            empty.textContent =
                "No match. Try another word, like location, water or offline.";
            content.appendChild(empty);

            /* Searches the text on screen and, in Telugu, the English text too,
               so "water" still finds the water section. */
            function searchText(node) {
                const i18n = window.SRKRi18n;
                const english = i18n && i18n.lang() === "te" && i18n.englishText
                    ? " " + i18n.englishText(node)
                    : "";
                return (node.textContent + english).toLowerCase();
            }

            function runSearch() {
                const query = (search ? search.value : "")
                    .trim()
                    .toLowerCase();

                items.forEach(function (item) {
                    const hit = !query ||
                        searchText(item).includes(query);

                    item.classList.toggle("is-filtered", !hit);

                    if (hit && query && item.tagName === "DETAILS") {
                        item.open = true;
                    }
                });

                let anyVisible = false;

                sections.forEach(function (section) {
                    let show = true;

                    if (query) {
                        const inner = items.filter(function (item) {
                            return section.contains(item);
                        });

                        show = inner.length
                            ? inner.some(function (item) {
                                return !item.classList.contains("is-filtered");
                            })
                            : searchText(section).includes(query);
                    }

                    section.classList.toggle("is-filtered", !show);
                    if (show) anyVisible = true;
                });

                empty.classList.toggle("is-filtered", anyVisible || !query);
                remeasure();
                updateProgress();
                updateCurrent();
            }

            if (search) {
                search.addEventListener("input", runSearch);

                // Escape clears the search first, then closes the manual.
                search.addEventListener("keydown", function (event) {
                    if (event.key === "Escape" && search.value) {
                        event.stopPropagation();
                        search.value = "";
                        runSearch();
                    }
                });
            }

            /* ---------- "Try it" buttons ---------- */

            panel.addEventListener("click", function (event) {
                const button = event.target.closest("[data-manual-try]");
                if (!button) return;

                const action = button.dataset.manualTry;
                closeManual();

                if (action.indexOf("feature:") === 0) {
                    if (window.SRKRFeatures) {
                        window.SRKRFeatures.open(action.slice(8));
                    }
                } else if (action === "quick-facilities") {
                    if (typeof window.openQuickFacilities === "function") {
                        window.openQuickFacilities();
                    }
                } else if (action === "faculty") {
                    const b = document.querySelector(".faculty-finder-button");
                    if (b) b.click();
                } else if (action === "voice-search") {
                    const s = document.getElementById("destinationSearch");
                    const v = document.getElementById("voiceSearchButton");
                    if (s) s.focus();
                    if (v) v.click();
                } else if (action === "lamp") {
                    const l = document.getElementById("srkrThemeToggle");
                    if (l) l.click();
                } else if (action === "feedback") {
                    const f = document.querySelector(".srkr-feedback-trigger");
                    if (f) f.click();
                }
            });

            /* ---------- install button ---------- */

            const installBtn = document.getElementById("srkrManualInstallBtn");
            const installNote = document.getElementById("srkrManualInstallNote");
            let deferredInstall = null;

            const standalone =
                window.matchMedia("(display-mode: standalone)").matches ||
                window.navigator.standalone === true;

            function paintInstall() {
                if (!installBtn || !installNote) return;

                if (standalone) {
                    installBtn.hidden = true;
                    installNote.textContent = "✓ You're using the installed app.";
                    return;
                }

                installBtn.hidden = !deferredInstall;
            }

            window.addEventListener("beforeinstallprompt", function (event) {
                event.preventDefault();
                deferredInstall = event;
                paintInstall();
            });

            window.addEventListener("appinstalled", function () {
                deferredInstall = null;
                paintInstall();
                if (installNote) installNote.textContent = "✓ Installed!";
            });

            if (installBtn) {
                installBtn.addEventListener("click", async function () {
                    if (!deferredInstall) return;

                    deferredInstall.prompt();

                    try { await deferredInstall.userChoice; } catch (e) {}

                    deferredInstall = null;
                    paintInstall();
                });
            }

            paintInstall();

            /* ---------- reset every time the manual opens ---------- */

            document.addEventListener("srkr:popup-opened", function (event) {
                if (!event.detail || event.detail.popupId !== "manual") return;

                // Hide "Try it" buttons while the intro is still showing.
                if (dialog) {
                    dialog.classList.toggle(
                        "is-intro",
                        !!document.getElementById("srkrWelcome")
                    );
                }

                if (search) search.value = "";
                runSearch();
            });

        })();
        /* =====================================================
           PARALLAX BACKGROUND
           Decorative only. Sits behind the manual content.
        ===================================================== */

        (function setupManualParallax() {

            const dialog =
                panel.querySelector(".srkr-manual-panel");

            if (
                !dialog ||
                dialog.querySelector(".srkr-manual-parallax")
            ) {
                return;
            }

            const layer = document.createElement("div");

            layer.className = "srkr-manual-parallax";
            layer.setAttribute("aria-hidden", "true");

            layer.innerHTML =
                '<div class="mp-grid"></div>' +
                '<span class="mp-orb mp-orb-a"></span>' +
                '<span class="mp-orb mp-orb-b"></span>' +
                '<span class="mp-ring"></span>' +
                '<span class="mp-pin mp-pin-a">📍</span>' +
                '<span class="mp-pin mp-pin-b">🧭</span>' +
                '<span class="mp-pin mp-pin-c">🏫</span>' +
                '<span class="mp-pin mp-pin-d">📍</span>';

            dialog.insertBefore(layer, dialog.firstChild);

            /* Respect reduced motion: keep the static decoration only. */
            if (
                window.matchMedia(
                    "(prefers-reduced-motion: reduce)"
                ).matches
            ) {
                return;
            }

            const target = { x: 0, y: 0, p: 0 };
            const now = { x: 0, y: 0, p: 0 };

            let frame = null;

            function tick() {

                frame = null;

                now.x += (target.x - now.x) * 0.12;
                now.y += (target.y - now.y) * 0.12;
                now.p += (target.p - now.p) * 0.12;

                layer.style.setProperty("--mx", now.x.toFixed(3));
                layer.style.setProperty("--my", now.y.toFixed(3));
                layer.style.setProperty("--sp", now.p.toFixed(3));

                const settled =
                    Math.abs(target.x - now.x) < 0.002 &&
                    Math.abs(target.y - now.y) < 0.002 &&
                    Math.abs(target.p - now.p) < 0.002;

                if (!settled) {
                    frame = requestAnimationFrame(tick);
                }
            }

            function request() {
                if (frame === null) {
                    frame = requestAnimationFrame(tick);
                }
            }

            /* Scroll parallax: progress through the manual (0 → 1). */
            /* the scroll height is read once per open / resize, not on
               every scroll event */
            let maxP = -1;
            window.addEventListener("resize", function () { maxP = -1; }, { passive: true });
            document.addEventListener("srkr:popup-opened", function () { maxP = -1; });
            const searchBox = document.getElementById("srkrManualSearch");
            if (searchBox) searchBox.addEventListener("input", function () { maxP = -1; });

            function readScroll() {

                if (maxP < 0) maxP = content.scrollHeight - content.clientHeight;
                const max = maxP;

                target.p =
                    max > 0
                        ? Math.min(
                            1,
                            Math.max(0, content.scrollTop / max)
                        )
                        : 0;

                request();
            }

            content.addEventListener(
                "scroll",
                readScroll,
                { passive: true }
            );

            /* Pointer parallax: mouse / pen only (not touch). */
            dialog.addEventListener(
                "pointermove",
                function (event) {

                    if (event.pointerType === "touch") {
                        return;
                    }

                    const rect = dialog.getBoundingClientRect();

                    target.x =
                        ((event.clientX - rect.left) / rect.width - 0.5) * 2;

                    target.y =
                        ((event.clientY - rect.top) / rect.height - 0.5) * 2;

                    request();
                },
                { passive: true }
            );

            dialog.addEventListener(
                "pointerleave",
                function () {
                    target.x = 0;
                    target.y = 0;
                    request();
                }
            );

        })();
        /* =====================================================
           BUTTON EVENTS
        ===================================================== */

        if (openButton) {
            openButton.addEventListener(
                "click",
                openManual
            );
        }


        closeButton.addEventListener(
            "click",
            closeManual
        );


        doneButton.addEventListener(
            "click",
            closeManual
        );


        /* =====================================================
           BACKDROP CLICK
        ===================================================== */

        panel
            .querySelectorAll("[data-manual-close]")
            .forEach(function (element) {

                element.addEventListener(
                    "click",
                    closeManual
                );

            });


        /* =====================================================
           SECTION NAVIGATION
        ===================================================== */

        panel
            .querySelectorAll(
                '.srkr-manual-nav a[href^="#"]'
            )
            .forEach(function (link) {

                link.addEventListener(
                    "click",
                    function (event) {

                        const target =
                            document.getElementById(
                                link.getAttribute("href").slice(1)
                            );


                        if (!target) {
                            return;
                        }


                        event.preventDefault();


                        target.scrollIntoView({

                            behavior:
                                window.matchMedia(
                                    "(prefers-reduced-motion: reduce)"
                                ).matches
                                    ? "auto"
                                    : "smooth",

                            block: "start"

                        });

                    }
                );

            });


        /* =====================================================
           KEYBOARD CONTROLS
        ===================================================== */

        document.addEventListener(
            "keydown",
            function (event) {

                if (panel.hidden) {
                    return;
                }


                // ESCAPE TO CLOSE

                if (event.key === "Escape") {

                    event.preventDefault();

                    closeManual();

                    return;
                }


                // KEEP TAB FOCUS INSIDE THE MANUAL

                if (event.key !== "Tab") {
                    return;
                }


                const focusable = Array.from(
                    panel.querySelectorAll(
                        'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'
                    )
                ).filter(function (element) {

                    return element.getClientRects().length > 0;

                });


                if (!focusable.length) {
                    return;
                }


                const first = focusable[0];

                const last =
                    focusable[focusable.length - 1];


                if (
                    event.shiftKey &&
                    document.activeElement === first
                ) {

                    event.preventDefault();

                    last.focus();

                } else if (
                    !event.shiftKey &&
                    document.activeElement === last
                ) {

                    event.preventDefault();

                    first.focus();

                }

            }
        );

    }


    /* =====================================================
       INITIALIZE
    ===================================================== */

    if (document.readyState === "loading") {

        document.addEventListener(
            "DOMContentLoaded",
            initUserManual,
            { once: true }
        );

    } else {

        initUserManual();

    }

})();