import { BookOpen, KeyRound, ScanSearch, ShieldCheck } from 'lucide-react';

const EducationalContent = () => (
  <div className="space-y-4">
    <section className="panel p-5 sm:p-7" aria-labelledby="how-it-works">
      <div className="max-w-3xl">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-cyan-400">Learn while you test</p>
        <h2 id="how-it-works" className="mt-2 text-2xl font-bold text-white">How JWT debugging works</h2>
        <p className="mt-3 leading-7 text-slate-400">A JSON Web Token usually contains a protected header, a claims payload, and a signature. The first two parts are base64url encoded, not encrypted, so anyone holding the token can read them. The signature is what lets a verifier detect tampering—when it is checked with the correct key and an explicitly allowed algorithm.</p>
      </div>
      <div className="mt-6 grid gap-3 md:grid-cols-3">
        <article className="rounded-xl border border-slate-800 bg-slate-950/45 p-4">
          <ScanSearch className="h-5 w-5 text-pink-400" />
          <h3 className="mt-3 font-semibold text-white">1. Decode</h3>
          <p className="mt-2 text-sm leading-6 text-slate-400">Inspect header fields such as <code>alg</code> and <code>kid</code>, then review claims such as <code>iss</code>, <code>aud</code>, <code>exp</code>, and <code>nbf</code>.</p>
        </article>
        <article className="rounded-xl border border-slate-800 bg-slate-950/45 p-4">
          <KeyRound className="h-5 w-5 text-fuchsia-400" />
          <h3 className="mt-3 font-semibold text-white">2. Encode & sign</h3>
          <p className="mt-2 text-sm leading-6 text-slate-400">Edit JSON claims, select an algorithm, and create a compact signed JWT using an HMAC secret or asymmetric private key.</p>
        </article>
        <article className="rounded-xl border border-slate-800 bg-slate-950/45 p-4">
          <ShieldCheck className="h-5 w-5 text-cyan-300" />
          <h3 className="mt-3 font-semibold text-white">3. Verify & validate</h3>
          <p className="mt-2 text-sm leading-6 text-slate-400">Check signature integrity with PEM, JWK, or a trusted JWKS endpoint, then enforce issuer, audience, lifetime, required claims, and an algorithm allowlist.</p>
        </article>
      </div>
    </section>

    <section className="grid gap-4 lg:grid-cols-2">
      <article className="panel p-5 sm:p-6">
        <h2 className="text-lg font-bold text-white">JWK and JWKS verification</h2>
        <p className="mt-3 text-sm leading-7 text-slate-400">A JSON Web Key (JWK) represents cryptographic key material as JSON. A JSON Web Key Set (JWKS) publishes one or more public keys, usually selected through the JWT header’s <code>kid</code>. Only trust a JWKS endpoint that is pinned to the expected issuer—never fetch an arbitrary <code>jku</code> supplied by an untrusted token.</p>
      </article>
      <article className="panel p-5 sm:p-6">
        <h2 className="text-lg font-bold text-white">Signature plus claim policy</h2>
        <p className="mt-3 text-sm leading-7 text-slate-400">A valid signature proves that the signed bytes match a key; it does not prove that the token belongs to your API. The policy validator models the second half of verification by checking expected <code>iss</code>, <code>aud</code>, <code>sub</code>, required claims, timestamps, clock tolerance, and maximum token age.</p>
      </article>
    </section>

    <section className="grid gap-4 lg:grid-cols-2">
      <article className="panel p-5 sm:p-6">
        <div className="flex items-center gap-2"><ShieldCheck className="h-5 w-5 text-emerald-400" /><h2 className="text-lg font-bold text-white">Decode is not verification</h2></div>
        <p className="mt-3 text-sm leading-7 text-slate-400">A malformed, expired, attacker-generated, or completely unsigned JWT can still be decoded. Treat decoded data as untrusted input until the signature and application-specific claims have been validated. This workbench deliberately keeps “decode”, “verify”, and “sign” as separate actions so the trust boundary remains visible.</p>
      </article>
      <article className="panel p-5 sm:p-6">
        <div className="flex items-center gap-2"><BookOpen className="h-5 w-5 text-amber-400" /><h2 className="text-lg font-bold text-white">Useful checks during a pentest</h2></div>
        <ul className="mt-3 space-y-2 text-sm leading-6 text-slate-400">
          <li>• Test whether the server rejects <code>alg: none</code> and algorithm confusion.</li>
          <li>• Review how <code>kid</code>, <code>jku</code>, <code>x5u</code>, and embedded <code>jwk</code> values select keys.</li>
          <li>• Confirm <code>iss</code>, <code>aud</code>, <code>exp</code>, and <code>nbf</code> are enforced—not merely present.</li>
          <li>• Never submit real production secrets to third-party tools; this app processes values locally.</li>
        </ul>
      </article>
    </section>

    <section className="panel p-5 sm:p-7" aria-labelledby="faq-title">
      <h2 id="faq-title" className="text-xl font-bold text-white">JWT debugger FAQ</h2>
      <div className="mt-4 divide-y divide-slate-800">
        <details className="group py-4"><summary className="cursor-pointer font-semibold text-slate-200">Is it safe to paste a JWT here?</summary><p className="mt-2 max-w-4xl text-sm leading-6 text-slate-400">Processing runs in your browser and the application has no token-processing backend. Even so, use sanitized lab tokens whenever possible: browser extensions, screen capture, clipboard history, and analytics configuration are separate trust considerations.</p></details>
        <details className="group py-4"><summary className="cursor-pointer font-semibold text-slate-200">Can a JWT be decoded without its secret?</summary><p className="mt-2 max-w-4xl text-sm leading-6 text-slate-400">Yes. The header and payload are encoded for transport, not encrypted. The secret or public key is needed to verify the signature, not to read the claims.</p></details>
        <details className="group py-4"><summary className="cursor-pointer font-semibold text-slate-200">Why can an expired token have a valid signature?</summary><p className="mt-2 max-w-4xl text-sm leading-6 text-slate-400">Signature validity and claim validity are different checks. An expired token can remain cryptographically authentic while no longer being acceptable under the verifier’s time policy.</p></details>
        <details className="group py-4"><summary className="cursor-pointer font-semibold text-slate-200">Which JWT algorithms are supported?</summary><p className="mt-2 max-w-4xl text-sm leading-6 text-slate-400">The workbench supports HMAC SHA-2, RSA PKCS#1 v1.5, RSA-PSS, and ECDSA variants. It can also create an intentionally unsigned <code>alg: none</code> token for authorized security testing.</p></details>
        <details className="group py-4"><summary className="cursor-pointer font-semibold text-slate-200">Does the JWKS URL receive my JWT?</summary><p className="mt-2 max-w-4xl text-sm leading-6 text-slate-400">No. When you explicitly click Verify, the browser requests only the JWKS document. The remote endpoint still receives normal request metadata such as your IP address and Origin, and must permit browser access through CORS.</p></details>
      </div>
    </section>
  </div>
);

export default EducationalContent;
