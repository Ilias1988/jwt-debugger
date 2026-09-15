const result = (id, status, title, detail) => ({ id, status, title, detail });
const hasClaim = (payload, name) => Object.prototype.hasOwnProperty.call(payload, name) && payload[name] !== null;
const toNumber = (value, fallback = 0) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : fallback;
};

export const parseRequiredClaims = (value = '') => [...new Set(
  String(value).split(/[\s,]+/).map((claim) => claim.trim()).filter(Boolean),
)];

export const validateClaimPolicy = ({ payload, policy, now = Math.floor(Date.now() / 1000) }) => {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return { overall: 'unavailable', results: [] };
  }

  const checks = [];
  const tolerance = toNumber(policy.clockTolerance, 0);
  const requiredClaims = parseRequiredClaims(policy.requiredClaims);
  const missingClaims = requiredClaims.filter((claim) => !hasClaim(payload, claim));
  checks.push(result(
    'required-claims',
    missingClaims.length ? 'fail' : requiredClaims.length ? 'pass' : 'skipped',
    'Required claims',
    missingClaims.length ? `Missing: ${missingClaims.join(', ')}` : requiredClaims.length ? `Present: ${requiredClaims.join(', ')}` : 'No required claims configured',
  ));

  const issuerConfigured = Boolean(policy.issuer.trim());
  checks.push(result(
    'issuer',
    !issuerConfigured ? 'skipped' : payload.iss === policy.issuer.trim() ? 'pass' : 'fail',
    'Issuer',
    !issuerConfigured ? 'No expected issuer configured' : payload.iss === policy.issuer.trim() ? 'Matches the expected issuer' : `Expected “${policy.issuer.trim()}”; received “${payload.iss ?? '(missing)'}”`,
  ));

  const expectedAudience = policy.audience.trim();
  const audiences = Array.isArray(payload.aud) ? payload.aud : payload.aud === undefined ? [] : [payload.aud];
  checks.push(result(
    'audience',
    !expectedAudience ? 'skipped' : audiences.includes(expectedAudience) ? 'pass' : 'fail',
    'Audience',
    !expectedAudience ? 'No expected audience configured' : audiences.includes(expectedAudience) ? 'Expected audience is present' : `Expected “${expectedAudience}”; received ${audiences.length ? audiences.map(String).join(', ') : '(missing)'}`,
  ));

  const expectedSubject = policy.subject.trim();
  checks.push(result(
    'subject',
    !expectedSubject ? 'skipped' : payload.sub === expectedSubject ? 'pass' : 'fail',
    'Subject',
    !expectedSubject ? 'No expected subject configured' : payload.sub === expectedSubject ? 'Matches the expected subject' : `Expected “${expectedSubject}”; received “${payload.sub ?? '(missing)'}”`,
  ));

  checks.push(result(
    'expiration',
    typeof payload.exp !== 'number' ? 'skipped' : payload.exp + tolerance >= now ? 'pass' : 'fail',
    'Expiration time',
    typeof payload.exp !== 'number' ? 'No numeric exp claim to evaluate' : payload.exp + tolerance >= now ? 'Token is inside the configured time window' : `Expired ${now - payload.exp} seconds ago`,
  ));

  checks.push(result(
    'not-before',
    typeof payload.nbf !== 'number' ? 'skipped' : payload.nbf - tolerance <= now ? 'pass' : 'fail',
    'Not-before time',
    typeof payload.nbf !== 'number' ? 'No numeric nbf claim to evaluate' : payload.nbf - tolerance <= now ? 'Token is active under the configured tolerance' : `Not active for another ${payload.nbf - now} seconds`,
  ));

  checks.push(result(
    'issued-at',
    typeof payload.iat !== 'number' ? 'skipped' : payload.iat - tolerance <= now ? 'pass' : 'fail',
    'Issued-at time',
    typeof payload.iat !== 'number' ? 'No numeric iat claim to evaluate' : payload.iat - tolerance <= now ? 'iat is not unexpectedly in the future' : `iat is ${payload.iat - now} seconds in the future`,
  ));

  const maximumAge = toNumber(policy.maxTokenAge, 0);
  const age = typeof payload.iat === 'number' ? now - payload.iat : null;
  checks.push(result(
    'maximum-age',
    !maximumAge ? 'skipped' : age === null ? 'fail' : age <= maximumAge + tolerance ? 'pass' : 'fail',
    'Maximum token age',
    !maximumAge ? 'No maximum age configured' : age === null ? 'A numeric iat claim is required for this check' : age <= maximumAge + tolerance ? `Token age ${Math.max(0, age)}s is within the ${maximumAge}s limit` : `Token age ${age}s exceeds the ${maximumAge}s limit`,
  ));

  const evaluated = checks.filter((check) => check.status !== 'skipped');
  const overall = checks.some((check) => check.status === 'fail') ? 'fail' : evaluated.length ? 'pass' : 'unconfigured';
  return { overall, results: checks };
};
