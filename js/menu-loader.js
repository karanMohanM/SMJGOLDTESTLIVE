(async function () {

    const placeholder = document.getElementById("site-menu");

    if (!placeholder) return;

    try {
        const response = await fetch("menu.html");
        placeholder.outerHTML = await response.text();
    } catch (error) {
        console.error("Menu failed to load", error);
    }

    // Load the menu behaviour only after the menu exists
    const script = document.createElement("script");
    script.src = "js/mobile.js";
    document.body.appendChild(script);

})();