export function ComparisonHero({modelCount,taskCount}: {modelCount:number;taskCount:number}) {
  return <section className="comparison-hero" aria-labelledby="hero-title">
    <div className="hero-content"><p className="eyebrow">Synthetic workspace</p>
      <h1 id="hero-title">Compare models by task.</h1>
      <p className="hero-description">Choose a task and inspect fictional scores and ranges.</p>
      <dl className="hero-stats"><div><dt>Models for this task</dt><dd>{modelCount}</dd></div><div><dt>Tasks</dt><dd>{taskCount}</dd></div></dl>
    </div>
    <div className="hero-comparison-lines" aria-hidden="true"><span/><span/><span/></div>
  </section>;
}
