import { ALGORITHMS } from './jwtUtils.js';

const issue = (severity, title, detail, id) => ({ id, severity, title, detail });
const isNumericDate = (value) => typeof value === 'number' && Number.isFinite(value);

export const analyzeToken = ({ header, payload, signature, secret = '', now = Math.floor(Date.now() / 1000) }) => {
  if (!header || !payload) return [];
  const findings = [];
  const alg = header.alg;
  const algorithm = ALGORITHMS[alg];

  if (!algorithm) {
    findings.push(issue('critical', 'Unsupported algorithm', `The declared algorithm “${alg || 'missing'}” is not supported.`, 'unsupported-alg'));
  } else if (alg === 'none' || !signature) {
    findings.push(issue('critical', 'Unsigned token', 'No cryptographic signature protects this token. Accept only in an isolated lab.', 'unsigned'));
  }

  if (algorithm?.type === 'symmetric') {
    const keyBytes = new TextEncoder().encode(secret).length;
    if (!secret) {
      findings.push(issue('info', 'Secret not supplied', 'Add the shared secret to verify the signature and assess its length.', 'missing-secret'));
    } else if (keyBytes < algorithm.minimumKeyBytes) {
      findings.push(issue('warning', 'HMAC key is shorter than the hash output', `${alg} recommends at least ${algorithm.minimumKeyBytes} bytes; the supplied secret is ${keyBytes} bytes.`, 'short-hmac-key'));
    }
  }

  for (const field of ['jku', 'x5u']) {
    if (header[field]) findings.push(issue('warning', `Remote key URL in “${field}”`, 'Servers must allowlist remote key locations to prevent attacker-controlled key retrieval and SSRF.', `remote-${field}`));
  }
  if (header.jwk) findings.push(issue('warning', 'Embedded JWK', 'Never trust a token-supplied verification key unless the application binds it to a trusted issuer.', 'embedded-jwk'));
  if (typeof header.kid === 'string' && /(\.\.[/\\]|['"`;]|\$\{|\{\{)/.test(header.kid)) {
    findings.push(issue('warning', 'Suspicious key identifier', 'The kid value contains characters often used in traversal, injection, or template attacks.', 'suspicious-kid'));
  }
  if (Array.isArray(header.crit) && header.crit.length) {
    findings.push(issue('info', 'Critical extensions declared', `The verifier must understand every crit entry: ${header.crit.join(', ')}.`, 'crit'));
  }

  if (!isNumericDate(payload.exp)) {
    findings.push(issue('warning', 'No expiration claim', 'Long-lived bearer tokens increase replay risk. Prefer a short, enforced exp.', 'missing-exp'));
  } else if (payload.exp <= now) {
    findings.push(issue('critical', 'Token is expired', `exp was reached ${Math.max(0, now - payload.exp)} seconds ago.`, 'expired'));
  } else if (isNumericDate(payload.iat) && payload.exp - payload.iat > 86400) {
    findings.push(issue('info', 'Long token lifetime', `The declared lifetime is about ${Math.ceil((payload.exp - payload.iat) / 3600)} hours.`, 'long-lifetime'));
  }

  if (isNumericDate(payload.nbf) && payload.nbf > now + 60) {
    findings.push(issue('warning', 'Token is not active yet', 'nbf is in the future; a conforming verifier should reject it for now.', 'future-nbf'));
  }
  if (isNumericDate(payload.iat) && payload.iat > now + 300) {
    findings.push(issue('warning', 'Issued-at time is in the future', 'Check clock skew or possible claim manipulation.', 'future-iat'));
  }
  if (!payload.iss) findings.push(issue('info', 'Issuer not declared', 'Production verifiers should bind tokens to an expected issuer.', 'missing-iss'));
  if (!payload.aud) findings.push(issue('info', 'Audience not declared', 'Production verifiers should bind tokens to an expected audience.', 'missing-aud'));

  const sensitivePattern = /^(password|passwd|secret|api[_-]?key|access[_-]?token|refresh[_-]?token)$/i;
  const sensitive = Object.keys(payload).filter((key) => sensitivePattern.test(key));
  if (sensitive.length) {
    findings.push(issue('warning', 'Sensitive data in payload', `JWT payloads are encoded, not encrypted. Review: ${sensitive.join(', ')}.`, 'sensitive-claims'));
  }

  if (!findings.some((finding) => ['critical', 'warning'].includes(finding.severity))) {
    findings.unshift(issue('pass', 'No obvious structural risks', 'Signature trust still depends on strict issuer, audience, algorithm, and key validation by the consuming service.', 'baseline-pass'));
  }

  const order = { critical: 0, warning: 1, info: 2, pass: 3 };
  return findings.sort((a, b) => order[a.severity] - order[b.severity]);
};
