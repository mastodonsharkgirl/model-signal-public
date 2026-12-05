import { ArrowUpRight } from 'lucide-react';
import type { Board, Model } from '../lib/schema';
import { count, displayName, score } from '../lib/presentation';
import { releaseLabel } from '../lib/workbench';
import { ModelLogo, providerName } from './ModelLogo';
import type {OpenWeightModel} from '../lib/library';
import {WeightSource} from './WeightSource';
export function ModelPreview({model,board,onDetails,ready,weights=[]}: {model:Model|null;board:Board;onDetails():void;ready:boolean;weights?:OpenWeightModel[]}) {
  return <aside className="model-preview" aria-label="Selected model preview">
    <h2 className="section-label">Model preview</h2>
    {model ? <><div className="preview-identity" key={model.id}><ModelLogo model={model}/><div><h3>{displayName(model.name)}</h3><p>{providerName(model.organization)}</p></div></div>
      <dl className="preview-facts">
        <div><dt>Release date</dt><dd>{releaseLabel(model)}</dd></div>
        <div><dt>Rank</dt><dd>#{model.sourceRank}</dd></div>
        <div><dt>{board.metricLabel}</dt><dd>{Number.isFinite(model.score)?score(model.score):'Not available'}</dd></div>
        <div><dt>Score range</dt><dd>{Number.isFinite(model.lower)&&Number.isFinite(model.upper)?`${score(model.lower)}–${score(model.upper)}`:'Not available'}</dd></div>
        <div><dt>{model.countLabel.charAt(0).toUpperCase()+model.countLabel.slice(1)}</dt><dd>{Number.isFinite(model.count)?count(model.count):'Not available'}</dd></div>
        <div><dt>Example availability</dt><dd>{model.license??'Not supplied'}</dd></div>
      </dl><WeightSource model={model} weights={weights} compact/><button className="primary-button preview-cta" onClick={onDetails} disabled={!ready}>View model details <ArrowUpRight size={16} aria-hidden="true"/></button></>
      : <p className="muted preview-empty">Select a model for details.</p>}
  </aside>;
}
