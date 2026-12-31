// ==========================================
// Smjgold
// mobile.js
// ==========================================

(function () {
    "use strict";

    // Some pages load this file twice (once in the HTML and once from
    // common.js). Running twice made the menu open and close again at once,
    // so the second copy stops here.
    if (window.__smjMobileMenu) return;
    window.__smjMobileMenu = true;

    function init() {

        // Stop the blue "text selected" box when the hamburger is tapped
        const style = document.createElement("style");
        style.textContent =
            ".menu-toggle{-webkit-user-select:none;user-select:none;" +
            "-webkit-tap-highlight-color:transparent;touch-action:manipulation;}";
        document.head.appendChild(style);

        // ----- Mobile menu -----
        const menuToggle = document.querySelector(".mobile-topbar .menu-toggle") ||
                           document.querySelector(".menu-toggle");
        const menuWrapper = document.getElementById("menuWrapper");

        if (menuToggle && menuWrapper) {
            menuToggle.addEventListener("click", function () {
                menuWrapper.classList.toggle("open");
            });
        }

        // ----- Gallery accordion -----
        document.querySelectorAll(".dropdown > a").forEach(function (link) {
            link.addEventListener("click", function (e) {
                e.preventDefault();
                const submenu = this.nextElementSibling;
                if (submenu) submenu.classList.toggle("show");
            });
        });

        // ----- Close menu after clicking a normal link -----
        document.querySelectorAll(".mobile-menu a").forEach(function (link) {
            link.addEventListener("click", function () {
                if (this.nextElementSibling &&
                    this.nextElementSibling.classList.contains("submenu")) {
                    return;
                }
                if (menuWrapper) menuWrapper.classList.remove("open");
            });
        });

        // ----- Close menu when the page scrolls -----
        // The menu scrolls with the page (header is not fixed), so it is
        // closed on scroll to keep the layout tidy.
        let lastScrollY = window.scrollY || 0;

        window.addEventListener("scroll", function () {
            const y = window.scrollY || 0;

            // Ignore tiny movements so the menu does not close by accident
            if (menuWrapper &&
                menuWrapper.classList.contains("open") &&
                Math.abs(y - lastScrollY) > 40) {
                menuWrapper.classList.remove("open");
            }

            lastScrollY = y;
        }, { passive: true });

        // ----- Floating contact button -----
        const contactButton = document.querySelector(".contact-button");
        const contactPanel = document.querySelector(".contact-panel");

        if (contactButton && contactPanel) {
            contactButton.addEventListener("click", function () {
                contactPanel.classList.toggle("show");
            });
        }

    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
    } else {
        init();
    }
})();