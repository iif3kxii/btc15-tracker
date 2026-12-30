/* Candle pattern detector shared by chart.html and the offline study (node).
   Each bar: {o,h,l,c}. detect(bars, i) looks only at bars[0..i] and returns the
   strongest pattern for bar i, or null. dir: +1 = usually read as up next,
   -1 = usually read as down next, 0 = indecision. */
(function (root) {
  'use strict';
  const P = {
    morning_star:   {name: 'Morning star', dir: 1, code: 'MS', meaning: 'A big red candle, a small pause, then a strong green candle after a drop. Usually read as the drop ending.'},
    evening_star:   {name: 'Evening star', dir: -1, code: 'ES', meaning: 'A big green candle, a small pause, then a strong red candle after a rise. Usually read as the rise ending.'},
    three_soldiers: {name: 'Three white soldiers', dir: 1, code: '3W', meaning: 'Three strong green candles in a row, each closing near its high. Usually read as buyers staying in charge.'},
    three_crows:    {name: 'Three black crows', dir: -1, code: '3B', meaning: 'Three strong red candles in a row, each closing near its low. Usually read as sellers staying in charge.'},
    bull_engulfing: {name: 'Bullish engulfing', dir: 1, code: 'BE', meaning: 'A green candle whose body covers the whole red body before it, after a drop. Usually read as buyers taking over.'},
    bear_engulfing: {name: 'Bearish engulfing', dir: -1, code: 'SE', meaning: 'A red candle whose body covers the whole green body before it, after a rise. Usually read as sellers taking over.'},
    piercing:       {name: 'Piercing line', dir: 1, code: 'PL', meaning: 'After a big red candle, a green candle that wins back more than half of it. Usually read as a bounce starting.'},
    dark_cloud:     {name: 'Dark cloud cover', dir: -1, code: 'DC', meaning: 'After a big green candle, a red candle that gives back more than half of it. Usually read as a pullback starting.'},
    bull_harami:    {name: 'Bullish harami', dir: 1, code: 'bH', meaning: 'A small green candle sitting inside a big red one, after a drop. Usually read as selling slowing down.'},
    bear_harami:    {name: 'Bearish harami', dir: -1, code: 'sH', meaning: 'A small red candle sitting inside a big green one, after a rise. Usually read as buying slowing down.'},
    hammer:         {name: 'Hammer', dir: 1, code: 'H', meaning: 'Long lower wick and a small body near the top, after a drop. Sellers pushed it down and buyers pushed it back. Usually read as a bounce.'},
    hanging_man:    {name: 'Hanging man', dir: -1, code: 'HM', meaning: 'Same shape as a hammer, but after a rise. Usually read as a warning that the rise is tiring.'},
    inv_hammer:     {name: 'Inverted hammer', dir: 1, code: 'IH', meaning: 'Long upper wick and a small body near the bottom, after a drop. Buyers tried to push up. Usually read as a possible bounce.'},
    shooting_star:  {name: 'Shooting star', dir: -1, code: 'SS', meaning: 'Long upper wick and a small body near the bottom, after a rise. Buyers pushed up and got rejected. Usually read as a drop coming.'},
    bull_marubozu:  {name: 'Bullish marubozu', dir: 1, code: 'M+', meaning: 'A big green candle with almost no wicks: buyers controlled the whole candle. Usually read as more upside.'},
    bear_marubozu:  {name: 'Bearish marubozu', dir: -1, code: 'M-', meaning: 'A big red candle with almost no wicks: sellers controlled the whole candle. Usually read as more downside.'},
    doji:           {name: 'Doji', dir: 0, code: 'D', meaning: 'Open and close almost the same: buyers and sellers ended even. Read as indecision; it says nothing about direction by itself.'},
    spinning_top:   {name: 'Spinning top', dir: 0, code: 'ST', meaning: 'Small body with wicks on both sides: neither side won. Read as indecision.'}
  };
  const ORDER = Object.keys(P);

  function parts(b) {
    const r = b.h - b.l, body = Math.abs(b.c - b.o);
    return {r, body, up: b.h - Math.max(b.o, b.c), dn: Math.min(b.o, b.c) - b.l, g: b.c > b.o, red: b.c < b.o};
  }
  /* typical body size over the 14 bars before i, so "big" and "small" scale with how busy the market is */
  function avgBody(bars, i) {
    let s = 0, n = 0;
    for (let j = Math.max(0, i - 14); j < i; j++) { s += Math.abs(bars[j].c - bars[j].o); n++; }
    return n ? s / n : 0;
  }
  /* trend into bar i: compare the close before it with the close 5 bars earlier */
  function trend(bars, i) {
    if (i < 6) return 0;
    const a = bars[i - 6].c, b = bars[i - 1].c, ab = avgBody(bars, i);
    if (b < a - ab * 0.5) return -1;
    if (b > a + ab * 0.5) return 1;
    return 0;
  }

  function detect(bars, i) {
    if (i < 15) return null;
    const x = bars[i], p = parts(x);
    if (!(p.r > 0)) return null;
    const ab = avgBody(bars, i);
    if (!(ab > 0)) return null;
    const t = trend(bars, i);
    const y = bars[i - 1], q = parts(y);
    const z = bars[i - 2], w = parts(z);
    const big = (pp) => pp.body > ab * 1.2;
    const small = (pp) => pp.body < ab * 0.6;
    const strong = (b, pp) => pp.body > ab * 0.8 && pp.body >= pp.r * 0.6;

    // three-candle patterns
    if (trend(bars, i - 2) === -1 && w.red && big(w) && small(q) && p.g && big(p) && x.c > (z.o + z.c) / 2) return 'morning_star';
    if (trend(bars, i - 2) === 1 && w.g && big(w) && small(q) && p.red && big(p) && x.c < (z.o + z.c) / 2) return 'evening_star';
    if (w.g && q.g && p.g && strong(z, w) && strong(y, q) && strong(x, p) && y.c > z.c && x.c > y.c && q.up < q.r * 0.25 && p.up < p.r * 0.25) return 'three_soldiers';
    if (w.red && q.red && p.red && strong(z, w) && strong(y, q) && strong(x, p) && y.c < z.c && x.c < y.c && q.dn < q.r * 0.25 && p.dn < p.r * 0.25) return 'three_crows';

    // two-candle patterns
    const yTop = Math.max(y.o, y.c), yBot = Math.min(y.o, y.c), yMid = (y.o + y.c) / 2;
    if (t === -1 && q.red && p.g && x.c >= yTop && x.o <= yBot && p.body > q.body && q.body > ab * 0.3) return 'bull_engulfing';
    if (t === 1 && q.g && p.red && x.c <= yBot && x.o >= yTop && p.body > q.body && q.body > ab * 0.3) return 'bear_engulfing';
    if (t === -1 && q.red && big(q) && p.g && x.o <= y.c && x.c > yMid && x.c < y.o) return 'piercing';
    if (t === 1 && q.g && big(q) && p.red && x.o >= y.c && x.c < yMid && x.c > y.o) return 'dark_cloud';
    if (t === -1 && q.red && big(q) && p.g && small(p) && Math.max(x.o, x.c) <= yTop && Math.min(x.o, x.c) >= yBot) return 'bull_harami';
    if (t === 1 && q.g && big(q) && p.red && small(p) && Math.max(x.o, x.c) <= yTop && Math.min(x.o, x.c) >= yBot) return 'bear_harami';

    // one-candle patterns
    const smallBody = p.body <= p.r * 0.35;
    if (smallBody && p.dn >= 2 * Math.max(p.body, p.r * 0.05) && p.up <= p.r * 0.15) {
      if (t === -1) return 'hammer';
      if (t === 1) return 'hanging_man';
    }
    if (smallBody && p.up >= 2 * Math.max(p.body, p.r * 0.05) && p.dn <= p.r * 0.15) {
      if (t === -1) return 'inv_hammer';
      if (t === 1) return 'shooting_star';
    }
    if (p.body >= p.r * 0.9 && p.body > ab * 1.3) return p.g ? 'bull_marubozu' : 'bear_marubozu';
    if (p.body <= p.r * 0.1 && p.r > ab * 0.5) return 'doji';
    if (p.body <= p.r * 0.3 && p.up > p.body && p.dn > p.body && p.r > ab * 0.8) return 'spinning_top';
    return null;
  }

  /* plain read of a candle while it forms: who is winning and how much */
  function read(x) {
    const p = parts(x);
    if (!(p.r > 0)) return {text: 'No movement yet.', side: 0};
    const pos = (x.c - x.l) / p.r; // where the price sits inside the candle's range
    const bodyPct = Math.round(p.body / p.r * 100);
    let text, side = 0;
    if (p.body <= p.r * 0.15) text = 'Even so far: price is back near where the candle opened.';
    else if (p.g) { side = 1; text = pos > 0.8 ? 'Buyers in control: price is near the candle high.' : pos > 0.5 ? 'Buyers ahead, but price has come off the high.' : 'Green, but sellers pushed most of the gain back.'; }
    else { side = -1; text = pos < 0.2 ? 'Sellers in control: price is near the candle low.' : pos < 0.5 ? 'Sellers ahead, but price has bounced off the low.' : 'Red, but buyers won back most of the drop.'; }
    const notes = [];
    if (p.up >= p.r * 0.5) notes.push('long upper wick (a push up was rejected)');
    if (p.dn >= p.r * 0.5) notes.push('long lower wick (a push down was rejected)');
    return {text, side, bodyPct, pos, notes};
  }

  const api = {P, ORDER, detect, read, parts};
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.CandlePatterns = api;
})(typeof window !== 'undefined' ? window : globalThis);
