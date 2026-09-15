import { useState } from 'react';
import { AlertTriangle, CheckCircle2, Eye, EyeOff, KeyRound, LoaderCircle, Lock, ShieldCheck, ShieldX, Unlock } from 'lucide-react';
import SecretStrengthMeter from '../features/SecretStrengthMeter';
import { ALGORITHMS, VERIFICATION_KEY_MODES, generateKeyPair, isAsymmetricAlgorithm, isSymmetricAlgorithm } from '../../utils/jwtUtils';

const statusConfig = {
  idle: { icon: KeyRound, title: 'Signature not verified', style: 'border-slate-700 bg-slate-900 text-slate-300' },
  'missing-key': { icon: KeyRound, title: 'Verification key required', style: 'border-amber-500/30 bg-amber-500/10 text-amber-200' },
  unsigned: { icon: AlertTriangle, title: 'Unsigned token', style: 'border-amber-500/30 bg-amber-500/10 text-amber-200' },
  malformed: { icon: ShieldX, title: 'Malformed token', style: 'border-red-500/30 bg-red-500/10 text-red-200' },
  invalid: { icon: ShieldX, title: 'Signature invalid', style: 'border-red-500/30 bg-red-500/10 text-red-200' },
  valid: { icon: ShieldCheck, title: 'Signature cryptographically valid', style: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-200' },
};

const SignatureSection = ({
  algorithm, tokenAlgorithm, secret, publicKey, privateKey, verificationKeyMode, jwkText, jwksUrl,
  verification, isDirty, isSigning, isVerifying, onAlgorithmChange, onSecretChange, onPublicKeyChange,
  onPrivateKeyChange, onVerificationKeyModeChange, onJwkTextChange, onJwksUrlChange, onVerify, onSign,
}) => {
  const [showSecret, setShowSecret] = useState(false);
  const [keyError, setKeyError] = useState('');
  const draftIsSymmetric = isSymmetricAlgorithm(algorithm);
  const draftIsAsymmetric = isAsymmetricAlgorithm(algorithm);
  const tokenIsSymmetric = isSymmetricAlgorithm(tokenAlgorithm);
  const tokenIsAsymmetric = isAsymmetricAlgorithm(tokenAlgorithm);
  const needsSecret = draftIsSymmetric || tokenIsSymmetric;
  const config = statusConfig[verification.status] || statusConfig.idle;
  const StatusIcon = config.icon;

  const handleGenerate = async () => {
    setKeyError('');
    const result = await generateKeyPair(algorithm);
    if (result.error) return setKeyError(result.error);
    onPublicKeyChange(result.publicKey);
    onPrivateKeyChange(result.privateKey);
    onJwkTextChange(JSON.stringify({ keys: [result.publicJwk] }, null, 2));
  };

  return (
    <section className="panel overflow-visible" aria-labelledby="signature-title">
      <div className={`flex flex-col gap-3 border-b px-4 py-3 sm:flex-row sm:items-center sm:justify-between ${config.style}`}>
        <div className="flex items-start gap-3">
          <StatusIcon className="mt-0.5 h-5 w-5 shrink-0" />
          <div>
            <h2 id="signature-title" className="text-sm font-semibold">{config.title}</h2>
            <p className="mt-0.5 text-xs opacity-75">{verification.error || `Encoded token declares ${tokenAlgorithm}. Decode is not verification.`}</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={onVerify} disabled={isVerifying} className="button-secondary">
            {isVerifying ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />} Verify signature
          </button>
          <button type="button" onClick={onSign} disabled={isSigning} className="button-primary">
            {isSigning ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Lock className="h-4 w-4" />} {algorithm === 'none' ? 'Encode unsigned' : isDirty ? 'Encode & sign draft' : 'Encode & sign'}
          </button>
        </div>
      </div>

      <div className="grid gap-5 p-4 xl:grid-cols-[240px_minmax(0,1fr)]">
        <div>
          <label htmlFor="algorithm" className="field-label">Draft signing algorithm</label>
          <select id="algorithm" value={ALGORITHMS[algorithm] ? algorithm : ''} onChange={(event) => onAlgorithmChange(event.target.value)} className="field-input">
            {!ALGORITHMS[algorithm] && <option value="">Unsupported: {algorithm}</option>}
            <optgroup label="HMAC">{Object.values(ALGORITHMS).filter((item) => item.type === 'symmetric').map((item) => <option key={item.name}>{item.name}</option>)}</optgroup>
            <optgroup label="RSA / ECDSA">{Object.values(ALGORITHMS).filter((item) => item.type === 'asymmetric').map((item) => <option key={item.name}>{item.name}</option>)}</optgroup>
            <optgroup label="Security testing"><option value="none">none (unsigned)</option></optgroup>
          </select>
          <p className="mt-2 text-xs leading-5 text-slate-500">{ALGORITHMS[algorithm]?.description || 'The draft declares an algorithm this tool will not execute.'}</p>
          {isDirty && tokenAlgorithm !== algorithm && <p className="mt-2 text-xs text-amber-300">Draft uses {algorithm}; encoded token still uses {tokenAlgorithm}.</p>}
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          {needsSecret && (
            <div className="lg:col-span-2">
              <label htmlFor="secret" className="field-label"><Lock className="h-4 w-4" />HMAC secret {tokenIsSymmetric && draftIsSymmetric ? '(verify and sign)' : tokenIsSymmetric ? '(verify)' : '(sign)'}</label>
              <div className="relative">
                <input id="secret" type={showSecret ? 'text' : 'password'} value={secret} onChange={(event) => onSecretChange(event.target.value)} className="field-input pr-11 font-mono" autoComplete="off" placeholder="Expected HMAC secret" />
                <button type="button" onClick={() => setShowSecret((value) => !value)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" aria-label={showSecret ? 'Hide secret' : 'Show secret'}>{showSecret ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button>
              </div>
              <SecretStrengthMeter secret={secret} algorithm={tokenIsSymmetric ? tokenAlgorithm : algorithm} />
            </div>
          )}

          {tokenIsAsymmetric && (
            <div>
              <label htmlFor="verification-mode" className="field-label"><Unlock className="h-4 w-4 text-emerald-400" />Verification material for {tokenAlgorithm}</label>
              <select id="verification-mode" value={verificationKeyMode} onChange={(event) => onVerificationKeyModeChange(event.target.value)} className="field-input mb-3">
                {Object.entries(VERIFICATION_KEY_MODES).map(([value, item]) => <option key={value} value={value}>{item.name}</option>)}
              </select>
              {verificationKeyMode === 'pem' && <textarea aria-label="Public key PEM" value={publicKey} onChange={(event) => onPublicKeyChange(event.target.value)} className="field-input h-36 resize-none font-mono text-xs" placeholder={'-----BEGIN PUBLIC KEY-----\n...'} />}
              {verificationKeyMode === 'jwk' && <textarea aria-label="JWK or JWKS JSON" value={jwkText} onChange={(event) => onJwkTextChange(event.target.value)} className="field-input h-44 resize-none font-mono text-xs" placeholder={'{\n  "keys": [{ "kty": "RSA", "kid": "..." }]\n}'} />}
              {verificationKeyMode === 'remote' && (
                <div>
                  <input aria-label="Trusted JWKS URL" type="url" value={jwksUrl} onChange={(event) => onJwksUrlChange(event.target.value)} className="field-input" placeholder="https://issuer.example/.well-known/jwks.json" />
                  <p className="mt-2 text-xs leading-5 text-amber-300/80">Verify triggers an outbound GET to this URL. The JWT is not included, but the endpoint receives your IP and browser request metadata. CORS must permit access.</p>
                </div>
              )}
              <p className="mt-2 text-xs text-slate-500">Key selection follows the token’s <code>alg</code> and <code>kid</code>, plus JWK <code>use</code>/<code>key_ops</code>.</p>
            </div>
          )}

          {draftIsAsymmetric && (
            <div>
              <div className="mb-2 flex items-center justify-between gap-3">
                <span className="field-label mb-0"><Lock className="h-4 w-4 text-red-400" />Signing key for {algorithm}</span>
                <button type="button" onClick={handleGenerate} className="button-secondary">Generate lab pair</button>
              </div>
              <textarea aria-label="Private key PKCS8" value={privateKey} onChange={(event) => onPrivateKeyChange(event.target.value)} className="field-input h-36 resize-none font-mono text-xs" placeholder={'-----BEGIN PRIVATE KEY-----\n...'} />
              <p className="mt-2 text-xs text-slate-500">PKCS#8 private key. Generated keys exist only in this browser tab.</p>
              {keyError && <p className="mt-2 text-xs text-red-300">{keyError}</p>}
            </div>
          )}

          {!tokenIsSymmetric && !tokenIsAsymmetric && <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-100">The encoded token does not use a supported signed algorithm, so no verification key is applicable.</div>}
          {!draftIsSymmetric && !draftIsAsymmetric && <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-100">Encoding with <code>alg: none</code> produces an intentionally unsigned lab token. Real applications should reject it.</div>}
        </div>
      </div>
    </section>
  );
};

export default SignatureSection;
