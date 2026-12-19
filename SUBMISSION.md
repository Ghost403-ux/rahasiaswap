# HackQuest submission draft — RahasiaSwap

- **Track:** NEAR Intents — Confidential Intents ($10,000)
- **Name:** RahasiaSwap
- **Tagline:** Private payroll & creator payouts from BNB Chain via NEAR Confidential Intents.
- **Codebase:** https://github.com/Ghost403-ux/rahasiaswap
- **App website:** https://ghost403-ux.github.io/rahasiaswap/
- **X post:** [draft below — not posted yet]
- **Video pitch:** [record 90s: build intent → payroll batch → privacy table → auth gate]

## Description
RahasiaSwap shields BSC USDT/USDC/BNB into NEAR Confidential Intents. A creator or
small team deposits once from BSC; recipients receive shielded `imt:` balances on the
FAR private shard, so who got paid how much never hits a public explorer. Features:
live 1Click BSC catalog, exact confidential-quote payload builder
(`ORIGIN_CHAIN` → `CONFIDENTIAL_INTENTS`), 50-recipient private payroll batches,
SHA-256 selective-disclosure receipts for auditors, and an honest privacy model
(BSC deposit leg public; amount/pair/balance shielded). Verified live against the
1Click API: confidential quotes require user authentication (401), which the app
surfaces as the NEAR sign-in step; no funds move in the demo.

## X post draft
🤫 RahasiaSwap: private payroll from BNB Chain via @NEARProtocol Confidential Intents.
Shield BSC USDT → recipients get confidential balances. No public salary graph.
Built for the BNB Chain Privacy Hackathon.
App: https://ghost403-ux.github.io/rahasiaswap/
Repo: https://github.com/Ghost403-ux/rahasiaswap
