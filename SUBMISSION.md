# HackQuest submission draft — 404Swap

- **Track:** NEAR Intents — Confidential Intents ($10,000)
- **Name:** 404Swap
- **Tagline:** Private payroll & creator payouts from BNB Chain via NEAR Confidential Intents.
- **Codebase:** https://github.com/Ghost403-ux/rahasiaswap
- **App website:** https://ghost403-ux.github.io/rahasiaswap/
- **X post:** [draft below — not posted yet]
- **Video pitch:** `video/404swap-pitch.mp4` — 97.1s, 1920×1080, burned-in subtitles + `video/404swap-pitch.srt`, QC verified 19 Dec 2026; not posted/submitted yet, awaiting Paduka's tap for X post + HackQuest submit

## Description
404Swap shields BSC USDT/USDC/BNB into NEAR Confidential Intents. A creator or
small team deposits once from BSC; recipients receive shielded `imt:` balances on the
FAR private shard, so who got paid how much never hits a public explorer. Features:
live 1Click BSC catalog, exact confidential-quote payload builder
(`ORIGIN_CHAIN` → `CONFIDENTIAL_INTENTS`), 50-recipient private payroll batches,
SHA-256 selective-disclosure receipts for auditors, and an honest privacy model
(BSC deposit leg public; amount/pair/balance shielded). Verified live 19 Dec 2026: authenticated confidential dry quote returned HTTP 201
for 10 USDT (no deposit, no funds moved); unauthenticated quotes return 401, which
the app surfaces as the NEAR sign-in step.

## X post draft
🤫 404Swap: private payroll from BNB Chain via @NEARProtocol Confidential Intents.
Shield BSC USDT → recipients get confidential balances. No public salary graph.
Built for the BNB Chain Privacy Hackathon.
App: https://ghost403-ux.github.io/rahasiaswap/
Repo: https://github.com/Ghost403-ux/rahasiaswap
