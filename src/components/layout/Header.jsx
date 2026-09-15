import { BriefcaseBusiness, Code2, GitFork, Globe2, RotateCcw, ShieldCheck } from 'lucide-react';
import TemplateSelector from '../features/TemplateSelector';

const Header = ({ onApplyTemplate, onReset }) => (
  <header className="relative z-50 border-b border-slate-800 bg-slate-950/95 px-3 py-4 backdrop-blur sm:px-5">
    <div className="mx-auto flex max-w-[1500px] flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-3">
        <div className="grid h-11 w-11 place-items-center rounded-xl border border-cyan-400/20 bg-cyan-400/10 shadow-[0_0_35px_rgba(34,211,238,0.08)]">
          <ShieldCheck className="h-6 w-6 text-cyan-300" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <p className="text-lg font-bold tracking-tight text-white sm:text-xl">JWT Workbench</p>
            <span className="status-chip border-cyan-500/20 bg-cyan-500/5 text-cyan-300">v2.1</span>
          </div>
          <p className="text-xs text-slate-500">Decode · encode · verify · analyze</p>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <div className="mr-1 hidden items-center gap-2 text-xs text-emerald-400 lg:flex"><span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />100% client-side</div>
        <TemplateSelector onSelect={onApplyTemplate} />
        <button type="button" onClick={onReset} className="button-secondary" title="Reset sample"><RotateCcw className="h-4 w-4" />Reset</button>
        <a href="https://ilias1988.me/" target="_blank" rel="noopener noreferrer me" className="icon-button" aria-label="Ilias Georgopoulos personal website" title="Personal website"><Globe2 className="h-4 w-4" /></a>
        <a href="https://github.com/Ilias1988" target="_blank" rel="noopener noreferrer me" className="icon-button" aria-label="Ilias1988 on GitHub" title="GitHub profile"><GitFork className="h-4 w-4" /></a>
        <a href="https://www.linkedin.com/in/ilias-georgopoulos-b491a3371/" target="_blank" rel="noopener noreferrer me" className="icon-button" aria-label="Ilias Georgopoulos on LinkedIn" title="LinkedIn profile"><BriefcaseBusiness className="h-4 w-4" /></a>
        <a href="https://x.com/EliotGeo" target="_blank" rel="noopener noreferrer me" className="icon-button text-sm font-black" aria-label="EliotGeo on X" title="X profile">X</a>
        <a href="https://github.com/Ilias1988/jwt-debugger" target="_blank" rel="noreferrer" className="icon-button" aria-label="Project repository" title="Project repository"><Code2 className="h-4 w-4" /></a>
      </div>
    </div>
  </header>
);

export default Header;
