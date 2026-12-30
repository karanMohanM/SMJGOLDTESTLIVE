document.addEventListener("DOMContentLoaded", function () {
    const header = document.querySelector(".site-header");

    if (!header) {
        console.error(
            "Header not found. Add the site-header class to your existing header element."
        );
        return;
    }

    let lastScrollY = window.scrollY;

    const scrollThreshold = 10;
    const topOffset = 100;

    window.addEventListener(
        "scroll",
        function () {
            const currentScrollY = window.scrollY;

            // Always show the header near the top of the page.
            if (currentScrollY <= topOffset) {
                header.classList.remove("header-hidden");
                lastScrollY = currentScrollY;
                return;
            }

            // Hide the header when scrolling down.
            if (currentScrollY > lastScrollY + scrollThreshold) {
                header.classList.add("header-hidden");
            }

            // Show the header when scrolling up.
            else if (currentScrollY < lastScrollY - scrollThreshold) {
                header.classList.remove("header-hidden");
            }

            lastScrollY = currentScrollY;
        },
        { passive: true }
    );
});