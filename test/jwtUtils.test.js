import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createUnsignedToken,
  decodeToken,
  generateKeyPair,
  normalizeToken,
  signToken,
  validateJwksUrl,
  verifyTokenSignature,
} from '../src/utils/jwtUtils.js';
import { analyzeToken } from '../src/utils/jwtAnalysis.js';

const secret = '0123456789abcdef0123456789abcdef';

test('normalizes Bearer values and whitespace', () => {
  assert.equal(normalizeToken('  Bearer aaa.bbb.ccc\n'), 'aaa.bbb.ccc');
});

test('decodes a compact JWT without claiming it is trusted', () => {
  const token = createUnsignedToken({ alg: 'none', typ: 'JWT' }, { sub: 'user-1' });
  const result = decodeToken(token);
  assert.equal(result.error, null);
  assert.equal(result.header.alg, 'none');
  assert.equal(result.payload.sub, 'user-1');
  assert.equal(result.signature, '');
});

test('rejects malformed compact serialization', () => {
  assert.match(decodeToken('one.two').error, /exactly three segments/i);
  assert.match(decodeToken('@@@.e30.signature').error, /base64url/i);
});

test('signs and verifies HMAC with an exact algorithm allowlist', async () => {
  const signed = await signToken({
    header: { alg: 'HS256', typ: 'JWT' },
    payload: { sub: 'user-1', exp: Math.floor(Date.now() / 1000) + 60 },
    secret,
  });
  assert.equal(signed.error, null);

  const valid = await verifyTokenSignature({ token: signed.token, secret });
  assert.equal(valid.status, 'valid');
  assert.equal(valid.isValid, true);

  const parts = signed.token.split('.');
  parts[2] = parts[2].slice(0, -1) + (parts[2].endsWith('a') ? 'b' : 'a');
  const invalid = await verifyTokenSignature({ token: parts.join('.'), secret });
  assert.equal(invalid.status, 'invalid');
});

test('keeps signature integrity separate from expiration policy', async () => {
  const signed = await signToken({
    header: { alg: 'HS256', typ: 'JWT' },
    payload: { sub: 'user-1', exp: 1 },
    secret,
  });
  const verification = await verifyTokenSignature({ token: signed.token, secret });
  assert.equal(verification.status, 'valid');

  const decoded = decodeToken(signed.token);
  const findings = analyzeToken({ ...decoded, secret, now: 100 });
  assert.ok(findings.some((finding) => finding.id === 'expired'));
});

test('surfaces risky JOSE headers and sensitive claims', () => {
  const findings = analyzeToken({
    header: { alg: 'RS256', kid: '../../keys/admin', jku: 'https://attacker.example/jwks' },
    payload: { exp: 200, secret: 'visible' },
    signature: 'abc',
    now: 100,
  });
  const ids = findings.map((finding) => finding.id);
  assert.ok(ids.includes('suspicious-kid'));
  assert.ok(ids.includes('remote-jku'));
  assert.ok(ids.includes('sensitive-claims'));
});

test('generates and uses an asymmetric ES256 key pair', async () => {
  const keys = await generateKeyPair('ES256');
  assert.equal(keys.error, null);
  const signed = await signToken({
    header: { alg: 'ES256', typ: 'JWT', kid: keys.publicJwk.kid },
    payload: { sub: 'user-1' },
    privateKey: keys.privateKey,
  });
  assert.equal(signed.error, null);
  const verified = await verifyTokenSignature({ token: signed.token, publicKey: keys.publicKey });
  assert.equal(verified.status, 'valid');

  const jwkVerified = await verifyTokenSignature({
    token: signed.token,
    verificationKeyMode: 'jwk',
    jwkText: JSON.stringify({ keys: [keys.publicJwk] }),
  });
  assert.equal(jwkVerified.status, 'valid');
  assert.equal(jwkVerified.keySource, 'jwk');
});

test('uses kid when selecting a key from a local JWKS', async () => {
  const keys = await generateKeyPair('ES256');
  const signed = await signToken({
    header: { alg: 'ES256', kid: keys.publicJwk.kid },
    payload: { sub: 'user-1' },
    privateKey: keys.privateKey,
  });
  const wrongKey = { ...keys.publicJwk, kid: 'a-different-key' };
  const result = await verifyTokenSignature({
    token: signed.token,
    verificationKeyMode: 'jwk',
    jwkText: JSON.stringify({ keys: [wrongKey] }),
  });
  assert.equal(result.status, 'invalid');
  assert.match(result.error, /matching key|no applicable key/i);
});

test('requires safe JWKS URL schemes', () => {
  assert.equal(validateJwksUrl('https://issuer.example/jwks').protocol, 'https:');
  assert.equal(validateJwksUrl('http://localhost:8080/jwks').hostname, 'localhost');
  assert.throws(() => validateJwksUrl('http://issuer.example/jwks'), /HTTPS/);
  assert.throws(() => validateJwksUrl('https://user:pass@issuer.example/jwks'), /credentials/);
});
