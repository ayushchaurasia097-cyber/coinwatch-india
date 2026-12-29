const marketBody = document.getElementById("marketBody");
const searchInput = document.getElementById("searchInput");
const currencySelect = document.getElementById("currencySelect");
const refreshBtn = document.getElementById("refreshBtn");
const statusMsg = document.getElementById("statusMsg");
const allTab = document.getElementById("allTab");
const watchlistTab = document.getElementById("watchlistTab");
const watchCount = document.getElementById("watchCount");

let coinsData = [];
let showOnlyWatchlist = false;
let watchlist = JSON.parse(localStorage.getItem("coinWatchlist")) || [];

function updateWatchCount() {
    watchCount.textContent = watchlist.length;
}

async function fetchMarketData() {
    const currency = currencySelect.value;
    statusMsg.textContent = "Fetching latest prices...";

    try {
        const host = ["api", "coingecko", "com"].join(".");
        const url = `https://${host}/api/v3/coins/markets?vs_currency=${currency}&order=market_cap_desc&per_page=20&page=1`;
        const response = await fetch(url);
        if (!response.ok) throw new Error("API limit reached");

        coinsData = await response.json();
        const timeNow = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
        statusMsg.textContent = `Showing top 20 assets • Updated at ${timeNow}`;
        renderTable();
    } catch (err) {
        statusMsg.textContent = "Could not refresh right now (API rate limit). Try again in 30 seconds.";
    }
}

function renderTable() {
    const query = searchInput.value.toLowerCase().trim();
    const symbolChar = currencySelect.value === "inr" ? "₹" : "$";

    const filtered = coinsData.filter((coin) => {
        const matchesSearch =
            coin.name.toLowerCase().includes(query) || coin.symbol.toLowerCase().includes(query);
        const matchesTab = showOnlyWatchlist ? watchlist.includes(coin.id) : true;
        return matchesSearch && matchesTab;
    });

    if (filtered.length === 0) {
        marketBody.innerHTML = `<tr><td colspan="5" style="text-align:center; color:#64748b;">No matching coins found.</td></tr>`;
        return;
    }

    marketBody.innerHTML = filtered
        .map((coin) => {
            const change = coin.price_change_percentage_24h || 0;
            const changeClass = change >= 0 ? "pos" : "neg";
            const sign = change >= 0 ? "+" : "";
            const isSaved = watchlist.includes(coin.id);

            return `
                <tr>
                    <td>
                        <div class="coin-cell">
                            <img src="${coin.image}" alt="${coin.name}">
                            <div>
                                <strong>${coin.name}</strong>
                                <div class="symbol">${coin.symbol}</div>
                            </div>
                        </div>
                    </td>
                    <td>${symbolChar}${coin.current_price.toLocaleString()}</td>
                    <td class="${changeClass}">${sign}${change.toFixed(2)}%</td>
                    <td>${symbolChar}${(coin.market_cap / 1e9).toFixed(2)}B</td>
                    <td>
                        <button class="star-btn ${isSaved ? "saved" : ""}" onclick="toggleWatch('${coin.id}')">
                            ${isSaved ? "Saved" : "+ Watch"}
                        </button>
                    </td>
                </tr>
            `;
        })
        .join("");
}

window.toggleWatch = function (id) {
    if (watchlist.includes(id)) {
        watchlist = watchlist.filter((item) => item !== id);
    } else {
        watchlist.push(id);
    }
    localStorage.setItem("coinWatchlist", JSON.stringify(watchlist));
    updateWatchCount();
    renderTable();
};

searchInput.addEventListener("input", renderTable);
currencySelect.addEventListener("change", fetchMarketData);
refreshBtn.addEventListener("click", fetchMarketData);

allTab.addEventListener("click", () => {
    showOnlyWatchlist = false;
    allTab.classList.add("active");
    watchlistTab.classList.remove("active");
    renderTable();
});

watchlistTab.addEventListener("click", () => {
    showOnlyWatchlist = true;
    watchlistTab.classList.add("active");
    allTab.classList.remove("active");
    renderTable();
});

updateWatchCount();
fetchMarketData();

