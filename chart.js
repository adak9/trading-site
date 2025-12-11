// Récupère symbol & interval depuis l’URL
const params = new URLSearchParams(window.location.search);
const symbol = (params.get("symbol") || "BTC").toUpperCase();
let interval = params.get("interval") || "1d";

document.getElementById("title").innerText = `📈 Graphique ${symbol}`;

// Crée le graphique
const chart = LightweightCharts.createChart(document.getElementById("chart"), {
    layout: {
        background: { color: "#ffffff" },
        textColor: "#000",
    },
    grid: {
        vertLines: { color: "#eee" },
        horzLines: { color: "#eee" },
    },
    rightPriceScale: { borderColor: "#ccc" },
    timeScale: { borderColor: "#ccc" },
});

const candleSeries = chart.addCandlestickSeries();

// Fetch OHLC depuis Yahoo Finance
async function fetchYahooData(sym, interval) {
    // On mappe l’intervalle pour Yahoo
    let range;
    switch (interval) {
        case "1d": range = "5d"; break;
        case "1wk": range = "3mo"; break;
        case "1mo": range = "6mo"; break;
        case "3mo": range = "1y"; break;
        case "1y": range = "2y"; break;
        default: range = "6mo";
    }

    const url = `https://query1.finance.yahoo.com/v8/finance/chart/${sym}?interval=${interval}&range=${range}`;

    const response = await fetch(url);
    const json = await response.json();
    return json.chart?.result?.[0] ?? null;
}

// Met à jour le graphique
async function updateChart() {
    const result = await fetchYahooData(symbol, interval);
    if (!result) {
        alert("❌ Données introuvables pour " + symbol);
        return;
    }

    const timestamps = result.timestamp;
    const quote = result.indicators.quote[0];

    const data = timestamps.map((t, i) => ({
        time: t,
        open: quote.open[i],
        high: quote.high[i],
        low: quote.low[i],
        close: quote.close[i],
    }));

    candleSeries.setData(data);
}

// Changer l’intervalle
function changeInterval(newInterval) {
    interval = newInterval;
    updateChart();
}

// TOUT charger dès que possible
updateChart();
