# RahasiaSwap — Confidential Intents from BNB Chain

**BNB Chain Privacy Hackathon · NEAR Intents track ($10,000) · deadline 15 Jan 2027 23:59 UTC (16 Jan 06:59 WIB)**

Private payroll, creator payouts, and agent payments: shield BSC USDT/USDC/BNB into
NEAR Confidential Intents so amounts, pairs, and recipient balances stay off the
public chain — while settlement remains verifiable.

## Why this track / why this product
- NEAR Intents is a $10,000 track (vs $2,500 for Hinkal/Privacy Pools) and the
  confidential rail is production infrastructure (FAR private shard, `imt:` balances).
- Creators and small teams on BSC leak their entire payroll graph with public transfers.
  RahasiaSwap turns one BSC deposit into confidential recipient balances.

## How it works (real integration, no mock)
1. Live BSC token catalog from `GET https://1click.chaindefuser.com/v0/tokens`
   (verified 2026-12-19: BSC USDT/USDC/BNB asset IDs used in `lib.mjs`).
2. Exact 1Click quote payload builder: `depositType: ORIGIN_CHAIN` (BSC) →
   `recipientType: CONFIDENTIAL_INTENTS`, same-asset shield, exact base-unit math (BigInt, no floats).
3. Payroll batch builder: up to 50 confidential intents from a simple CSV.
4. Selective-disclosure receipt: SHA-256 commitment over payload+salt for auditors.
5. Honest privacy model in-app: the BSC deposit leg is public; amount/pair/recipient
   balance are shielded on FAR. We do not overclaim.

### Verified live behaviour
- `POST /v0/quote` with `recipientType: CONFIDENTIAL_INTENTS` returns
  `401 "User authentication is required for confidential intent quotes"` (2026-12-19).
  So the final quote/sign step needs the user's authenticated NEAR session / partner JWT.
  RahasiaSwap builds and validates the exact payload and surfaces that gate in-app;
  no funds move in the demo. Next step with auth: dry quote → deposit address → BSC
  transfer → poll `/v0/status` → confidential balance via 1Click account API.

## Run
```bash
npm test          # 6 tests, payload/payroll/receipt/privacy model
npm run serve     # http://localhost:8080
```
Static site — deployable as-is to GitHub Pages.

## Roadmap
- NEAR wallet sign-in + authenticated confidential quote + status polling
- Unshield flow (`CONFIDENTIAL_INTENTS` → BSC) and balance view
- Scheduled payroll + agent-payment API keys with spend limits

## Auth (two credentials, docs.near-intents.org)
1. **User-Session**: EVM wallet signs an empty intent (`intents: []`, no funds
   move) → `POST /v0/auth/authenticate` → Bearer token for confidential
   quote/balances. Implemented in `auth.mjs`, wired in card 0 of the app.
   The versioned nonce embeds the contract salt, which rotates: `auth.mjs`
   fetches `current_salt` live from `intents.near` (NEAR RPC view call)
   before signing. Verified 2026-12-19: live salt `252812b3`, not the
   documented `e110f317` — hardcoding it would fail authentication.
2. **Partner JWT** from partners.near-intents.org (`X-API-Key`): integration
   auth; confidential access may need enabling by the NEAR team. Demo accepts
   a session-only paste; production must inject server-side, never ship in client.
