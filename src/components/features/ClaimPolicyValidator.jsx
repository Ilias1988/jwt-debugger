import { Ban, CheckCircle2, CircleDashed, ListChecks, ShieldAlert } from 'lucide-react';

const checkStyle = {
  pass: { Icon: CheckCircle2, className: 'border-emerald-500/20 bg-emerald-500/5 text-emerald-100', icon: 'text-emerald-400' },
  fail: { Icon: Ban, className: 'border-red-500/25 bg-red-500/5 text-red-100', icon: 'text-red-400' },
  skipped: { Icon: CircleDashed, className: 'border-slate-800 bg-slate-950/35 text-slate-300', icon: 'text-slate-600' },
};

const ClaimPolicyValidator = ({ policy, validation, onChange, tokenError, isDirty }) => {
  const overall = validation.overall;
  const evaluated = validation.results.filter((item) => item.status !== 'skipped');
  const failures = validation.results.filter((item) => item.status === 'fail').length;

  return (
    <section className="panel" aria-labelledby="policy-title">
      <div className="panel-heading">
        <div>
          <div className="flex items-center gap-2">
            <ListChecks className="h-4 w-4 text-violet-300" />
            <h2 id="policy-title" className="text-sm font-semibold text-white">Claim policy validator</h2>
            {overall === 'pass' && <span className="status-chip border-emerald-500/30 bg-emerald-500/10 text-emerald-300">Policy passed</span>}
            {overall === 'fail' && <span className="status-chip border-red-500/30 bg-red-500/10 text-red-300">{failures} failed</span>}
          </div>
          <p className="mt-1 text-xs text-slate-500">Evaluate the encoded token against the policy your API should enforce</p>
        </div>
        {isDirty && <p className="max-w-xs text-right text-xs text-amber-300">Unsaved JSON draft is excluded until encoded</p>}
      </div>

      <div className="grid gap-5 p-4 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)]">
        <div className="grid content-start gap-3 sm:grid-cols-2">
          <label className="block"><span className="field-label">Expected issuer (iss)</span><input value={policy.issuer} onChange={(event) => onChange('issuer', event.target.value)} className="field-input" placeholder="https://issuer.example/" /></label>
          <label className="block"><span className="field-label">Expected audience (aud)</span><input value={policy.audience} onChange={(event) => onChange('audience', event.target.value)} className="field-input" placeholder="api://my-service" /></label>
          <label className="block"><span className="field-label">Expected subject (sub)</span><input value={policy.subject} onChange={(event) => onChange('subject', event.target.value)} className="field-input" placeholder="Optional exact subject" /></label>
          <label className="block"><span className="field-label">Required claims</span><input value={policy.requiredClaims} onChange={(event) => onChange('requiredClaims', event.target.value)} className="field-input font-mono" placeholder="exp, iat, iss, aud" /></label>
          <label className="block"><span className="field-label">Clock tolerance (seconds)</span><input type="number" min="0" value={policy.clockTolerance} onChange={(event) => onChange('clockTolerance', event.target.value)} className="field-input" /></label>
          <label className="block"><span className="field-label">Maximum token age (seconds)</span><input type="number" min="0" value={policy.maxTokenAge} onChange={(event) => onChange('maxTokenAge', event.target.value)} className="field-input" placeholder="Optional, uses iat" /></label>
          <div className="rounded-xl border border-violet-500/20 bg-violet-500/5 p-3 text-xs leading-5 text-violet-100/70 sm:col-span-2">
            Claim checks do not establish authenticity. Require both a valid signature and a passing policy before trusting a token.
          </div>
        </div>

        <div>
          {tokenError ? (
            <div className="flex items-start gap-3 rounded-xl border border-red-500/20 bg-red-500/5 p-4 text-sm text-red-200"><ShieldAlert className="mt-0.5 h-5 w-5 shrink-0" /><div><p className="font-semibold">Policy unavailable</p><p className="mt-1 text-xs opacity-75">Fix the encoded token first: {tokenError}</p></div></div>
          ) : (
            <div className="grid gap-2 sm:grid-cols-2">
              {validation.results.map((check) => {
                const style = checkStyle[check.status];
                const Icon = style.Icon;
                return (
                  <article key={check.id} className={`rounded-xl border p-3 ${style.className}`}>
                    <div className="flex items-start gap-2.5"><Icon className={`mt-0.5 h-4 w-4 shrink-0 ${style.icon}`} /><div><h3 className="text-xs font-semibold uppercase tracking-wide">{check.title}</h3><p className="mt-1 text-xs leading-5 opacity-70">{check.detail}</p></div></div>
                  </article>
                );
              })}
              {!evaluated.length && <p className="text-sm text-slate-500">Configure at least one policy expectation.</p>}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default ClaimPolicyValidator;
