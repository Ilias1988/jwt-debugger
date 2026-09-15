import { useState } from 'react';
import { Check, ClipboardPaste, Copy, Trash2 } from 'lucide-react';
import { getTokenParts } from '../../utils/jwtUtils';

const EncodedPanel = ({ token, onChange, parseError, isDirty }) => {
  const [copied, setCopied] = useState(false);
  const [clipboardError, setClipboardError] = useState('');
  const parts = getTokenParts(token);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(token);
      setCopied(true);
      setClipboardError('');
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setClipboardError('Clipboard access was blocked by the browser');
    }
  };

  const handlePaste = async () => {
    try {
      onChange(await navigator.clipboard.readText());
      setClipboardError('');
    } catch {
      setClipboardError('Clipboard access was blocked by the browser');
    }
  };

  return (
    <section className="panel flex h-full flex-col" aria-labelledby="encoded-title">
      <div className="panel-heading">
        <div>
          <div className="flex items-center gap-2">
            <h2 id="encoded-title" className="text-sm font-semibold text-white">Encoded token</h2>
            {isDirty && <span className="status-chip border-amber-500/30 bg-amber-500/10 text-amber-300">Draft changed</span>}
          </div>
          <p className="mt-1 text-xs text-slate-500">Paste a compact JWT or an Authorization: Bearer value</p>
        </div>
        <div className="flex gap-1">
          <button type="button" onClick={handlePaste} className="icon-button" aria-label="Paste token" title="Paste token">
            <ClipboardPaste className="h-4 w-4" />
          </button>
          <button type="button" onClick={handleCopy} disabled={!token} className="icon-button" aria-label="Copy token" title="Copy token">
            {copied ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
          </button>
          <button type="button" onClick={() => onChange('')} disabled={!token} className="icon-button hover:text-red-300" aria-label="Clear token" title="Clear token">
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      <textarea
        value={token}
        onChange={(event) => onChange(event.target.value)}
        placeholder="eyJhbGciOi..."
        className="min-h-[250px] flex-1 resize-none bg-slate-950/40 p-5 font-mono text-sm leading-7 text-slate-200 outline-none focus:ring-2 focus:ring-inset focus:ring-pink-500/40"
        spellCheck="false"
        aria-invalid={Boolean(parseError)}
      />

      <div className="border-t border-slate-800 bg-slate-950/40 px-4 py-3">
        <div className="mb-2 flex flex-wrap gap-4 text-xs">
          <span className="text-pink-400">Header · {parts.header.length}</span>
          <span className="text-fuchsia-400">Payload · {parts.payload.length}</span>
          <span className="text-cyan-300">Signature · {parts.signature.length}</span>
        </div>
        {(parseError || clipboardError) && <p className="text-xs text-red-300">{parseError || clipboardError}</p>}
        {!parseError && token && <p className="text-xs text-slate-500">Decoded locally. No trust decision has been made yet.</p>}
      </div>
    </section>
  );
};

export default EncodedPanel;
