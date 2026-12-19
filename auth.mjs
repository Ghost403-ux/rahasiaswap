// RahasiaSwap NEAR auth integration (prep module, merge into lib.mjs after approval)
// Official routes (docs.near-intents.org, verified 2026-12-19):
// 1) Partner JWT from partners.near-intents.org -> X-API-Key (integration auth, secret: server-side only in production)
// 2) User-Session: wallet signs EMPTY intent -> POST /v0/auth/authenticate -> accessToken
//    Send accessToken as Authorization: Bearer on confidential quote / balances / history.
// Confidential quote 401 without auth; confidential access may also be invite-enabled per Partner JWT.

export const ONECLICK = 'https://1click.chaindefuser.com';
export const MAGIC = [0x56, 0x28, 0xf6, 0xc6]; // sha256("<versioned_nonce>")[:4]
export const FALLBACK_SALT_HEX = 'e110f317'; // documented production salt; rotates — never trust it, fetch current_salt
export const NEAR_RPC = 'https://rpc.mainnet.near.org';
export function parseSaltHex(hex) {
  const clean = String(hex).trim().replace(/^"|"$/g, '').replace(/^0x/i, '');
  if (!/^[0-9a-fA-F]{8}$/.test(clean)) throw new Error(`Invalid current_salt: ${hex}`);
  const out = new Uint8Array(4);
  for (let i = 0; i < 4; i++) out[i] = parseInt(clean.slice(i * 2, i * 2 + 2), 16);
  return out;
}
// Salt rotates periodically (docs: "Always fetch the current salt before constructing intents").
// Live check 2026-12-19: intents.near current_salt = 252812b3, not the documented e110f317.
export async function fetchCurrentSalt(fetchFn = fetch, rpcUrl = NEAR_RPC) {
  const r = await fetchFn(rpcUrl, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ jsonrpc: '2.0', id: 'rahasiaswap', method: 'query',
      params: { request_type: 'call_function', finality: 'final', account_id: 'intents.near',
        method_name: 'current_salt', args_base64: 'e30=' } }),
  });
  const body = await r.json().catch(() => ({}));
  const bytes = body?.result?.result;
  if (!r.ok || !Array.isArray(bytes)) throw new Error(`current_salt fetch failed HTTP ${r.status}: ${JSON.stringify(body).slice(0, 200)}`);
  const text = String.fromCharCode(...bytes); // JSON string, e.g. "\"252812b3\""
  let hex; try { hex = JSON.parse(text); } catch { hex = text; }
  return { saltHex: String(hex).toLowerCase(), salt: parseSaltHex(hex) };
}

const B58 = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
export function base58Encode(bytes) {
  let zeros = 0; while (zeros < bytes.length && bytes[zeros] === 0) zeros++;
  let n = 0n; for (const b of bytes) n = n * 256n + BigInt(b);
  let s = ''; while (n > 0n) { s = B58[Number(n % 58n)] + s; n /= 58n; }
  return '1'.repeat(zeros) + s;
}
export function bytesToBase64(bytes) {
  let bin = ''; for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin);
}
function u64LE(value) { // BigInt nanoseconds
  const out = new Uint8Array(8); let v = BigInt(value);
  for (let i = 0; i < 8; i++) { out[i] = Number(v & 0xffn); v >>= 8n; }
  return out;
}
// VersionedNonce V1: MAGIC(4) || VERSION 0x00(1) || SALT(4) || DEADLINE ns LE(8) || INNER(15)
// INNER (timestamped variant): start ns LE(8) || random(7)
export function buildVersionedNonce({ now = new Date(), deadline, random = crypto.getRandomValues(new Uint8Array(7)), salt = parseSaltHex(FALLBACK_SALT_HEX) } = {}) {
  const startNs = BigInt(now.getTime()) * 1000000n;
  const deadlineNs = BigInt((deadline ?? new Date(now.getTime() + 60000)).getTime()) * 1000000n;
  const out = new Uint8Array(32);
  const saltBytes = typeof salt === 'string' ? parseSaltHex(salt) : salt;
  if (saltBytes.length !== 4) throw new Error('Salt must be 4 bytes');
  out.set(MAGIC, 0); out[4] = 0x00; out.set(saltBytes, 5);
  out.set(u64LE(deadlineNs), 9); out.set(u64LE(startNs), 17); out.set(random.slice(0, 7), 25);
  return out;
}
export function buildEmptyIntentPayload({ signerId, now = new Date(), salt }) {
  const deadline = new Date(now.getTime() + 60000);
  return JSON.stringify({
    signer_id: signerId.toLowerCase(),
    verifying_contract: 'intents.near',
    deadline: deadline.toISOString(),
    nonce: bytesToBase64(buildVersionedNonce({ now, deadline, salt })),
    intents: [],
  });
}
export function normalizeErc191Signature(sigHex) {
  const hex = sigHex.replace(/^0x/, '');
  if (!/^[0-9a-fA-F]{130}$/.test(hex)) throw new Error('Invalid 65-byte signature');
  const bytes = new Uint8Array(65);
  for (let i = 0; i < 65; i++) bytes[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  if (bytes[64] === 27 || bytes[64] === 28) bytes[64] -= 27; // verifier expects v in {0,1}
  return 'secp256k1:' + base58Encode(bytes);
}
// Browser flow: EVM wallet (MetaMask etc.) personal_sign empty intent -> User-Session.
// No transaction, no funds move. Tokens kept in memory only by caller.
export async function signInWithEvmWallet(ethereum = globalThis.ethereum, fetchFn = fetch) {
  if (!ethereum) throw new Error('No EVM wallet found — install MetaMask or use Partner JWT route');
  const [address] = await ethereum.request({ method: 'eth_requestAccounts' });
  const { salt, saltHex } = await fetchCurrentSalt(fetchFn); // before signing: wrong salt = wasted signature
  const payload = buildEmptyIntentPayload({ signerId: address, salt });
  const sig = await ethereum.request({ method: 'personal_sign', params: [payload, address] });
  const signedData = { standard: 'erc191', payload, signature: normalizeErc191Signature(sig) };
  const r = await fetchFn(`${ONECLICK}/v0/auth/authenticate`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ signedData }),
  });
  const body = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`Authenticate failed HTTP ${r.status}: ${JSON.stringify(body).slice(0, 300)}`);
  return { address: address.toLowerCase(), accessToken: body.accessToken, expiresIn: body.expiresIn, saltHex };
}
export function quoteHeaders({ userSession, partnerJwt } = {}) {
  const h = { 'Content-Type': 'application/json' };
  if (userSession) h.Authorization = `Bearer ${userSession}`;
  if (partnerJwt) h['X-API-Key'] = partnerJwt; // demo paste only; production: inject via server proxy, never ship in client bundle
  return h;
}
export async function requestConfidentialQuote(payload, auth = {}, fetchFn = fetch) {
  const r = await fetchFn(`${ONECLICK}/v0/quote`, {
    method: 'POST', headers: quoteHeaders(auth), body: JSON.stringify(payload),
  });
  return { status: r.status, body: await r.json().catch(() => ({})) };
}
export async function getConfidentialBalances(userSession, fetchFn = fetch) {
  const r = await fetchFn(`${ONECLICK}/v0/account/balances`, {
    headers: { Authorization: `Bearer ${userSession}` },
  });
  return { status: r.status, body: await r.json().catch(() => ({})) };
}
