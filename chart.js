// Récupère le symbole dans l'URL, ex : ?symbol=BTC-USD
const urlParams = new URLSearchParams(window.location.search);
const symbol = urlParams.get("symbol") || "BTC-USD";

const chart = LightweightCharts.createChart(document.getElementById('chart'), {
    layout: {
        background: { color: '#0d1117' },
        textColor: 'white',
    },
    grid: {
        vertLines: { color: '#1a1f24' },
        horzLines: { color: '#1a1f24' },
    },
    timeScale: {
        borderColor: '#000',
    }
});

const candleSeries = chart.addCandlestickSeries();

// Charge les données Yahoo Finance
async function loadChart(interval = "1d") {
    const ranges = {
        "1m": "1d",
        "5m": "5d",
        "1h": "1mo",
        "1d": "6mo",
        "1w": "1y"
    };

    const url = `https://query1.finance.yahoo.com/v8/finance/chart/${symbol}?interval=${interval}&range=${ranges[interval]}`;

    const response = await fetch(url);
    const json = await response.json();

    const result = json.chart.result[0];
    const timestamps = result.timestamp;
    const o = result.indicators.quote[0].open;
    const h = result.indicators.quote[0].high;
    const l = result.indicators.quote[0].low;
    const c = result.indicators.quote[0].close;

    const data = timestamps.map((t, i) => ({
        time: t,
        open: o[i],
        high: h[i],
        low: l[i],
        close: c[i],
    }));

    candleSeries.setData(data);
}

loadChart("1d");
