# Partner JWT application — prep draft (NOT submitted)

Portal: https://partners.near-intents.org (sign up → request access).
Docs note market-maker access involves KYC/KYB; confidential access may need
enabling by the NEAR team. Identity/KYC steps are Paduka's own taps.
Never paste the JWT in chat or commit it; demo field is session-only,
production injects it server-side.

## Paste-ready application text

Project: RahasiaSwap — private payroll / creator payouts from BNB Chain into
NEAR Confidential Intents, built for the BNB Chain Privacy Hackathon
(NEAR Intents track, deadline 16 Jan 2027).

Live demo: https://ghost403-ux.github.io/rahasiaswap/
Code: https://github.com/Ghost403-ux/rahasiaswap

What we built: a 1Click payload builder that shields BSC USDT/USDC/BNB into
Confidential Intents (`depositType: ORIGIN_CHAIN`,
`recipientType: CONFIDENTIAL_INTENTS`), batch payroll for up to 50 recipients,
empty-intent EVM sign-in for a User-Session token, and SHA-256 receipt
commitments for selective disclosure to an auditor. The deposit leg stays
public; amounts/pairs/balances inside Confidential Intents are shielded —
we state that honestly in the UI.

Ask: a Partner JWT (X-API-Key for 1Click) with confidential-intent access
enabled, so the hackathon demo can request a real confidential dry quote.
Expected volume during the hackathon is tiny (demo quotes only, no solver,
no market making, no custody of user funds).

Contact: [Paduka fills: name / email / Telegram or X]
Country: Indonesia. Solo builder.

## Checklist for Paduka
1. Sign up at partners.near-intents.org with your own email.
2. Paste the text above; explicitly mention "BNB Chain Privacy Hackathon"
   and ask for confidential access to be enabled on the JWT.
3. Complete any KYC/KYB step yourself if the portal asks.
4. When the JWT arrives: paste it only into the demo's session-only field
   (or a server env var later) — never in chat, never in the repo.
5. Then: sign in with EVM wallet → Request dry quote → record video.
