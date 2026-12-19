# 404Swap — video + submission prep

Deadline: 16 Jan 2027 06:59 WIB. Required links: codebase, app website, X post, video
(problem + privacy mechanism + demo).

## 90s video script (screen record app, VO Indonesian/English subs)
0-10s Hook: "Payroll on BSC is public — anyone sees who got paid how much."
  Show public explorer-style transfer vs 404Swap.
10-30s Problem+mechanism: BSC USDT → 1Click quote ORIGIN_CHAIN →
  CONFIDENTIAL_INTENTS → shielded imt: balance on FAR private shard.
  Privacy table: deposit leg public, amount/pair/recipient balance shielded.
30-55s Demo 1: build confidential intent (10 USDT, recipient, refund) →
  valid payload JSON. Sign in EVM wallet (empty intent, no funds move) →
  request dry quote, show real API response.
55-75s Demo 2: payroll batch 3 recipients, total, intents generated.
  Receipt commitment SHA-256 for auditor selective disclosure.
75-90s Close: live 1Click BSC catalog, honest auth gate, roadmap
  (unshield, scheduled payroll, agent spend limits). Repo + app links on screen.

Pages live; authenticated confidential dry quote verified live 19 Dec 2026 (HTTP 201, 10 USDT, no spend) — safe to record the real quote response; do not fake a deposit.

## X post draft (finalize links after deploy)
🤫 404Swap — private payroll from BNB Chain via NEAR Confidential Intents.
Shield BSC USDT/USDC/BNB → recipients get confidential balances. No public salary graph.
Selective-disclosure receipts for auditors.
Built for BNB Chain Privacy Hackathon · NEAR Intents track
App: https://ghost403-ux.github.io/rahasiaswap/
Repo: https://github.com/Ghost403-ux/rahasiaswap

## HackQuest fields
Track: NEAR Intents — Confidential Intents ($10,000)
Name/tagline/description: reuse SUBMISSION.md, add two-credential auth paragraph
from INTEGRATION.md. Final submit = Paduka tap only.
