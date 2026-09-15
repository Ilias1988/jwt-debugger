import Header from './components/layout/Header';
import EncodedPanel from './components/editor/EncodedPanel';
import DecodedPanel from './components/editor/DecodedPanel';
import SignatureSection from './components/editor/SignatureSection';
import SecurityInsights from './components/features/SecurityInsights';
import EducationalContent from './components/features/EducationalContent';
import ClaimPolicyValidator from './components/features/ClaimPolicyValidator';
import useJwt from './hooks/useJwt';

function App() {
  const jwt = useJwt();

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <Header onApplyTemplate={jwt.applyTemplate} onReset={jwt.reset} />
      <main className="relative z-0 mx-auto flex w-full max-w-[1500px] flex-col gap-4 px-3 py-4 sm:px-5">
        <section className="grid gap-4 py-4 lg:grid-cols-[1fr_auto] lg:items-end" aria-labelledby="page-title">
          <div className="max-w-4xl">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-cyan-400">Browser-based security utility</p>
            <h1 id="page-title" className="mt-2 text-3xl font-black tracking-tight text-white sm:text-4xl">Decode, encode, verify, and analyze JSON Web Tokens</h1>
            <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-400 sm:text-base">Inspect JWT headers and claims, create signed test tokens, verify HMAC or asymmetric signatures, generate lab keys, and surface common implementation risks. Token processing happens locally in your browser.</p>
          </div>
          <div className="flex flex-wrap gap-2 text-xs text-slate-400 lg:justify-end">
            <span className="status-chip border-slate-700 bg-slate-900">No uploads</span>
            <span className="status-chip border-slate-700 bg-slate-900">JWT encoder</span>
            <span className="status-chip border-slate-700 bg-slate-900">Pentest focused</span>
          </div>
        </section>
        <div className="grid min-h-[630px] gap-4 xl:grid-cols-2">
          <EncodedPanel token={jwt.encodedToken} onChange={jwt.setEncodedToken} parseError={jwt.parseError} isDirty={jwt.isDirty} />
          <DecodedPanel
            headerText={jwt.headerText}
            payloadText={jwt.payloadText}
            payload={jwt.payload}
            headerError={jwt.headerError}
            payloadError={jwt.payloadError}
            onHeaderChange={jwt.setHeaderText}
            onPayloadChange={jwt.setPayloadText}
          />
        </div>
        <SignatureSection
          algorithm={jwt.algorithm}
          tokenAlgorithm={jwt.tokenAlgorithm}
          secret={jwt.secret}
          publicKey={jwt.publicKey}
          privateKey={jwt.privateKey}
          verificationKeyMode={jwt.verificationKeyMode}
          jwkText={jwt.jwkText}
          jwksUrl={jwt.jwksUrl}
          verification={jwt.verification}
          isDirty={jwt.isDirty}
          isSigning={jwt.isSigning}
          isVerifying={jwt.isVerifying}
          onAlgorithmChange={jwt.setAlgorithm}
          onSecretChange={jwt.setSecret}
          onPublicKeyChange={jwt.setPublicKey}
          onPrivateKeyChange={jwt.setPrivateKey}
          onVerificationKeyModeChange={jwt.setVerificationKeyMode}
          onJwkTextChange={jwt.setJwkText}
          onJwksUrlChange={jwt.setJwksUrl}
          onVerify={jwt.verifySignature}
          onSign={jwt.signDraft}
        />
        <ClaimPolicyValidator
          policy={jwt.claimPolicy}
          validation={jwt.policyValidation}
          onChange={jwt.setClaimPolicy}
          tokenError={jwt.tokenParseError}
          isDirty={jwt.isDirty}
        />
        <SecurityInsights findings={jwt.findings} />
        <EducationalContent />
      </main>
      <footer className="border-t border-slate-800 px-4 py-5 text-center text-xs leading-5 text-slate-600">
        Built for defensive testing and authorized security research · JWTs and keys are processed locally · Cloudflare Web Analytics records page-view and performance telemetry
      </footer>
    </div>
  );
}

export default App;
