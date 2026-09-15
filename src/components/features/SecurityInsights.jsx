import { AlertOctagon, AlertTriangle, CheckCircle2, Info, Radar } from 'lucide-react';

const severityConfig = {
  critical: { Icon: AlertOctagon, badge: 'Critical', style: 'border-red-500/25 bg-red-500/5 text-red-200', icon: 'text-red-400' },
  warning: { Icon: AlertTriangle, badge: 'Review', style: 'border-amber-500/25 bg-amber-500/5 text-amber-100', icon: 'text-amber-400' },
  info: { Icon: Info, badge: 'Note', style: 'border-sky-500/20 bg-sky-500/5 text-sky-100', icon: 'text-sky-400' },
  pass: { Icon: CheckCircle2, badge: 'Baseline', style: 'border-emerald-500/20 bg-emerald-500/5 text-emerald-100', icon: 'text-emerald-400' },
};

const SecurityInsights = ({ findings }) => (
  <section className="panel" aria-labelledby="insights-title">
    <div className="panel-heading">
      <div>
        <div className="flex items-center gap-2">
          <Radar className="h-4 w-4 text-cyan-300" />
          <h2 id="insights-title" className="text-sm font-semibold text-white">Security insights</h2>
        </div>
        <p className="mt-1 text-xs text-slate-500">Fast static triage for common JWT implementation risks — not proof of exploitability</p>
      </div>
      <span className="status-chip border-slate-700 bg-slate-900 text-slate-400">{findings.length} checks surfaced</span>
    </div>
    <div className="grid gap-3 p-4 md:grid-cols-2 xl:grid-cols-3">
      {findings.length === 0 ? (
        <p className="text-sm text-slate-500">Paste a valid token to run the checks.</p>
      ) : findings.map((finding) => {
        const config = severityConfig[finding.severity];
        const Icon = config.Icon;
        return (
          <article key={finding.id} className={`rounded-xl border p-3 ${config.style}`}>
            <div className="flex items-start gap-2.5">
              <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${config.icon}`} />
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-sm font-semibold">{finding.title}</h3>
                  <span className="text-[10px] font-bold uppercase tracking-wider opacity-60">{config.badge}</span>
                </div>
                <p className="mt-1 text-xs leading-5 opacity-75">{finding.detail}</p>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  </section>
);

export default SecurityInsights;
