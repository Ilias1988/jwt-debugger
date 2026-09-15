import { AlertCircle, Braces, FileJson } from 'lucide-react';
import DateDisplay from '../features/DateDisplay';

const JsonEditor = ({ text, onChange, label, tone, icon: Icon, error }) => (
  <div className="flex min-h-0 flex-1 flex-col">
    <div className={`flex items-center justify-between border-b border-slate-800 px-4 py-2.5 ${tone}`}>
      <div className="flex items-center gap-2">
        <Icon className="h-4 w-4" />
        <span className="font-mono text-xs font-semibold tracking-widest">{label}</span>
      </div>
      {error && <span className="flex items-center gap-1 text-xs text-red-300"><AlertCircle className="h-3.5 w-3.5" />Invalid JSON</span>}
    </div>
    <textarea
      value={text}
      onChange={(event) => onChange(event.target.value)}
      className={`min-h-[180px] flex-1 resize-none bg-slate-950/40 p-4 font-mono text-sm leading-6 text-slate-200 outline-none focus:ring-2 focus:ring-inset ${error ? 'ring-1 ring-inset ring-red-500/60' : 'focus:ring-cyan-500/30'}`}
      spellCheck="false"
      aria-label={`${label} JSON editor`}
      aria-invalid={Boolean(error)}
    />
    {error && <p className="border-t border-red-500/20 bg-red-500/5 px-4 py-2 text-xs text-red-300">{error}</p>}
  </div>
);

const DecodedPanel = ({ headerText, payloadText, payload, headerError, payloadError, onHeaderChange, onPayloadChange }) => {
  const timestamps = ['exp', 'iat', 'nbf', 'auth_time']
    .filter((field) => typeof payload?.[field] === 'number')
    .map((field) => [field, payload[field]]);

  return (
    <section className="panel flex h-full flex-col" aria-labelledby="decoded-title">
      <div className="panel-heading">
        <div>
          <h2 id="decoded-title" className="text-sm font-semibold text-white">Decoded claims</h2>
          <p className="mt-1 text-xs text-slate-500">Changes stay as a draft until you explicitly sign</p>
        </div>
      </div>
      <div className="flex min-h-0 flex-1 flex-col">
        <JsonEditor text={headerText} onChange={onHeaderChange} label="HEADER" tone="bg-pink-500/5 text-pink-400" icon={Braces} error={headerError} />
        <JsonEditor text={payloadText} onChange={onPayloadChange} label="PAYLOAD" tone="bg-fuchsia-500/5 text-fuchsia-400" icon={FileJson} error={payloadError} />
      </div>
      {timestamps.length > 0 && (
        <div className="grid gap-2 border-t border-slate-800 bg-slate-950/50 p-3 sm:grid-cols-2">
          {timestamps.map(([field, value]) => <DateDisplay key={field} fieldName={field} timestamp={value} />)}
        </div>
      )}
    </section>
  );
};

export default DecodedPanel;
