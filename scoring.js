/* SolMarket — scoring logic (pure, no DOM, no network)
   Read-only, no wallet, no trading. Demo data only.
   Each market is a Yes/No question. pYes is a transparent logistic
   of: base rate + trend + weather/day factors. Not a bet. */

function clamp(v, lo, hi) { const n = Number(v); if (!Number.isFinite(n)) return lo; return Math.min(hi, Math.max(lo, n)); }

function toFiniteNumber(value, fallback) { if (value === undefined || value === null) return fallback; const n = Number(value); return Number.isFinite(n) ? n : fallback; }

function logit(p) { const x = clamp(p, 0.01, 0.99); return Math.log(x / (1 - x)); }
function sigmoid(z) { const v = Number(z); if (!Number.isFinite(v)) return 0.5; return 1 / (1 + Math.exp(-v)); }

/**
 * factors: { trendPct (-10..10), weather (+/-), day (+/-), crowd (+/-) }
 * baseRate: 0..1 prior for "Yes"
 * Hardened: any non-finite / missing input falls back to neutral (0.5 base, 0 factors) so pYes is always 5..95.
 */
function computeYes(m) {
  const safe = (m && typeof m === "object") ? m : {};
  const factors = (safe.factors && typeof safe.factors === "object") ? safe.factors : {};
  const base = clamp(toFiniteNumber(safe.baseRate, 0.5), 0.05, 0.95);
  const trend = clamp(toFiniteNumber(factors.trendPct, 0), -10, 10) / 10;   // -1..1
  const weather = clamp(toFiniteNumber(factors.weather, 0), -1, 1);
  const day = clamp(toFiniteNumber(factors.day, 0), -1, 1);
  const crowd = clamp(toFiniteNumber(factors.crowd, 0), -1, 1);
  const z = logit(base) + 1.2 * trend + 0.8 * weather + 0.6 * day + 0.5 * crowd;
  const p = sigmoid(z);
  const out = Math.round(clamp(Number.isFinite(p) ? p : 0.5, 0.05, 0.95) * 100);
  return Number.isFinite(out) ? out : 50;
}

function confidenceFor(m) {
  const safe = (m && typeof m === "object") ? m : {};
  const factors = (safe.factors && typeof safe.factors === "object") ? safe.factors : {};
  const n = toFiniteNumber(factors.sampleSize, 0);
  if (n >= 50) return "High";
  if (n >= 20) return "Medium";
  return "Low";
}

function leanFor(pYes) {
  const p = toFiniteNumber(pYes, 50);
  if (p >= 65) return { lean: "Lean YES", tone: "long" };
  if (p <= 35) return { lean: "Lean NO", tone: "short" };
  return { lean: "Too close to call", tone: "flat" };
}

function scoreMarket(m) {
  const safe = (m && typeof m === "object") ? m : {};
  const pYes = computeYes(safe);
  const c = confidenceFor(safe);
  const l = leanFor(pYes);
  return {
    id: safe.id != null ? String(safe.id) : "unknown",
    question: safe.question != null ? String(safe.question) : "Untitled question",
    pYes, pNo: 100 - pYes,
    confidence: c, lean: l.lean, tone: l.tone,
    why: safe.why != null ? String(safe.why) : "",
  };
}

/* Demo data — illustrative only. NOT live prices, NOT real predictions. */
const DEMO_MARKETS = [
  { id: "fish", question: "Will ikan kembong be pricier tomorrow at Pasar Payang?", baseRate: 0.5, factors: { trendPct: 3, weather: -0.2, day: 0.3, crowd: 0.4, sampleSize: 30 }, why: "Trend up, weekday crowd steady. Demo inputs." },
  { id: "rain", question: "Will it rain in Terengganu tomorrow before noon?", baseRate: 0.45, factors: { trendPct: 0, weather: 0.7, day: 0, crowd: 0, sampleSize: 40 }, why: "Wet-season pattern in demo data." },
  { id: "crowd", question: "Will the 7 a.m. market crowd be busy tomorrow?", baseRate: 0.55, factors: { trendPct: 2, weather: 0.1, day: 0.5, crowd: 0.6, sampleSize: 25 }, why: "Early birds + dry demo weather." },
  { id: "eggs", question: "Will telur stay above RM 1.00 each this week?", baseRate: 0.6, factors: { trendPct: -2, weather: 0, day: 0.2, crowd: 0.1, sampleSize: 15 }, why: "Fibers softening slightly in demo." },
  { id: "weekend", question: "Will the weekend market be unusually crowded?", baseRate: 0.5, factors: { trendPct: 1, weather: -0.3, day: 0.8, crowd: 0.5, sampleSize: 10 }, why: "Weekend bump in demo." },
  { id: "fuel", question: "Will boat fuel costs push fish prices up this week?", baseRate: 0.5, factors: { trendPct: 0, weather: 0, day: 0, crowd: 0, sampleSize: 5 }, why: "Too little demo data — stays near 50%." },
];

if (typeof module !== "undefined" && module.exports) {
  module.exports = { clamp, logit, sigmoid, toFiniteNumber, computeYes, confidenceFor, leanFor, scoreMarket, DEMO_MARKETS };
}
