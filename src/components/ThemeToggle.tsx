import { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';
declare global { interface Window { modelSignalTheme?: { set(tone: 'light' | 'dark'): void } } }

export function ThemeToggle() {
  const [tone, setTone] = useState('dark');
  const [ready, setReady] = useState(false);
  useEffect(() => {
    setReady(true);
    const sync = () => setTone(document.documentElement.dataset.tone || 'dark');
    sync();
    window.addEventListener('model-signal-theme', sync);
    return () => window.removeEventListener('model-signal-theme', sync);
  }, []);
  const next = tone === 'dark' ? 'light' : 'dark';
  return <button className="theme-toggle" aria-label={'Use ' + next + ' theme'} disabled={!ready} onClick={() => window.modelSignalTheme?.set(next)}>
    {tone === 'dark' ? <Sun size={18} aria-hidden="true" /> : <Moon size={18} aria-hidden="true" />}
    <span>{next === 'dark' ? 'Dark' : 'Light'}</span>
  </button>;
}
