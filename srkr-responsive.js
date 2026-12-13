/* =========================================================
   SRKR GO — RESPONSIVE HELPER
   ---------------------------------------------------------
   srkr-responsive.css can change the map's size (side-by-side
   layout on laptops, landscape phones, rotating a tablet).
   Leaflet only notices window resizes, so this tells it
   whenever the map box itself changes size.
========================================================= */
(function () {
    "use strict";

    const box = document.getElementById("map");
    if (!box || !("ResizeObserver" in window)) return;

    let frame = 0;
    new ResizeObserver(function () {
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(function () {
            try {
                if (typeof map !== "undefined" && map && typeof map.invalidateSize === "function") {
                    map.invalidateSize({ pan: false });
                }
            } catch (e) { /* map not ready yet */ }
        });
    }).observe(box);
})();
