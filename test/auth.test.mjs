import test from 'node:test'; import assert from 'node:assert';
import { buildVersionedNonce, buildEmptyIntentPayload, normalizeErc191Signature, base58Encode, quoteHeaders } from '../auth.mjs';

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
