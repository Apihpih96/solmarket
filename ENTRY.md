# Entry draft — Solana Perps and Prediction Markets (Dec 1–5)

- Title: SolMarket
- Tagline: Built on Solana — prediction markets that never close.
- Repo suggestion: Apihpih96/solmarket
- Live URL: https://apihpih96.github.io/solmarket/ (GitHub Pages, main/(root), built from b82109b)
- Track: Prediction markets (main track) + pm-AMM fit narrative
- What it does: Read-only, phone-first board answering six Terengganu morning-market questions (fish price, rain, crowd, eggs, weekend crowd, fuel) with Yes %, lean, and confidence, from a transparent weighted score. Demo data only. Built on Solana.
- What it does NOT do: No wallet, no trading, no betting, no live forecasts. Labeled DEMO everywhere.
- Repo contents: index.html, scoring.js, scoring.test.js, README.md, ENTRY.md, screenshot-mobile-390.png, screenshot-desktop-1280.png
- Tests: node scoring.test.js (range, monotonic, neutral, lean, retheme, malformed-input hardening, fuzz 5–95, XSS textContent checks)
- Demo: PC recording with AI voiceover + captions, 65s (solmarket-demo-v2.mp4, attached in chat; not in repo)
- Team: Solo — Apih (builder, Terengganu). Built on Android phone.
