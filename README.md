# btc15-tracker

A phone page that follows Kalshi's 15-minute up/down crypto windows: BTC, ETH, SOL, XRP, DOGE, BNB, HYPE, NEAR and ZEC (series KX<coin>15M). Pick a coin from the row at the top, or open the page with `?c=ETH` and so on. It shows the live price against each window's target and gives an up or down lean with a likely settle range.

The lean is a statistical estimate, not a reliable prediction. In tests on past windows (2,682 for BTC, about 1,500 across the other eight coins), nothing known at the open beat a coin flip, apart from one BTC pattern that may be luck.


## 5 min Polymarket tab

A second tab at the top tracks Polymarket's Bitcoin Up or Down 5-minute markets (btc-updown-5m-<start>). Each window settles Up if Chainlink's BTC/USD 60-second average at the close is at or above the same average at the open. The live price is Chainlink's BTC/USD from Polymarket's public live-price feed, with Coinbase as a backup. Polymarket's odds and results come from its Gamma API when the browser can read it. Read-only.


Price to beat: the 5-minute tab reads Polymarket's own open and close prices per window from the price lookup on polymarket.com (through a public relay if the browser can't read it directly), and only estimates when that fails. The 15-minute tab reads Kalshi through a public relay when Kalshi can't be read directly. Next-window calls on the 5-minute tab are limited to the one pattern that held up in a backtest of 1,389 windows (Dec 17 to 21, 2026): a reversal after a move over 1.5 times the usual size, 59% (82 of 139).


Gold (KXGOLD15M): settles on the close of the 1-minute Pyth GOLD candle at the window end vs the one at the window start (no 60-second average). Pyth's feed needs an API key, so the live price is PAX Gold (PAXG) from Coinbase, Kraken, Bitstamp and Gemini, shifted by the gap measured against Kalshi (about $21 below gold on Dec 23, 2026). Kalshi gold runs Sunday evening to Friday with a daily break 5:00 to 6:15 PM ET.


## 15 min Polymarket gold tab

Tracks Polymarket's Gold Up or Down 15m markets (xau-updown-15m-<start>). Each window settles Up if gold's price on Chainlink's XAU/USD data stream at the end is at or above the price at the start (no averaging). The price to beat and final price come from Polymarket's market data (Gamma eventMetadata). Chainlink's gold stream isn't readable from the page, so the live price is PAX Gold from Coinbase and Kraken, shifted to Polymarket's numbers. Markets run Sunday evening to Friday with a daily break 5:00 to 6:15 PM ET. Read-only.


## Live chart (chart.html)

A TradingView-style candlestick chart at `chart.html` (linked as "Live chart" on the main page). Candles update with every trade from Coinbase's public trade feed (Kraken as a switch), history comes from the exchange's candle API, and older candles load as you scroll left (Coinbase). Timeframes 1m to 1W, candle / hollow / Heikin Ashi / bars / line / area, volume, EMA 9/21, SMA 50/200, Bollinger, VWAP, RSI 14, and a "15-min windows" line that holds each Kalshi-style 15-minute window's opening price. Uses TradingView's open-source Lightweight Charts library (lib/, Apache 2.0). Read-only.

Candle patterns on the live chart: each finished candle is checked for 18 common patterns (lib/patterns.js), shown as small arrows with a short code. Tap or hover a candle to see what the pattern usually means and how often the next candle really went that way on Bitcoin at that timeframe (lib/pattern-stats.js, measured on Binance BTC/USDT 1-minute data from 2025 to Dec 29, 2026, or 2020 on for daily and weekly). Grey arrows are patterns that were about a coin flip; green or red arrows show the way the next candle actually went more often in both halves of the data. "Candle guide" lists them all. The forming candle gets a live read of who is in control.

Buy and sell signals on the live chart: pick EMA 9/21 cross, RSI 30/70 or MACD cross from the Signals menu (lib/signals.js). Signals only appear on finished candles. Beside them the page shows a backtest on the same Bitcoin data (lib/signal-stats.js): how often the next candle went the signal's way, and what trading each signal to the next made after a 0.1% fee each way. On every timeframe from 1 minute to 6 hours all three rules were right about half the time and lost money after fees.
