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

console.log(`OK: ${DEMO_MARKETS.length} markets, neutral=${neutral}%, trend low=${low}% high=${high}%`);
