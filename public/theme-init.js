/* Runs before paint. Only an explicit light/dark choice is persisted. */
(() => {
  const key = 'model-signal:theme:v1';
  const media = window.matchMedia('(prefers-color-scheme: dark)');
  let choice = null;
  try {
    const stored = JSON.parse(localStorage.getItem(key) || 'null');
    if (stored?.version === 1 && (stored.tone === 'light' || stored.tone === 'dark')) choice = stored.tone;
    if (!choice) {
      const old = JSON.parse(localStorage.getItem('model-signal:appearance:v1') || 'null');
      if ((old?.version === 1 || old?.version === 2) && (old.tone === 'light' || old.tone === 'dark')) {
        choice = old.tone;
        localStorage.setItem(key, JSON.stringify({ version: 1, tone: choice }));
      }
    }
  } catch { /* Browser storage is optional. */ }
  const apply = () => {
    document.documentElement.dataset.tone = choice || (media.matches ? 'dark' : 'light');
    window.dispatchEvent(new Event('model-signal-theme'));
  };
  window.modelSignalTheme = {
    set(tone) {
      if (tone !== 'light' && tone !== 'dark') return;
      choice = tone;
      apply();
      try { localStorage.setItem(key, JSON.stringify({ version: 1, tone })); } catch { /* Keep the in-memory choice. */ }
    }
  };
  media.addEventListener('change', apply);
  apply();
})();
