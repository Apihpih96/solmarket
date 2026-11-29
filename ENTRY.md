# Submission draft — SolMarket
Solana Foundation Perps and Prediction Markets · Dec 1–5, 2026 · deadline Dec 5, 21:00 UTC
Submit on: https://hackathons.solana.com/hackathons/perps-and-prediction-markets

- Title: SolMarket
- Tagline: Built on Solana — prediction markets that never close.
- Team: Solo — Apih (builder, Terengganu, Malaysia). Built on Android phone.
- Track: Main track ($100K). Predictor pm-AMM bounty: NOT entered — this is a read-only prototype; pm-AMM integration is stated future work, not claimed.
- GitHub repo (public): https://github.com/Apihpih96/solmarket
- Live demo: https://apihpih96.github.io/solmarket/ (GitHub Pages, main/(root), commit ee5ea32)
- Demo video: https://youtu.be/7m1h9PeNKWM (Unlisted, 1:05, 65s PC recording with AI voiceover + captions; solmarket-demo-v2.mp4 also in chat). Covers hero, ticker, 6 cards, Breakdown, % Lab + Reset, DEMO footer, pm-AMM close.
- Screenshots: screenshot-mobile-390.png, screenshot-desktop-1280.png (in repo + linked in README)

## What it is
A phone-first, read-only morning-market Yes/No probability board for Terengganu. Six everyday questions (fish price at Pasar Payang, rain, market crowd, eggs, weekend crowd, fuel) shown as Yes %, Lean (YES/NO/Too close), and Confidence, from a transparent weighted score. Demo data only. No wallet. No trading. No bets.

## How the % works
Yes % = logistic(base + 1.2×trend + 0.8×weather + 0.6×day + 0.5×crowd), capped 5–95%. Confidence from sample size (Low <20, Medium 20–49, High 50+). Lean YES ≥65%, Lean NO ≤35%. The % Lab on the page recomputes live from the same scoring.js. Every number can be checked by hand.

## Why it matters (narrative)
Stallholders think in prices and weather, not order books. SolMarket makes prediction-market thinking legible in market language — a board you can read on your phone in the morning, with honest confidence labels that say "don't trust this yet."

## Why an AMM fits (main-track narrative, future work)
An order book needs two sides quoting exact prices — thin books for "fish up tomorrow" stay empty. An AMM always quotes, so a stallholder can buy Yes/No with one tap. For long-tail, low-liquidity questions (rain, crowd), always-on quotes beat waiting for a counterparty. Next step after the hackathon: a pm-AMM testnet market for one real question. This prototype proves the board and the math first; no on-chain trading is claimed.

## Repo contents
index.html, scoring.js, scoring.test.js, README.md, ENTRY.md, screenshot-mobile-390.png, screenshot-desktop-1280.png

## Tests
`node scoring.test.js` — range, monotonic, neutral, lean, retheme, malformed-input hardening, fuzz 5–95, XSS textContent checks. Plus real-browser render test: 6 cards correct, % Lab cap/reset, refresh, no overflow at 390px/1280px, zero page errors.

## Honest limitations
- Illustrative demo probabilities — not forecasts, not financial advice.
- Small sample sizes; Low-confidence rows can mislead.
- No resolution oracle, no payout, no order book, no pm-AMM integration yet. Learning tool, not a betting market.

## Still needed from Apih
1. Register on hackathons.solana.com when it opens Dec 1 (wallet or Google).
2. Upload demo video (65s v2) to YouTube as Unlisted and share the link, or approve me uploading it.
3. Final go before submitting (deadline Dec 5, 21:00 UTC = Dec 6, 05:00 MYT).
