/* Buy/sell signal rules shared by chart.html and the offline backtest (node).
   Signals only use finished candles: a signal on bar i is known at bar i's close.
   compute(bars, key) returns an array the length of bars: +1 buy, -1 sell, 0 nothing.
   Repeats of the same side are dropped, so signals alternate buy, sell, buy... */
(function (root) {
  'use strict';
  const S = {
    ema: {name: 'EMA 9/21 cross', short: 'EMA cross', how: 'Buy when the 9-candle EMA crosses above the 21-candle EMA; sell when it crosses below. A trend-following rule.'},
    rsi: {name: 'RSI 14 30/70', short: 'RSI 30/70', how: 'Buy when RSI 14 climbs back above 30 (leaving oversold); sell when it drops back below 70 (leaving overbought). A buy-the-dip rule.'},
    macd: {name: 'MACD 12/26/9 cross', short: 'MACD cross', how: 'Buy when the MACD line crosses above its 9-candle signal line; sell when it crosses below. A momentum rule.'}
  };
  const KEYS = Object.keys(S);

  function emaArr(src, n) {
    const out = new Float64Array(src.length).fill(NaN), k = 2 / (n + 1); let e = NaN;
    for (let i = 0; i < src.length; i++) {
      if (i === n - 1) { let s = 0; for (let j = 0; j < n; j++) s += src[j]; e = s / n; }
      else if (i >= n) e = src[i] * k + e * (1 - k);
      out[i] = e;
    }
    return out;
  }
  function rsiArr(src, n) {
    const out = new Float64Array(src.length).fill(NaN); let g = 0, l = 0;
    for (let i = 1; i < src.length; i++) {
      const d = src[i] - src[i - 1], up = d > 0 ? d : 0, dn = d < 0 ? -d : 0;
      if (i <= n) { g += up; l += dn; if (i === n) { g /= n; l /= n; out[i] = l === 0 ? 100 : 100 - 100 / (1 + g / l); } }
      else { g = (g * (n - 1) + up) / n; l = (l * (n - 1) + dn) / n; out[i] = l === 0 ? 100 : 100 - 100 / (1 + g / l); }
    }
    return out;
  }
  function crossings(a, b) { // +1 where a crosses above b, -1 where below
    const out = new Int8Array(a.length);
    for (let i = 1; i < a.length; i++) {
      const p = a[i - 1] - b[i - 1], q = a[i] - b[i];
      if (!isFinite(p) || !isFinite(q)) continue;
      if (p <= 0 && q > 0) out[i] = 1; else if (p >= 0 && q < 0) out[i] = -1;
    }
    return out;
  }
  function compute(bars, key) {
    const c = bars.length && typeof bars[0] === 'object' ? Float64Array.from(bars, b => b.c) : bars;
    let raw;
    if (key === 'ema') raw = crossings(emaArr(c, 9), emaArr(c, 21));
    else if (key === 'macd') {
      const f = emaArr(c, 12), s = emaArr(c, 26), m = new Float64Array(c.length);
      for (let i = 0; i < c.length; i++) m[i] = f[i] - s[i];
      const start = m.findIndex(isFinite), sig = new Float64Array(c.length).fill(NaN);
      if (start >= 0) { const e = emaArr(m.subarray(start), 9); sig.set(e, start); }
      raw = crossings(m, sig);
    } else if (key === 'rsi') {
      const r = rsiArr(c, 14); raw = new Int8Array(c.length);
      for (let i = 1; i < c.length; i++) {
        if (!isFinite(r[i - 1])) continue;
        if (r[i - 1] <= 30 && r[i] > 30) raw[i] = 1; else if (r[i - 1] >= 70 && r[i] < 70) raw[i] = -1;
      }
    } else return new Int8Array(c.length);
    let last = 0;
    for (let i = 0; i < raw.length; i++) { if (raw[i] === 0) continue; if (raw[i] === last) raw[i] = 0; else last = raw[i]; }
    return raw;
  }
  const api = {S, KEYS, compute};
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.TradeSignals = api;
})(typeof window !== 'undefined' ? window : globalThis);
