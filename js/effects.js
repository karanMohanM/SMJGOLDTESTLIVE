// ==========================================================
// Smjgold - effects.js
// Scroll reveal, scroll progress bar, back-to-top button.
// ==========================================================
(function () {
    "use strict";
    if (window.__smjFx) return;
    window.__smjFx = true;

    const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // ---------- scroll progress bar + back to top ----------
    const bar = document.createElement("div");
    bar.id = "fxProgress";
    document.body.appendChild(bar);

    const topBtn = document.createElement("button");
    topBtn.id = "fxTop";
    topBtn.type = "button";
    topBtn.setAttribute("aria-label", "Back to top");
    topBtn.innerHTML = "&#8593;";
    topBtn.addEventListener("click", function () { window.scrollTo({ top: 0, behavior: "smooth" }); });
    document.body.appendChild(topBtn);

    let ticking = false;
    function onScroll() {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(function () {
            ticking = false;
            const max = document.documentElement.scrollHeight - window.innerHeight;
            const p = max > 0 ? Math.min(1, window.scrollY / max) : 0;
            bar.style.transform = "scaleX(" + p + ")";
            topBtn.classList.toggle("show", window.scrollY > 500);
        });
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    onScroll();

    if (reduce || !("IntersectionObserver" in window)) return;

    // ---------- scroll reveal ----------
    const SEL = [
        "main h1", "main h2", "main h3", "main p", "main form",
        "[class*='grid'] > *", ".live-gallery > *",
        "[class*='card']", ".smj-flip-section", "footer .footer-container"
    ].join(",");

    function skip(el) {
        if (el.closest(".floating-contact, .smj-lb, .gallery-modal, header, .rate-bar, .menu-wrapper")) return true;
        const par = el.parentElement;
        return !!(par && par.closest(SEL));      // never animate something inside another animated thing
    }

    const io = new IntersectionObserver(function (entries) {
        let n = 0;
        entries.forEach(function (e) {
            if (!e.isIntersecting) return;
            const el = e.target;
            io.unobserve(el);
            el.style.transitionDelay = Math.min(n++, 8) * 90 + "ms";
            el.classList.add("fx-in");
            setTimeout(function () {                 // give the element its normal CSS back
                el.classList.remove("fx-reveal", "fx-in");
                el.style.transitionDelay = "";
            }, 1500 + Math.min(n, 8) * 90);
        });
    }, { threshold: 0.08, rootMargin: "0px 0px -6% 0px" });

    function fadeImage(img) {
        if (img.__fxImg || img.complete) return;
        img.__fxImg = true;
        img.style.opacity = "0";
        function show() {
            img.style.transition = "opacity .6s ease";
            img.style.opacity = "1";
            setTimeout(function () { img.style.opacity = ""; img.style.transition = ""; }, 700);
        }
        img.addEventListener("load", show);
        img.addEventListener("error", function () { img.style.opacity = ""; });
    }

    function scan() {
        document.querySelectorAll(SEL).forEach(function (el) {
            if (el.__fx || skip(el)) return;
            el.__fx = true;
            el.classList.add("fx-reveal");
            io.observe(el);
        });
        document.querySelectorAll(".gallery-grid img, .live-gallery img").forEach(fadeImage);
    }

    scan();
    let timer = null;
    new MutationObserver(function () {
        clearTimeout(timer);
        timer = setTimeout(scan, 120);
    }).observe(document.body, { childList: true, subtree: true });
})();