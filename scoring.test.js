const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { computeYes, scoreMarket, DEMO_MARKETS } = require('./scoring.js');

// 1. Every demo market scores 5..95
for (const m of DEMO_MARKETS) {
  const p = computeYes(m);
  assert(p >= 5 && p <= 95, `${m.id} out of range: ${p}`);
}

// 2. Monotonic: higher trend → higher Yes
const base = { id: 't', question: 'x', baseRate: 0.5, factors: { trendPct: 0, weather: 0, day: 0, crowd: 0, sampleSize: 10 }, why: '' };
const low = computeYes({ ...base, factors: { ...base.factors, trendPct: -8 } });
const high = computeYes({ ...base, factors: { ...base.factors, trendPct: 8 } });
assert(high > low, `monotonic failed: ${low} !< ${high}`);

// 3. No-factor market stays near base (50% base → near 50)
const neutral = computeYes(base);
assert(Math.abs(neutral - 50) <= 2, `neutral should be ~50, got ${neutral}`);

// 4. Lean matches pYes
for (const m of DEMO_MARKETS) {
  const s = scoreMarket(m);
  assert(s.pYes + s.pNo === 100, 'pYes+pNo must be 100');
  if (s.pYes >= 65) assert.strictEqual(s.lean, 'Lean YES');
  else if (s.pYes <= 35) assert.strictEqual(s.lean, 'Lean NO');
  else assert.strictEqual(s.lean, 'Too close to call');
}

// 5. HTML loads and is rethemed (no perps leftovers)
const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
assert(html.includes('SolMarket'), 'index missing SolMarket');
assert(html.toLowerCase().includes('demo'), 'demo label missing');
assert(!html.toLowerCase().includes('funding'), 'perps leftover: funding');
assert(!html.toLowerCase().includes('open interest'), 'perps leftover: open interest');

// 6. Malformed inputs never NaN / out-of-range / throw
const malformed = [
  null, undefined, {}, 'oops', 42,
  { id: 'x', question: 'q', baseRate: NaN, factors: {}, why: 'w' },
  { id: 'x', question: 'q', baseRate: Infinity, factors: { trendPct: 'oops', weather: NaN, day: Infinity, crowd: -Infinity, sampleSize: 'lots' }, why: 'w' },
  { id: 'x', question: 'q', baseRate: 0.5, why: 'w' },
  { id: 'x', question: '<script>alert(1)</script>', baseRate: 0.5, factors: {}, why: '<img onerror=alert(1)>' },
  { id: 'x', question: 'q', baseRate: '0.7', factors: { trendPct: '3', sampleSize: '30' }, why: 'w' },
];
for (const bad of malformed) {
  const p = computeYes(bad);
  assert(Number.isFinite(p) && p >= 5 && p <= 95, `malformed pYes not finite in range: ${p} for ${JSON.stringify(bad)}`);
  const s = scoreMarket(bad);
  assert(Number.isFinite(s.pYes) && Number.isFinite(s.pNo), 'malformed score not finite');
  assert.strictEqual(s.pYes + s.pNo, 100, 'pYes+pNo must be 100 for malformed');
  assert(['Low', 'Medium', 'High'].includes(s.confidence), `bad confidence ${s.confidence}`);
  assert(['Lean YES', 'Lean NO', 'Too close to call'].includes(s.lean), `bad lean ${s.lean}`);
}
const xssScore = scoreMarket({ id: 'x', question: '<script>alert(1)</script>', baseRate: 0.5, factors: {}, why: 'w' });
assert.strictEqual(xssScore.question, '<script>alert(1)</script>', 'question preserved as plain string (HTML must render via textContent)');

// 7. Fuzz: extremes stay finite 5..95
const fuzzBases = [0, 0.05, 0.5, 0.95, 1, 2, -5, NaN, Infinity, -Infinity, '0.7', 'oops', undefined, null];
const fuzzTrends = [-20, -10, 0, 10, 20, NaN, Infinity, 'oops', undefined];
for (const b of fuzzBases) {
  for (const t of fuzzTrends) {
    const p = computeYes({ id: 'f', question: 'q', baseRate: b, factors: { trendPct: t, weather: 5, day: -5, crowd: 'oops', sampleSize: NaN }, why: '' });
    assert(Number.isFinite(p) && p >= 5 && p <= 95, `fuzz failed base=${b} trend=${t} -> ${p}`);
  }
}

// 8. XSS: index must render via textContent, never via row innerHTML
assert(html.includes('textContent'), 'index.html must use textContent for safe rendering');
assert(!html.includes('tr.innerHTML'), 'index.html must not use tr.innerHTML (XSS)');

// 9. Live UI wiring: market count tracks the data, Breakdown clamps like scoring.js
assert(html.includes('DEMO_MARKETS.length'), 'statMarkets must track DEMO_MARKETS.length');
assert(html.includes('Math.min(hi, Math.max(lo,'), 'factorRows must clamp like scoring.js so Breakdown matches the %');

// 10. Stat counter must follow the board: set to 0 on empty/unavailable, not stuck at 6
assert(html.includes("statEmpty") && html.includes("statOff"), 'statMarkets must reset to 0 on empty/unavailable boards');
assert((html.match(/statMarkets/g) || []).length >= 4, 'statMarkets must be set in success + empty + offline paths');

console.log(`OK: ${DEMO_MARKETS.length} markets, neutral=${neutral}%, trend low=${low}% high=${high}% (hardened Malformed+fuzz+XSS green)`);
