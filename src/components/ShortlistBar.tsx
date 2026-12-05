import { X, ArrowRight } from 'lucide-react';
import type { Model } from '../lib/schema';
import { displayName } from '../lib/presentation';
export function ShortlistBar({models,onRemove,onClear,onCompare}: {models:Model[];onRemove(id:string):void;onClear():void;onCompare():void}) {
  if (!models.length) return null;
  return <aside className="shortlist-bar" aria-label="Selected models">
    <div className="shortlist-summary"><span className="selection-count" aria-hidden="true">{models.length}</span><div><strong>{models.length} {models.length===1?'model':'models'} selected</strong><div className="shortlist-models">{models.map(model=><span className="shortlist-chip" key={model.id}><span>{displayName(model.name)}</span><button aria-label={'Remove '+displayName(model.name)} onClick={()=>onRemove(model.id)}><X size={13} aria-hidden="true" /></button></span>)}</div></div></div>
    <div className="shortlist-actions"><button className="compare-link" disabled={models.length<2} onClick={onCompare}>{models.length<2?'Select one more':'Compare selected'}<ArrowRight size={15} aria-hidden="true" /></button><button onClick={onClear}>Clear</button></div>
    {models.length===3 && <span className="selection-limit">You can compare up to 3. Remove one to pick another.</span>}
  </aside>;
}
