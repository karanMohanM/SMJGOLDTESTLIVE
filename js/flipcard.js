// Gold scheme: tap the card to flip it (front <-> back).
// The card never opens the photo lightbox.
(function () {
    "use strict";
    const card = document.getElementById("smjFlip");
    if (!card) return;

    const note = document.querySelector(".smj-flip-note");
    if (note) note.textContent = "Tap the card to flip";

    function turn() {
        card.classList.toggle("flipped");
        const back = card.classList.contains("flipped");
        card.setAttribute("aria-pressed", back);
    }

    // Listen on the window, before any other script, so a tap on the card
    // only flips it (other scripts, like the photo viewer, never see this tap).
    window.addEventListener("click", function (e) {
        const t = e.target;
        if (!t || !t.closest || !t.closest("#smjFlip")) return;
        e.stopPropagation();
        e.stopImmediatePropagation();
        turn();
    }, true);

    card.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); turn(); }
    });
})();