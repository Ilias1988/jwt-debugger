import test from 'node:test';
import assert from 'node:assert/strict';
import { parseRequiredClaims, validateClaimPolicy } from '../src/utils/jwtPolicy.js';

const basePolicy = {
  issuer: 'https://issuer.example/',
  audience: 'api://orders',
  subject: 'user-1',
  requiredClaims: 'exp, iat, iss, aud, sub',
  clockTolerance: '30',
  maxTokenAge: '3600',
};

test('parses and deduplicates required claim names', () => {
  assert.deepEqual(parseRequiredClaims('exp, iat exp\nsub'), ['exp', 'iat', 'sub']);
});

test('passes a token that satisfies the configured policy', () => {
  const validation = validateClaimPolicy({
    payload: {
      iss: 'https://issuer.example/',
      aud: ['other', 'api://orders'],
      sub: 'user-1',
      iat: 900,
      nbf: 950,
      exp: 1100,
    },
    policy: basePolicy,
    now: 1000,
  });
  assert.equal(validation.overall, 'pass');
  assert.equal(validation.results.filter((item) => item.status === 'fail').length, 0);
});

test('reports identity, required-claim, expiry, and age failures independently', () => {
  const validation = validateClaimPolicy({
    payload: { iss: 'https://attacker.example/', aud: 'wrong', iat: 100, exp: 800 },
    policy: basePolicy,
    now: 1000,
  });
  assert.equal(validation.overall, 'fail');
  const failed = validation.results.filter((item) => item.status === 'fail').map((item) => item.id);
  assert.ok(failed.includes('required-claims'));
  assert.ok(failed.includes('issuer'));
  assert.ok(failed.includes('audience'));
  assert.ok(failed.includes('subject'));
  assert.ok(failed.includes('expiration'));
});

test('applies clock tolerance to exp, nbf, and iat', () => {
  const validation = validateClaimPolicy({
    payload: { exp: 990, nbf: 1020, iat: 1020 },
    policy: { ...basePolicy, issuer: '', audience: '', subject: '', requiredClaims: '', maxTokenAge: '' },
    now: 1000,
  });
  assert.equal(validation.overall, 'pass');
});
