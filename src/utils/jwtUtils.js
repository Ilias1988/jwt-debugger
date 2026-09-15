import * as jose from 'jose';

export const ALGORITHMS = {
  none: { name: 'none', type: 'unsigned', description: 'Unsigned token (unsafe outside labs)' },
  HS256: { name: 'HS256', type: 'symmetric', description: 'HMAC using SHA-256', minimumKeyBytes: 32 },
  HS384: { name: 'HS384', type: 'symmetric', description: 'HMAC using SHA-384', minimumKeyBytes: 48 },
  HS512: { name: 'HS512', type: 'symmetric', description: 'HMAC using SHA-512', minimumKeyBytes: 64 },
  RS256: { name: 'RS256', type: 'asymmetric', description: 'RSA PKCS#1 v1.5 using SHA-256' },
  RS384: { name: 'RS384', type: 'asymmetric', description: 'RSA PKCS#1 v1.5 using SHA-384' },
  RS512: { name: 'RS512', type: 'asymmetric', description: 'RSA PKCS#1 v1.5 using SHA-512' },
  PS256: { name: 'PS256', type: 'asymmetric', description: 'RSA-PSS using SHA-256' },
  PS384: { name: 'PS384', type: 'asymmetric', description: 'RSA-PSS using SHA-384' },
  PS512: { name: 'PS512', type: 'asymmetric', description: 'RSA-PSS using SHA-512' },
  ES256: { name: 'ES256', type: 'asymmetric', description: 'ECDSA using P-256 and SHA-256' },
  ES384: { name: 'ES384', type: 'asymmetric', description: 'ECDSA using P-384 and SHA-384' },
  ES512: { name: 'ES512', type: 'asymmetric', description: 'ECDSA using P-521 and SHA-512' },
};

const BASE64URL_PATTERN = /^[A-Za-z0-9_-]+$/;
const isRecord = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);

export const VERIFICATION_KEY_MODES = {
  pem: { name: 'PEM public key', description: 'SPKI encoded public key' },
  jwk: { name: 'JWK / JWKS JSON', description: 'Local public JSON Web Key material' },
  remote: { name: 'JWKS URL', description: 'Fetch a trusted remote key set on demand' },
};

export const normalizeToken = (value = '') => {
  const trimmed = String(value).trim().replace(/^Bearer\s+/i, '');
  return trimmed.replace(/\s+/g, '');
};

export const base64UrlEncode = (value) => {
  const data = new TextEncoder().encode(String(value));
  return jose.base64url.encode(data);
};

export const base64UrlDecode = (value) => {
  if (!value || !BASE64URL_PATTERN.test(value)) throw new Error('Segment is not valid base64url');
  const data = jose.base64url.decode(value);
  return new TextDecoder('utf-8', { fatal: true }).decode(data);
};

export const decodeToken = (input) => {
  const token = normalizeToken(input);
  if (!token) return { token: '', header: null, payload: null, signature: '', error: 'Paste a JWT to begin' };

  const parts = token.split('.');
  if (parts.length !== 3) {
    return { token, header: null, payload: null, signature: '', error: 'A compact JWT must contain exactly three segments' };
  }

  try {
    const header = JSON.parse(base64UrlDecode(parts[0]));
    const payload = JSON.parse(base64UrlDecode(parts[1]));
    if (!isRecord(header)) throw new Error('Protected header must be a JSON object');
    if (!isRecord(payload)) throw new Error('Payload must be a JSON object');
    if (typeof header.alg !== 'string' || !header.alg) throw new Error('Protected header is missing "alg"');
    return { token, header, payload, signature: parts[2], parts, error: null };
  } catch (error) {
    return { token, header: null, payload: null, signature: parts[2] || '', error: error.message };
  }
};

export const createUnsignedToken = (header, payload) => {
  if (!isRecord(header) || !isRecord(payload)) throw new Error('Header and payload must be JSON objects');
  return `${base64UrlEncode(JSON.stringify(header))}.${base64UrlEncode(JSON.stringify(payload))}.`;
};

const assertSupportedAlgorithm = (alg) => {
  const algorithm = ALGORITHMS[alg];
  if (!algorithm) throw new Error(`Unsupported algorithm: ${alg || '(missing)'}`);
  return algorithm;
};

export const signToken = async ({ header, payload, secret = '', privateKey = '' }) => {
  try {
    if (!isRecord(header) || !isRecord(payload)) throw new Error('Header and payload must be JSON objects');
    const alg = header.alg;
    const algorithm = assertSupportedAlgorithm(alg);
    if (algorithm.type === 'unsigned') {
      return { token: createUnsignedToken({ ...header, alg: 'none' }, payload), error: null };
    }

    let key;
    if (algorithm.type === 'symmetric') {
      if (!secret) throw new Error('A secret key is required for HMAC signing');
      key = new TextEncoder().encode(secret);
    } else {
      if (!privateKey.trim()) throw new Error('A PKCS#8 private key is required for signing');
      key = await jose.importPKCS8(privateKey.trim(), alg);
    }

    const token = await new jose.SignJWT(payload).setProtectedHeader({ ...header, alg }).sign(key);
    return { token, error: null };
  } catch (error) {
    return { token: null, error: error.message };
  }
};

const parseJwkSet = (value) => {
  if (!value.trim()) throw new Error('Paste a public JWK or JWKS document');
  const parsed = JSON.parse(value);
  const keys = Array.isArray(parsed?.keys) ? parsed.keys : parsed?.kty ? [parsed] : null;
  if (!keys?.length || !keys.every(isRecord)) throw new Error('Expected a public JWK object or a JWKS object with a non-empty keys array');
  if (keys.some((key) => key.kty === 'oct')) throw new Error('Symmetric oct keys belong in the HMAC secret field');

  const publicKeys = keys.map((key) => {
    const { d, p, q, dp, dq, qi, oth, ...publicKey } = key;
    return publicKey;
  });
  return { keys: publicKeys };
};

export const validateJwksUrl = (value) => {
  let url;
  try {
    url = new URL(value);
  } catch {
    throw new Error('Enter a valid JWKS URL');
  }
  const localHttp = url.protocol === 'http:' && ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname);
  if (url.protocol !== 'https:' && !localHttp) throw new Error('JWKS URLs must use HTTPS (HTTP is allowed only for localhost labs)');
  if (url.username || url.password) throw new Error('JWKS URLs must not contain credentials');
  if (url.hash) throw new Error('Remove the URL fragment from the JWKS address');
  return url;
};

export const verifyTokenSignature = async ({
  token,
  secret = '',
  publicKey = '',
  verificationKeyMode = 'pem',
  jwkText = '',
  jwksUrl = '',
}) => {
  const decoded = decodeToken(token);
  if (decoded.error) return { status: 'malformed', isValid: false, error: decoded.error };

  try {
    const alg = decoded.header.alg;
    const algorithm = assertSupportedAlgorithm(alg);
    if (algorithm.type === 'unsigned') {
      return { status: 'unsigned', isValid: null, error: 'This token has no cryptographic signature' };
    }
    if (!decoded.signature) {
      return { status: 'unsigned', isValid: null, error: 'The signature segment is empty' };
    }

    let key;
    let keySource = algorithm.type === 'symmetric' ? 'shared-secret' : verificationKeyMode;
    if (algorithm.type === 'symmetric') {
      if (!secret) return { status: 'missing-key', isValid: null, error: 'Enter the shared secret to verify this signature' };
      key = new TextEncoder().encode(secret);
    } else if (verificationKeyMode === 'pem') {
      if (!publicKey.trim()) return { status: 'missing-key', isValid: null, error: 'Enter the public key to verify this signature' };
      key = await jose.importSPKI(publicKey.trim(), alg);
    } else if (verificationKeyMode === 'jwk') {
      key = jose.createLocalJWKSet(parseJwkSet(jwkText));
    } else if (verificationKeyMode === 'remote') {
      key = jose.createRemoteJWKSet(validateJwksUrl(jwksUrl), {
        timeoutDuration: 5000,
        cooldownDuration: 30000,
        cacheMaxAge: 600000,
      });
    } else {
      throw new Error(`Unknown verification key mode: ${verificationKeyMode}`);
    }

    const result = await jose.compactVerify(decoded.token, key, { algorithms: [alg] });
    return { status: 'valid', isValid: true, header: result.protectedHeader, keySource, error: null };
  } catch (error) {
    return { status: 'invalid', isValid: false, error: error.message };
  }
};

export const getTokenParts = (token) => {
  const [header = '', payload = '', signature = ''] = normalizeToken(token).split('.');
  return { header, payload, signature };
};

export const isSymmetricAlgorithm = (alg) => ALGORITHMS[alg]?.type === 'symmetric';
export const isAsymmetricAlgorithm = (alg) => ALGORITHMS[alg]?.type === 'asymmetric';

export const generateKeyPair = async (alg = 'RS256') => {
  try {
    if (!isAsymmetricAlgorithm(alg)) throw new Error('Select an asymmetric algorithm first');
    const { publicKey, privateKey } = await jose.generateKeyPair(alg, { extractable: true });
    const kid = `lab-${alg.toLowerCase()}-key`;
    const publicJwk = { ...(await jose.exportJWK(publicKey)), alg, kid, use: 'sig', key_ops: ['verify'] };
    const privateJwk = { ...(await jose.exportJWK(privateKey)), alg, kid, use: 'sig', key_ops: ['sign'] };
    return {
      publicKey: await jose.exportSPKI(publicKey),
      privateKey: await jose.exportPKCS8(privateKey),
      publicJwk,
      privateJwk,
      error: null,
    };
  } catch (error) {
    return { publicKey: null, privateKey: null, error: error.message };
  }
};
