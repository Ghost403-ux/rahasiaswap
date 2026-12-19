import test from 'node:test'; import assert from 'node:assert';
import { buildVersionedNonce, buildEmptyIntentPayload, normalizeErc191Signature, base58Encode, quoteHeaders, parseSaltHex, fetchCurrentSalt, signInWithEvmWallet } from '../auth.mjs';

test('versioned nonce layout', () => {
  const now = new Date('2026-12-19T12:00:00Z');
  const n = buildVersionedNonce({ now, random: new Uint8Array(7).fill(9) });
  assert.equal(n.length, 32);
  assert.deepEqual([...n.slice(0, 4)], [0x56, 0x28, 0xf6, 0xc6]);
  assert.equal(n[4], 0);
  assert.deepEqual([...n.slice(5, 9)], [0xe1, 0x10, 0xf3, 0x17]);
  assert.deepEqual([...n.slice(25)], Array(7).fill(9));
});
test('empty intent payload', () => {
  const p = JSON.parse(buildEmptyIntentPayload({ signerId: '0xABCDEF0000000000000000000000000000000001' }));
  assert.equal(p.signer_id, '0xabcdef0000000000000000000000000000000001');
  assert.equal(p.verifying_contract, 'intents.near');
  assert.deepEqual(p.intents, []);
  assert.equal(Buffer.from(p.nonce, 'base64').length, 32);
});
test('signature v normalization + base58', () => {
  const sig = '0x' + '11'.repeat(64) + '1b'; // v=27
  const out = normalizeErc191Signature(sig);
  assert.ok(out.startsWith('secp256k1:'));
  assert.equal(base58Encode(new Uint8Array([0, 0, 1])), '112');
});
test('quote headers', () => {
  assert.deepEqual(quoteHeaders({}), { 'Content-Type': 'application/json' });
  const h = quoteHeaders({ userSession: 'u', partnerJwt: 'p' });
  assert.equal(h.Authorization, 'Bearer u'); assert.equal(h['X-API-Key'], 'p');
});

test('dynamic current_salt parsing + nonce embedding', () => {
  assert.deepEqual([...parseSaltHex('252812b3')], [0x25, 0x28, 0x12, 0xb3]);
  assert.deepEqual([...parseSaltHex('"0x252812B3"')], [0x25, 0x28, 0x12, 0xb3]);
  assert.throws(() => parseSaltHex('xyz'));
  const n = buildVersionedNonce({ salt: '252812b3', random: new Uint8Array(7) });
  assert.deepEqual([...n.slice(5, 9)], [0x25, 0x28, 0x12, 0xb3]);
  const p = JSON.parse(buildEmptyIntentPayload({ signerId: '0x' + '1'.repeat(40), salt: '252812b3' }));
  assert.deepEqual([...Buffer.from(p.nonce, 'base64').slice(5, 9)], [0x25, 0x28, 0x12, 0xb3]);
});
test('fetchCurrentSalt decodes NEAR RPC view result', async () => {
  const rpcBytes = [...Buffer.from('"252812b3"')];
  let seen;
  const fetchFn = async (url, opts) => { seen = { url, body: JSON.parse(opts.body) };
    return { ok: true, status: 200, json: async () => ({ result: { result: rpcBytes } }) }; };
  const { saltHex, salt } = await fetchCurrentSalt(fetchFn);
  assert.equal(saltHex, '252812b3'); assert.deepEqual([...salt], [0x25, 0x28, 0x12, 0xb3]);
  assert.equal(seen.body.params.account_id, 'intents.near');
  assert.equal(seen.body.params.method_name, 'current_salt');
});
test('signIn fetches salt before signing and embeds it', async () => {
  const order = []; let signedPayload;
  const ethereum = { request: async ({ method, params }) => {
    if (method === 'eth_requestAccounts') return ['0xABCDEF0000000000000000000000000000000001'];
    order.push('sign'); signedPayload = params[0];
    return '0x' + '11'.repeat(64) + '1b'; } };
  const fetchFn = async (url) => {
    if (url.includes('rpc.mainnet.near.org')) { order.push('salt');
      return { ok: true, status: 200, json: async () => ({ result: { result: [...Buffer.from('"252812b3"')] } }) }; }
    order.push('auth');
    return { ok: true, status: 200, json: async () => ({ accessToken: 'tok', expiresIn: 3600 }) }; };
  const s = await signInWithEvmWallet(ethereum, fetchFn);
  assert.deepEqual(order, ['salt', 'sign', 'auth']);
  assert.equal(s.saltHex, '252812b3'); assert.equal(s.accessToken, 'tok');
  const nonce = Buffer.from(JSON.parse(signedPayload).nonce, 'base64');
  assert.deepEqual([...nonce.slice(5, 9)], [0x25, 0x28, 0x12, 0xb3]);
});
