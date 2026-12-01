# SolMarket

> A read-only morning-market probability board; Solana integration is future work.

A phone-first, read-only morning-market prediction board. Think: “Will ikan kembong be pricier tomorrow at Pasar Payang?” and “Will it rain in Terengganu before noon?” — shown as clear Yes/No probabilities with a plain-English reason.

Built by Apih from Terengganu on an Android phone. Demo data only. No wallet. No trading. No betting. Independent project for the Solana Foundation Perps and Prediction Markets hackathon; Solana integration is future work.

## Features

- Six demo markets (fish price, rain, crowd, eggs, weekend crowd, fuel) as cards with animated Yes %, Lean badge, Confidence (Low/Medium/High) and an openable Breakdown of each factor
- Ticker marquee of market trends (pauses on hover, respects reduced-motion)
- % Lab: drag sliders for base/trend/weather/day/crowd and watch Yes % recompute live from the same `scoring.js`, with Reset to 50%
- Transparent scoring — every % can be recomputed by hand from the weights
- Mobile layout, Refresh button, works offline from two static files
- DEMO DATA badge everywhere; footer disclaimer

## How scoring works

Yes % = logistic(base rate + 1.2×trend + 0.8×weather + 0.6×day + 0.5×crowd), capped 5–95% so one input can’t pin it to 0 or 100.

- base rate: prior for the question (e.g. 50% for fish)
- trend: recent direction, -10..10
- weather/day/crowd: -1..1 nudges
- Confidence: sample size Low <20, Medium 20–49, High 50+

Lean YES ≥65%, Lean NO ≤35%, else “Too close to call.” Logic lives in `scoring.js`; tests in `scoring.test.js`.

## Screenshots

Board on phone (390px) and desktop (1280px) — see [screenshot-mobile-390.png](screenshot-mobile-390.png) and [screenshot-desktop-1280.png](screenshot-desktop-1280.png) in this repo. Live: https://apihpih96.github.io/solmarket/

## How to run locally

No build step, no dependencies.

```
node scoring.test.js
# then open index.html in a browser (or: npx serve .)
```

## Data sources

Demo inputs only. A live version would pull: MET Malaysia (rain), market price receipts (fish/eggs — photo receipts), and own crowd counts. No paywalled or scraped data. Nothing is traded.

## Limitations

- Illustrative demo probabilities — not forecasts, not financial advice.
- Small sample sizes; Low-confidence rows can mislead.
- No resolution oracle, no payout, no order book. Learning tool, not a betting market.

## Hackathon fit

Solana Foundation Perps and Prediction Markets (Dec 1–5, 2026), prediction-markets track. SolMarket makes prediction markets legible to stallholders who think in prices and weather, not order books.

### Why an AMM (pm-AMM) fits outcome tokens

- An order book needs two sides quoting exact prices — thin books for “fish up tomorrow” stay empty. An AMM always quotes, so a stallholder can buy Yes/No with one tap.
- LMSR is great but built for information pricing with a subsidy; a Solana pm-AMM for outcome tokens keeps it simple: priced shares, clear payout ($1 per Yes if it resolves Yes).
- Parimutuel pays everyone the same pool — no early-price signal. An AMM moves the price as more people buy Yes, so the board itself shows growing conviction.
- For long-tail, low-liquidity questions (rain, crowd), always-on quotes beat waiting for a counterparty.

Full pm-AMM integration is future work; this prototype proves the board and the math first.

## Demo video script (<90s) — recorded demo v3 (1:07, AI voiceover + captions, solmarket-demo-v3.mp4) — watch: https://youtu.be/FaLA8eSMGqo (Unlisted)

1. (0–10s) “I’m Apih from Terengganu. I build on my phone. This is SolMarket — a read-only morning-market probability board.” Show board.
2. (10–30s) Tap Refresh. “Six questions: fish, rain, crowd. Each shows Yes %, a lean, and confidence.”
3. (30–55s) Open a card’s Breakdown and the % Lab. Drag sliders, hit Reset. “The math is one line: base + trend + weather + day + crowd. You can check it by hand. Capped 5–95.”
4. (55–75s) Point at DEMO badge. “Everything here is demo data. No wallet, no bets. It’s for learning how markets read.”
5. (75–90s) “For Solana: AMMs always quote, so thin questions like rain can still trade. Next step is a pm-AMM testnet market. Thanks.”
