// ==========================================
// Smjgold - enhance.js
// Lazy loading, lightbox with WhatsApp order,
// scroll reveal, enquiry form
// ==========================================

(function () {
    "use strict";

    const WHATSAPP_NUMBER = "917449166916";

    function whatsappLink(text) {
        return "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(text);
    }

    function init() {

        // ----- 1. Lazy loading for all images except logo and hero -----
        document.querySelectorAll("img").forEach(function (img) {
            if (img.closest(".hero") || img.classList.contains("logo")) return;
            if (!img.hasAttribute("loading")) img.setAttribute("loading", "lazy");
            img.setAttribute("decoding", "async");
        });

        // ----- 2. Scroll reveal -----
        const revealItems = document.querySelectorAll(".reveal");

        if ("IntersectionObserver" in window) {
            const observer = new IntersectionObserver(function (entries) {
                entries.forEach(function (entry) {
                    if (entry.isIntersecting) {
                        entry.target.classList.add("visible");
                        observer.unobserve(entry.target);
                    }
                });
            }, { threshold: 0.12 });

            revealItems.forEach(function (el) { observer.observe(el); });
        } else {
            revealItems.forEach(function (el) { el.classList.add("visible"); });
        }

        // ----- 3. Lightbox with WhatsApp order (gallery images) -----
        const galleryImages = Array.prototype.filter.call(
            document.querySelectorAll("main img"),
            function (img) {
                return !img.closest("a") &&
                       !img.closest(".hero") &&
                       !img.closest(".floating-contact") &&
                       !img.closest(".home-section") &&
                       !img.classList.contains("no-zoom");
            }
        );

        if (galleryImages.length) {
            const box = document.createElement("div");
            box.className = "lightbox";
            box.setAttribute("role", "dialog");
            box.setAttribute("aria-modal", "true");
            box.innerHTML =
                '<button class="lb-close" aria-label="Close">&times;</button>' +
                '<button class="lb-prev" aria-label="Previous">&#10094;</button>' +
                '<button class="lb-next" aria-label="Next">&#10095;</button>' +
                '<img alt="">' +
                '<div class="lb-name"></div>' +
                '<a class="lb-order" target="_blank" rel="noopener">Order on WhatsApp</a>';
            document.body.appendChild(box);

            const lbImg = box.querySelector("img");
            const lbName = box.querySelector(".lb-name");
            const lbOrder = box.querySelector(".lb-order");
            let current = 0;

            function designName(img) {
                const file = (img.currentSrc || img.src).split("/").pop().split("?")[0];
                return decodeURIComponent(file).replace(/\.[^.]+$/, "");
            }

            function show(index) {
                current = (index + galleryImages.length) % galleryImages.length;
                const img = galleryImages[current];
                const name = designName(img);

                lbImg.src = img.currentSrc || img.src;
                lbImg.alt = img.alt || name;
                lbName.textContent = name + "  (" + (current + 1) + "/" + galleryImages.length + ")";

                lbOrder.href = whatsappLink(
                    "Hello Shiva Mahajothi Jewellers, I am interested in this design: " +
                    name + " (" + document.title.split("|")[0].trim() + ")"
                );

                box.classList.add("open");
                document.body.style.overflow = "hidden";
            }

            function close() {
                box.classList.remove("open");
                document.body.style.overflow = "";
            }

            galleryImages.forEach(function (img, index) {
                img.classList.add("zoomable");
                img.addEventListener("click", function () { show(index); });
            });

            box.querySelector(".lb-close").addEventListener("click", close);
            box.querySelector(".lb-prev").addEventListener("click", function () { show(current - 1); });
            box.querySelector(".lb-next").addEventListener("click", function () { show(current + 1); });

            box.addEventListener("click", function (e) {
                if (e.target === box) close();
            });

            document.addEventListener("keydown", function (e) {
                if (!box.classList.contains("open")) return;
                if (e.key === "Escape") close();
                if (e.key === "ArrowLeft") show(current - 1);
                if (e.key === "ArrowRight") show(current + 1);
            });
        }

        // ----- 4. Enquiry form -> WhatsApp -----
        const form = document.getElementById("enquiryForm");

        if (form) {
            form.addEventListener("submit", function (e) {
                e.preventDefault();

                const name = form.elements["name"].value.trim();
                const phone = form.elements["phone"].value.trim();
                const product = form.elements["product"].value;
                const quantity = form.elements["quantity"].value.trim();
                const message = form.elements["message"].value.trim();

                if (!name || !phone) return;

                const text =
                    "New enquiry from website\n" +
                    "Name: " + name + "\n" +
                    "Phone: " + phone + "\n" +
                    "Product: " + product + "\n" +
                    "Quantity: " + (quantity || "Not specified") + "\n" +
                    "Message: " + (message || "-");

                window.open(whatsappLink(text), "_blank", "noopener");
            });
        }
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
    } else {
        init();
    }
})();