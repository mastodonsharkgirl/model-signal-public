import { ArrowUpRight } from 'lucide-react';
import { ThemeToggle } from './ThemeToggle';
import { appUrl } from '../lib/app-url';
export type InfoPanel = 'guide' | 'methodology' | 'about' | null;

export function AppHeader({active,onNavigate,onInfo,ready}: {
  active:'models'|'tasks';onNavigate(value:'models'|'tasks'):void;onInfo(value:InfoPanel):void;ready:boolean;
}) {
  return <header className="site-header">
    <a className="wordmark" href={appUrl('')} aria-label="Model Signal home">
      <svg className="brand-signal" viewBox="0 0 40 40" aria-hidden="true">
        <path className="signal-fold-base" d="M3 32V8l17 13L37 8v24H27V25l-7 6-7-6v7z"/>
        <path className="signal-fold-top" d="m3 8 17 13L37 8 20 3z"/>
        <path className="signal-fold-side" d="m20 21 17-13v11L20 31z"/>
      </svg>
      <span className="wordmark-text">model<span>signal</span></span>
    </a>
    <nav className="main-nav" aria-label="Main navigation">
      <a href="#rankings" onClick={()=>onNavigate('models')} aria-current={active==='models'?'location':undefined}>Models</a>
      <a href="#work" onClick={()=>onNavigate('tasks')} aria-current={active==='tasks'?'location':undefined}>Tasks</a>
      <button onClick={()=>onInfo('methodology')} disabled={!ready}>Methodology</button>
      <button onClick={()=>onInfo('about')} disabled={!ready}>About</button>
    </nav>
    <div className="header-actions"><button className="help-link" onClick={()=>onInfo('guide')} disabled={!ready}>How it works <ArrowUpRight size={15} aria-hidden="true" /></button><ThemeToggle /></div>
  </header>;
}
