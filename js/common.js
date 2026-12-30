// ==========================================
// Smjgold
// common.js - loads the shared header, then the page scripts
// ==========================================

(function () {
    "use strict";

    async function loadInclude(id, file) {
        const el = document.getElementById(id);
        if (!el) return;

        try {
            const res = await fetch(file, { cache: "no-store" });
            if (!res.ok) throw new Error(file + " returned " + res.status);
            el.innerHTML = await res.text();
        } catch (error) {
            console.error("Could not load " + file + ":", error);
        }
    }

    function loadScript(src) {
        return new Promise(function (resolve) {
            const s = document.createElement("script");
            s.src = src;
            s.onload = resolve;
            s.onerror = function () {
                console.error("Could not load " + src);
                resolve();
            };
            document.body.appendChild(s);
        });
    }

    (async function () {
        await loadInclude("site-header", "includes/header.html");

        // Load these only after the header exists,
        // so they can find the menu and the rate bar
        await loadScript("js/mobile.js");
        await loadScript("js/rates.js");
    })();
})();