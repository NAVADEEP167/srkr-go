(function () {
    "use strict";

    if (!("serviceWorker" in navigator)) {
        console.info("SRKR Go: Service workers are not supported.");
        return;
    }

    window.addEventListener("load", function () {
        navigator.serviceWorker.register("./service-worker.js", {
            scope: "./"
        })
        .then(function (registration) {
            console.info(
                "SRKR Go PWA registered:",
                registration.scope
            );
        })
        .catch(function (error) {
            console.error(
                "SRKR Go PWA registration failed:",
                error
            );
        });
    });
})();
