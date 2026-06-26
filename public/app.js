const shortenForm = document.querySelector("#shortenForm");
const analyticsForm = document.querySelector("#analyticsForm");
const urlInput = document.querySelector("#urlInput");
const analyticsInput = document.querySelector("#analyticsInput");
const shortenButton = document.querySelector("#shortenButton");
const analyticsButton = document.querySelector("#analyticsButton");
const result = document.querySelector("#result");
const shortLink = document.querySelector("#shortLink");
const copyButton = document.querySelector("#copyButton");
const clickCount = document.querySelector("#clickCount");
const historyList = document.querySelector("#historyList");
const toast = document.querySelector("#toast");

let currentShortUrl = "";

function showToast(message, type = "success") {
    toast.textContent = message;
    toast.className = `toast show ${type}`;

    window.clearTimeout(showToast.timeout);
    showToast.timeout = window.setTimeout(() => {
        toast.className = "toast";
    }, 2600);
}

function setButtonLoading(button, isLoading, loadingText, defaultText) {
    button.disabled = isLoading;
    button.textContent = isLoading ? loadingText : defaultText;
}

function renderHistory(items = []) {
    historyList.innerHTML = "";

    if (!items.length) {
        historyList.innerHTML = '<p class="empty-state">This link has no clicks yet.</p>';
        return;
    }

    items
        .slice()
        .reverse()
        .forEach((item, index) => {
            const row = document.createElement("div");
            row.className = "history-item";

            const date = item.timestamp ? new Date(item.timestamp) : null;
            const label = date ? date.toLocaleString() : "Unknown time";

            row.innerHTML = `<span>Visit ${items.length - index}</span><strong>${label}</strong>`;
            historyList.appendChild(row);
        });
}

shortenForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    setButtonLoading(shortenButton, true, "Creating", "Shorten");

    try {
        const response = await fetch("/url", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ url: urlInput.value.trim() }),
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Could not create short URL");
        }

        currentShortUrl = `${window.location.origin}/${data.id}`;
        shortLink.href = currentShortUrl;
        shortLink.textContent = currentShortUrl;
        analyticsInput.value = data.id;
        result.classList.remove("hidden");
        showToast("Short link created");
    } catch (error) {
        showToast(error.message, "error");
    } finally {
        setButtonLoading(shortenButton, false, "Creating", "Shorten");
    }
});

copyButton.addEventListener("click", async () => {
    if (!currentShortUrl) return;

    try {
        await navigator.clipboard.writeText(currentShortUrl);
        showToast("Copied to clipboard");
    } catch {
        showToast("Copy failed. Select the link manually.", "error");
    }
});

analyticsForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const shortId = analyticsInput.value.trim();

    if (!shortId) return;

    setButtonLoading(analyticsButton, true, "Checking", "Check");

    try {
        const response = await fetch(`/url/analytics/${encodeURIComponent(shortId)}`);
        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Could not load analytics");
        }

        clickCount.textContent = data.totalClicks || 0;
        renderHistory(data.analytics || []);
        showToast("Analytics loaded");
    } catch (error) {
        clickCount.textContent = "0";
        renderHistory([]);
        showToast(error.message, "error");
    } finally {
        setButtonLoading(analyticsButton, false, "Checking", "Check");
    }
});
