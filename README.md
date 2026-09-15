# JWT Workbench

A security-focused JWT encoder, decoder, signature verifier, and claim-policy workbench that runs in the browser.

[Open the live tool](https://ilias1988.github.io/jwt-debugger/) · [Report an issue](https://github.com/Ilias1988/jwt-debugger/issues) · [Personal website](https://ilias1988.me/)

![JWT Workbench interface](screenshot.png)

## What it does

JWT Workbench helps developers, security testers, and students inspect JSON Web Tokens without hiding the important trust boundaries. It can decode an imported token, edit its JSON as a separate draft, create signed lab tokens, verify an existing signature, validate application claims, and highlight common JWT/JOSE risks.

Token processing happens locally in the browser. There is no application backend that receives the editor contents.

## Core workflow

| Action | What changes | What it proves |
| --- | --- | --- |
| Paste or type a JWT | Decodes the compact token | Nothing about trust; decoding is not verification |
| Edit header or payload | Creates a visible unsaved draft | The imported token remains unchanged |
| Verify signature | Checks the existing encoded token and selected verification material | Cryptographic integrity for the explicitly allowed algorithm |
| Encode & sign draft | Replaces the encoded token with the newly signed draft | The draft was signed with the supplied key |
| Validate claim policy | Evaluates the encoded payload against configured rules | Whether the token satisfies the selected application policy |

Signature integrity and claim-policy validation are intentionally separate. A correctly signed token may still be expired, issued by the wrong authority, or intended for another audience.

## Phase 2 features

### Encode, sign, and verify

- Strict three-part compact-JWT parsing and base64url/JSON validation
- Raw JWT and `Authorization: Bearer …` input
- HMAC signing and verification: HS256, HS384, HS512
- RSA signing and verification: RS256/384/512 and PS256/384/512
- ECDSA signing and verification: ES256, ES384, ES512
- Deliberate `alg: none` generation for authorized lab testing
- Exact-algorithm allowlisting during verification
- Browser-generated RSA and EC lab key pairs

### PEM, JWK, and JWKS

- PEM public-key verification
- Local public JWK or JWKS document verification
- Standards-based key selection using `alg`, `kid`, `use`, and `key_ops`
- Opt-in remote JWKS verification with HTTPS enforcement
- HTTP allowed only for localhost lab endpoints
- Remote fetch occurs only after an explicit **Verify signature** action
- Private and symmetric JWK material is rejected from the public-key verification path

The workbench never follows an untrusted token's `jku` automatically. A remote JWKS endpoint must be selected and trusted by the user.

### Claim policy validator

- Exact expected issuer (`iss`)
- Expected audience (`aud`), including array-valued audiences
- Optional exact subject (`sub`)
- Configurable required claims
- Expiration (`exp`), not-before (`nbf`), and issued-at (`iat`) checks
- Configurable clock tolerance
- Optional maximum token age
- Independent pass/fail/skipped results for each rule

### Security analysis

The static analyzer surfaces quick review points for:

- unsigned tokens and algorithm confusion indicators
- short HMAC secrets
- suspicious `kid` values
- remote `jku` and `x5u` headers
- embedded JWK material
- missing expiry, issuer, or audience
- expired or not-yet-valid timestamps
- sensitive claims in the readable payload

These findings are triage hints, not proof of exploitability.

## Privacy and network behavior

JWT parsing, JSON editing, signing, key generation, local-key verification, and claim validation run in the browser. Tokens, HMAC secrets, and private keys are not submitted to an application server.

Two explicit network integrations exist:

1. Cloudflare Web Analytics records aggregate page-view and performance telemetry. The application does not attach token or editor content to analytics requests.
2. Remote JWKS mode requests the configured public key set only after **Verify signature** is clicked. The JWT is not included, but the JWKS host receives ordinary browser request metadata such as the visitor's IP address and Origin. The endpoint must permit CORS.

Browser extensions, clipboard managers, screenshots, and the host browser remain outside this application's trust boundary. Prefer sanitized lab values instead of production credentials.

## Run locally

Requirements: Node.js 20.19+ and npm.

```bash
git clone https://github.com/Ilias1988/jwt-debugger.git
cd jwt-debugger
npm ci
npm run dev
```

Vite opens the development server at `http://localhost:3000/jwt-debugger/`.

## Quality checks

```bash
npm run check
```

The quality gate runs the Node test suite and a production Vite build. Current automated coverage includes JWT parsing, HMAC and asymmetric signing, local JWKS key selection, JWKS URL safety, claim policies, SEO metadata, structured data, analytics markup, and the Google Search Console verification file.

To check dependencies separately:

```bash
npm audit
```

## Deploy to GitHub Pages

```bash
npm run deploy
```

The project uses Vite's `/jwt-debugger/` base path and publishes `dist/` through `gh-pages`.

## SEO and site integrations

- canonical URL and search-friendly description
- Open Graph and X/Twitter card metadata
- `SoftwareApplication` and `FAQPage` JSON-LD
- semantic single-`h1` page structure and educational content
- `robots.txt` and XML sitemap
- Google Search Console HTML verification file
- Cloudflare Web Analytics

## Project structure

```text
src/
├── components/
│   ├── editor/               # Encoded, decoded, and signature workspaces
│   ├── features/             # Policy, analysis, education, dates, templates
│   └── layout/               # Navigation and profile links
├── hooks/
│   ├── useJwt.js             # Explicit application state transitions
│   └── useSecretStrength.js  # Algorithm-aware HMAC guidance
└── utils/
    ├── jwtUtils.js           # Parse, sign, verify, JWK/JWKS, key generation
    ├── jwtAnalysis.js        # Static JWT/JOSE risk checks
    ├── jwtPolicy.js          # Configurable claim-policy validation
    ├── dateUtils.js
    └── templates.js
test/
├── jwtUtils.test.js
├── jwtPolicy.test.js
└── seo.test.js
```

## Design principles

- Decode never implies trust.
- Imported tokens and edited drafts remain distinct.
- Signing and verification require explicit user actions.
- The token's `alg` is never accepted as an unrestricted algorithm choice.
- Key provenance and application policy matter as much as signature validity.
- Security warnings explain uncertainty instead of presenting scanner output as fact.

## Roadmap

Possible next steps include OIDC discovery, certificate-chain inspection, richer token-diff views, import/exportable policy presets, and additional authorized-testing helpers. Production-grade trust decisions should always remain server-side.

## Responsible use

Use this project only with tokens and systems you own or are explicitly authorized to test. Never publish real signing keys, and never treat a successful decode as authentication.

## Author

Built by **Ilias Georgopoulos (Ilias1988)**.

- Website: [ilias1988.me](https://ilias1988.me/)
- GitHub: [@Ilias1988](https://github.com/Ilias1988)
- LinkedIn: [Ilias Georgopoulos](https://www.linkedin.com/in/ilias-georgopoulos-b491a3371/)
- X: [@EliotGeo](https://x.com/EliotGeo)

## License

No license file is currently included. Add an explicit license before distributing or reusing the source outside the repository's existing terms.
