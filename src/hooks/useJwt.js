import { useCallback, useMemo, useState } from 'react';
import {
  createUnsignedToken,
  decodeToken,
  isSymmetricAlgorithm,
  normalizeToken,
  signToken,
  verifyTokenSignature,
} from '../utils/jwtUtils';
import { analyzeToken } from '../utils/jwtAnalysis';
import { validateClaimPolicy } from '../utils/jwtPolicy';

export const DEFAULT_HEADER = { alg: 'HS256', typ: 'JWT' };
export const DEFAULT_SECRET = 'your-256-bit-secret';
export const SAMPLE_TOKEN = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c';
export const DEFAULT_POLICY = {
  issuer: '',
  audience: '',
  subject: '',
  requiredClaims: 'exp',
  clockTolerance: '60',
  maxTokenAge: '',
};

const pretty = (value) => JSON.stringify(value, null, 2);
const isRecord = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);

const parseEditor = (text, label) => {
  try {
    const value = JSON.parse(text);
    if (!isRecord(value)) return { value: null, error: `${label} must be a JSON object` };
    return { value, error: null };
  } catch (error) {
    return { value: null, error: `${label}: ${error.message}` };
  }
};

const verificationIdle = { status: 'idle', isValid: null, error: null };

export const useJwt = () => {
  const initial = useMemo(() => decodeToken(SAMPLE_TOKEN), []);
  const [encodedToken, setEncodedTokenState] = useState(initial.token);
  const [header, setHeaderState] = useState(initial.header);
  const [payload, setPayloadState] = useState(initial.payload);
  const [headerText, setHeaderText] = useState(pretty(initial.header));
  const [payloadText, setPayloadText] = useState(pretty(initial.payload));
  const [headerError, setHeaderError] = useState(null);
  const [payloadError, setPayloadError] = useState(null);
  const [parseError, setParseError] = useState(null);
  const [secret, setSecretState] = useState(DEFAULT_SECRET);
  const [publicKey, setPublicKeyState] = useState('');
  const [privateKey, setPrivateKey] = useState('');
  const [verificationKeyMode, setVerificationKeyModeState] = useState('pem');
  const [jwkText, setJwkTextState] = useState('');
  const [jwksUrl, setJwksUrlState] = useState('');
  const [claimPolicy, setClaimPolicy] = useState(DEFAULT_POLICY);
  const [verification, setVerification] = useState(verificationIdle);
  const [isDirty, setIsDirty] = useState(false);
  const [isSigning, setIsSigning] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);

  const decodedToken = useMemo(() => decodeToken(encodedToken), [encodedToken]);
  const algorithm = header?.alg || decodedToken.header?.alg || 'unknown';
  const tokenAlgorithm = decodedToken.header?.alg || 'unknown';
  const isSymmetric = isSymmetricAlgorithm(algorithm);
  const findings = useMemo(() => analyzeToken({
    header: decodedToken.header,
    payload: decodedToken.payload,
    signature: decodedToken.signature,
    secret,
  }), [decodedToken, secret]);
  const policyValidation = useMemo(() => validateClaimPolicy({
    payload: decodedToken.payload,
    policy: claimPolicy,
  }), [decodedToken.payload, claimPolicy]);

  const setEncodedToken = useCallback((rawToken) => {
    const decoded = decodeToken(rawToken);
    setEncodedTokenState(decoded.token || normalizeToken(rawToken));
    setVerification(decoded.error
      ? { status: 'malformed', isValid: false, error: decoded.error }
      : verificationIdle);
    setParseError(decoded.error);
    setIsDirty(false);

    if (!decoded.error) {
      setHeaderState(decoded.header);
      setPayloadState(decoded.payload);
      setHeaderText(pretty(decoded.header));
      setPayloadText(pretty(decoded.payload));
      setHeaderError(null);
      setPayloadError(null);
    }
  }, []);

  const updateHeaderText = useCallback((text) => {
    setHeaderText(text);
    const parsed = parseEditor(text, 'Header');
    setHeaderError(parsed.error);
    setIsDirty(true);
    setVerification(verificationIdle);
    if (parsed.value) setHeaderState(parsed.value);
  }, []);

  const updatePayloadText = useCallback((text) => {
    setPayloadText(text);
    const parsed = parseEditor(text, 'Payload');
    setPayloadError(parsed.error);
    setIsDirty(true);
    setVerification(verificationIdle);
    if (parsed.value) setPayloadState(parsed.value);
  }, []);

  const updateAlgorithm = useCallback((alg) => {
    const nextHeader = { ...(header || {}), alg };
    setHeaderState(nextHeader);
    setHeaderText(pretty(nextHeader));
    setHeaderError(null);
    setIsDirty(true);
    setVerification(verificationIdle);
  }, [header]);

  const updateSecret = useCallback((value) => {
    setSecretState(value);
    setVerification(verificationIdle);
  }, []);

  const updatePublicKey = useCallback((value) => {
    setPublicKeyState(value);
    setVerification(verificationIdle);
  }, []);

  const updateVerificationKeyMode = useCallback((value) => {
    setVerificationKeyModeState(value);
    setVerification(verificationIdle);
  }, []);

  const updateJwkText = useCallback((value) => {
    setJwkTextState(value);
    setVerification(verificationIdle);
  }, []);

  const updateJwksUrl = useCallback((value) => {
    setJwksUrlState(value);
    setVerification(verificationIdle);
  }, []);

  const updateClaimPolicy = useCallback((field, value) => {
    setClaimPolicy((current) => ({ ...current, [field]: value }));
  }, []);

  const signDraft = useCallback(async () => {
    if (headerError || payloadError || !header || !payload) {
      setParseError('Fix the JSON editor errors before signing');
      return false;
    }

    setIsSigning(true);
    const result = await signToken({ header, payload, secret, privateKey });
    setIsSigning(false);
    if (result.error) {
      setParseError(`Signing failed: ${result.error}`);
      return false;
    }

    setEncodedTokenState(result.token);
    setParseError(null);
    setIsDirty(false);
    setVerification(header.alg === 'none'
      ? { status: 'unsigned', isValid: null, error: 'This token has no cryptographic signature' }
      : { status: 'valid', isValid: true, error: null });
    return true;
  }, [header, payload, secret, privateKey, headerError, payloadError]);

  const verifySignature = useCallback(async () => {
    setIsVerifying(true);
    const result = await verifyTokenSignature({
      token: encodedToken,
      secret,
      publicKey,
      verificationKeyMode,
      jwkText,
      jwksUrl,
    });
    setVerification(result);
    setIsVerifying(false);
    return result;
  }, [encodedToken, secret, publicKey, verificationKeyMode, jwkText, jwksUrl]);

  const applyTemplate = useCallback((template) => {
    if (!template?.header || !template?.payload) return;
    const token = createUnsignedToken(template.header, template.payload);
    setHeaderState(template.header);
    setPayloadState(template.payload);
    setHeaderText(pretty(template.header));
    setPayloadText(pretty(template.payload));
    setHeaderError(null);
    setPayloadError(null);
    setEncodedTokenState(token);
    setParseError(null);
    setVerification({ status: 'unsigned', isValid: null, error: 'Template loaded as an unsigned draft' });
    setIsDirty(false);
  }, []);

  const reset = useCallback(() => {
    const decoded = decodeToken(SAMPLE_TOKEN);
    setEncodedTokenState(decoded.token);
    setHeaderState(decoded.header);
    setPayloadState(decoded.payload);
    setHeaderText(pretty(decoded.header));
    setPayloadText(pretty(decoded.payload));
    setHeaderError(null);
    setPayloadError(null);
    setParseError(null);
    setSecretState(DEFAULT_SECRET);
    setPublicKeyState('');
    setPrivateKey('');
    setVerificationKeyModeState('pem');
    setJwkTextState('');
    setJwksUrlState('');
    setClaimPolicy(DEFAULT_POLICY);
    setVerification(verificationIdle);
    setIsDirty(false);
  }, []);

  return {
    encodedToken,
    header,
    payload,
    headerText,
    payloadText,
    headerError,
    payloadError,
    secret,
    publicKey,
    privateKey,
    verificationKeyMode,
    jwkText,
    jwksUrl,
    claimPolicy,
    algorithm,
    tokenAlgorithm,
    isSymmetric,
    verification,
    parseError,
    tokenParseError: decodedToken.error,
    isDirty,
    isSigning,
    isVerifying,
    findings,
    policyValidation,
    setEncodedToken,
    setHeaderText: updateHeaderText,
    setPayloadText: updatePayloadText,
    setSecret: updateSecret,
    setPublicKey: updatePublicKey,
    setPrivateKey,
    setVerificationKeyMode: updateVerificationKeyMode,
    setJwkText: updateJwkText,
    setJwksUrl: updateJwksUrl,
    setClaimPolicy: updateClaimPolicy,
    setAlgorithm: updateAlgorithm,
    applyTemplate,
    verifySignature,
    signDraft,
    reset,
  };
};

export default useJwt;
