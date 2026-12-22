# btc15-tracker

A phone page that follows Kalshi's 15-minute up/down crypto windows: BTC, ETH, SOL, XRP, DOGE, BNB, HYPE, NEAR and ZEC (series KX<coin>15M). Pick a coin from the row at the top, or open the page with `?c=ETH` and so on. It shows the live price against each window's target and gives an up or down lean with a likely settle range.

The lean is a statistical estimate, not a reliable prediction. In tests on past windows (2,682 for BTC, about 1,500 across the other eight coins), nothing known at the open beat a coin flip, apart from one BTC pattern that may be luck.


## 5 min Polymarket tab

A second tab at the top tracks Polymarket's Bitcoin Up or Down 5-minute markets (btc-updown-5m-<start>). Each window settles Up if Chainlink's BTC/USD 60-second average at the close is at or above the same average at the open. The live price is Chainlink's BTC/USD from Polymarket's public live-price feed, with Coinbase as a backup. Polymarket's odds and results come from its Gamma API when the browser can read it. Read-only.


Price to beat: the 5-minute tab reads Polymarket's own open and close prices per window from the price lookup on polymarket.com (through a public relay if the browser can't read it directly), and only estimates when that fails. The 15-minute tab reads Kalshi through a public relay when Kalshi can't be read directly. Next-window calls on the 5-minute tab are limited to the one pattern that held up in a backtest of 1,389 windows (Dec 17 to 21, 2026): a reversal after a move over 1.5 times the usual size, 59% (82 of 139).
