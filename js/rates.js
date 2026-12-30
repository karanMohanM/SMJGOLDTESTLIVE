/*
 * SMJ Gold & Silver Rates
 * Source: GoodReturns (Tirunelveli), saved in data/rates.json
 *         by scripts/update-rates.js
 * Manual rates are stored in this browser's localStorage
 */

(() => {
    "use strict";

    const SITE_RATES_URL = "data/rates.json";
    const REFRESH_INTERVAL_MS = 5 * 60 * 1000;
    const REQUEST_TIMEOUT_MS = 10000;
    const STORAGE_KEY = "smj_manual_metal_rates_v1";
    const CACHE_KEY = "smj_last_goodreturns_rates_v1";

    const elements = {
        gold24: document.getElementById("gold24"),
        gold22: document.getElementById("gold22"),
        silver: document.getElementById("silver"),
        updatedAt: document.getElementById("updatedAt"),
        disclaimer: document.getElementById("disclaimer"),

        form: document.getElementById("metalRatesForm"),

        gold24Input: document.getElementById("gold24Input"),
        gold22Input: document.getElementById("gold22Input"),
        silverInput: document.getElementById("silverInput"),

        message: document.getElementById("metal-rates-message"),

        automaticButton: document.getElementById("useAutomaticRates")
    };

    let refreshTimer = null;
    let hasDisplayedRates = false;

    const inrFormatter = new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0
    });

    const dateTimeOptions = {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
    };

    function formatDateTime(value) {
        const date = value ? new Date(value) : new Date();

        return Number.isNaN(date.getTime())
            ? new Date().toLocaleString("en-IN", dateTimeOptions)
            : date.toLocaleString("en-IN", dateTimeOptions);
    }

    function showMessage(message, isError = false) {
        if (!elements.message) return;

        elements.message.textContent = message;
        elements.message.style.color = isError ? "#b00020" : "#176b35";
    }

    function setDisclaimer(message) {
        if (elements.disclaimer) {
            elements.disclaimer.textContent = message;
        }
    }

    function displayRates(rates, updatedText, sourceText) {
        if (elements.gold24) {
            elements.gold24.textContent = inrFormatter.format(rates.gold24);
        }

        if (elements.gold22) {
            elements.gold22.textContent = inrFormatter.format(rates.gold22);
        }

        if (elements.silver) {
            elements.silver.textContent = inrFormatter.format(rates.silver);
        }

        if (elements.updatedAt) {
            elements.updatedAt.textContent = updatedText;
        }

        hasDisplayedRates = true;

        setDisclaimer(
            sourceText +
            " Rates are indicative per gram; " +
            "GST and jewellery/making charges are extra. " +
            "Please confirm with the showroom before ordering."
        );
    }

    function fillInputs(rates) {
        if (elements.gold24Input) elements.gold24Input.value = rates.gold24;
        if (elements.gold22Input) elements.gold22Input.value = rates.gold22;
        if (elements.silverInput) elements.silverInput.value = rates.silver;
    }

    // Fetch JSON with a timeout
    async function fetchJson(url) {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

        try {
            const response = await fetch(url, {
                signal: controller.signal,
                cache: "no-store"
            });

            if (!response.ok) {
                throw new Error("Request failed (" + response.status + ")");
            }

            return await response.json();

        } catch (error) {
            if (error.name === "AbortError") {
                throw new Error("Request timed out");
            }
            throw error;

        } finally {
            clearTimeout(timer);
        }
    }

    // Validate a rates object (from file or storage)
    function parseStoredRates(parsed) {
        const rates = parsed && parsed.rates;
        if (!rates) return null;

        const values = [rates.gold24, rates.gold22, rates.silver].map(Number);

        if (!values.every(value => Number.isFinite(value) && value > 0)) {
            return null;
        }

        return {
            rates: {
                gold24: values[0],
                gold22: values[1],
                silver: values[2]
            },
            updatedAt: parsed.updatedAt
        };
    }

    // Read the GoodReturns rates saved by the scraper
    async function fetchSiteRates() {
        const data = await fetchJson(SITE_RATES_URL + "?v=" + Date.now());

        const checked = parseStoredRates({ rates: data });

        if (!checked || checked.rates.gold24 <= checked.rates.gold22) {
            throw new Error("Invalid data in rates.json");
        }

        return {
            rates: checked.rates,
            updatedText: data.updatedAt || formatDateTime()
        };
    }

    // ----- Manual rates (this browser only) -----

    function saveManualRates(rates) {
        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify({
                rates,
                updatedAt: new Date().toISOString()
            })
        );
    }

    function loadManualRates() {
        try {
            const saved = localStorage.getItem(STORAGE_KEY);
            if (!saved) return null;

            return parseStoredRates(JSON.parse(saved));

        } catch (error) {
            console.warn("Could not read saved SMJ manual rates:", error);
            return null;
        }
    }

    function showManualRates(saved) {
        displayRates(
            saved.rates,
            formatDateTime(saved.updatedAt),
            "Manual rates (saved in this browser)."
        );

        fillInputs(saved.rates);
    }

    // ----- Last good rates (shown if rates.json cannot load) -----

    function saveCache(rates, updatedText) {
        try {
            localStorage.setItem(
                CACHE_KEY,
                JSON.stringify({
                    rates,
                    updatedAt: new Date().toISOString(),
                    updatedText
                })
            );
        } catch (error) {
            console.warn("Could not cache SMJ rates:", error);
        }
    }

    function loadCache() {
        try {
            const saved = localStorage.getItem(CACHE_KEY);
            if (!saved) return null;

            const parsed = JSON.parse(saved);
            const checked = parseStoredRates(parsed);
            if (!checked) return null;

            checked.updatedText = parsed.updatedText;
            return checked;

        } catch (error) {
            return null;
        }
    }

    function showCachedRates() {
        const cached = loadCache();
        if (!cached) return false;

        displayRates(
            cached.rates,
            cached.updatedText || formatDateTime(cached.updatedAt),
            "Last loaded GoodReturns rates (refreshing)."
        );

        return true;
    }

    // ----- Automatic update -----

    async function updateFromSite() {
        if (elements.updatedAt && !hasDisplayedRates) {
            elements.updatedAt.textContent = "Updating...";
        }

        try {
            const site = await fetchSiteRates();

            displayRates(
                site.rates,
                site.updatedText,
                "Tirunelveli rates (source: GoodReturns)."
            );

            saveCache(site.rates, site.updatedText);
            fillInputs(site.rates);
            showMessage("Automatic gold and silver rates updated successfully.");

            return true;

        } catch (error) {
            console.error("SMJ rate update error:", error);

            if (!hasDisplayedRates) {
                showCachedRates();
            }

            if (elements.updatedAt && !hasDisplayedRates) {
                elements.updatedAt.textContent = "Update failed";
            }

            showMessage(
                "Could not load the latest rates. " +
                "Please try again later or enter rates manually. " +
                error.message,
                true
            );

            setDisclaimer(
                hasDisplayedRates
                    ? "Latest rates are temporarily unavailable. The displayed values are the last loaded values."
                    : "Latest rates are temporarily unavailable."
            );

            return false;
        }
    }

    function startAutomaticRefresh() {
        if (refreshTimer) {
            clearInterval(refreshTimer);
        }

        refreshTimer = setInterval(updateFromSite, REFRESH_INTERVAL_MS);
    }

    // ----- Manual update form -----

    if (elements.form) {
        elements.form.addEventListener("submit", function (event) {
            event.preventDefault();

            const gold24 = Number(elements.gold24Input.value);
            const gold22 = Number(elements.gold22Input.value);
            const silver = Number(elements.silverInput.value);

            if (
                ![gold24, gold22, silver].every(
                    value => Number.isFinite(value) && value > 0
                )
            ) {
                showMessage(
                    "Please enter valid rates greater than zero in all three fields.",
                    true
                );
                return;
            }

            if (gold22 > gold24) {
                showMessage(
                    "The 22K gold rate should not be higher than the 24K gold rate.",
                    true
                );
                return;
            }

            const rates = { gold24, gold22, silver };

            saveManualRates(rates);

            if (refreshTimer) {
                clearInterval(refreshTimer);
                refreshTimer = null;
            }

            showManualRates({
                rates,
                updatedAt: new Date().toISOString()
            });

            showMessage(
                "Manual rates updated and saved in this browser. " +
                "Select 'Use Automatic API Rates' to return to GoodReturns rates."
            );
        });
    }

    // ----- Back to automatic rates -----

    if (elements.automaticButton) {
        elements.automaticButton.addEventListener("click", async function () {
            localStorage.removeItem(STORAGE_KEY);

            showMessage("Switching to automatic rates...");

            await updateFromSite();

            startAutomaticRefresh();
        });
    }

    // ----- Start -----

    async function initializeRates() {
        const savedManualRates = loadManualRates();

        if (savedManualRates) {
            showManualRates(savedManualRates);

            showMessage(
                "Showing manually saved rates from this browser. " +
                "Select 'Use Automatic API Rates' to load the latest rates."
            );

            return;
        }

        showCachedRates();

        await updateFromSite();

        startAutomaticRefresh();
    }

    initializeRates();

})();