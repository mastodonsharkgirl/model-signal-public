import { useState,useEffect,useRef,useMemo } from 'react';
import { ArrowDown,ArrowUp,Minus,Pin,Plus,X } from 'lucide-react';
import type { Board } from '../lib/schema';
import { date,displayName,tasks } from '../lib/presentation';
import { boardScale } from '../lib/workbench';
import { comparisonRows,comparisonSelection,comparisonSignal,deltaText } from '../lib/comparison';
import { ModelLogo,providerName } from './ModelLogo';
import { RatingInterval } from './ModelRankingsTable';
import { Modal } from './Modal';
import type {OpenWeightModel} from '../lib/library';
import {weightEvidence} from '../lib/weight-evidence';
import {WeightSource} from './WeightSource';

export function CompareDialog({open,board,ids,onChange,onClose,weights=[]}: {
  open:boolean;board:Board;ids:string[];onChange(ids:string[]):void;onClose():void;weights?:OpenWeightModel[];
}) {
  const [differences,setDifferences]=useState(false);
  const [referenceId,setReferenceId]=useState<string|null>(null);
  const [partnerId,setPartnerId]=useState<string|null>(null);
  const heading=useRef<HTMLParagraphElement>(null);
  const {models,reference,partner}=comparisonSelection(board.models,ids,referenceId,partnerId);
  const scale=useMemo(()=>boardScale(board.models),[board.models]);
  const rows=comparisonRows(board.metricLabel).filter(row=>!differences||new Set(models.map(row.key)).size>1);
  useEffect(()=>{if(!open){setDifferences(false);setReferenceId(null);setPartnerId(null);}},[open]);
  useEffect(()=>{if(models.length<2)setDifferences(false);},[models.length]);
  const hidden=(id:string)=>models.length===3&&id!==reference?.id&&id!==partner?.id;
  const remove=(id:string)=>{
    onChange(ids.filter(item=>item!==id));
    requestAnimationFrame(()=>heading.current?.focus({preventScroll:true}));
  };
  const replace=(id:string,next:string)=>{
    const slot=ids.indexOf(id)+1;
    if(reference?.id===id)setReferenceId(next);
    if(partner?.id===id)setPartnerId(next);
    onChange(ids.map(item=>item===id?next:item));
    requestAnimationFrame(()=>{
      const control=heading.current?.closest('dialog')?.querySelector<HTMLSelectElement>('select[data-model-slot="'+slot+'"]');
      if(control&&control.getClientRects().length)control.focus({preventScroll:true});
      else heading.current?.focus({preventScroll:true});
    });
  };
  const rangeLabels={reference:'Reference range',above:'Above reference range',below:'Below reference range',overlap:'Ranges overlap',unknown:'Range not available'};
  return <Modal open={open} title="Compare models" id="compare-title" onClose={onClose} wide>
    <div className="compare-intro">
      <p ref={heading} tabIndex={-1}>{tasks[board.id]??board.title}<span> · Fixture date {date(board.publishedAt)}</span></p>
      <p className="muted">Choose a reference model. Overlapping ranges may be too close to separate.</p>
    </div>
    <div className="compare-toolbar">
      <label className="compare-reference compare-field"><span>Reference model</span><select aria-label="Reference model" value={reference?.id??''} disabled={models.length===0} onChange={event=>setReferenceId(event.target.value)}>{models.length?models.map(model=><option key={model.id} value={model.id}>{displayName(model.name)}</option>):<option value="">Choose a model</option>}</select></label>
      {models.length<3&&<label className="add-model compare-field"><span><Plus size={12} aria-hidden="true"/>Add model</span><select aria-label="Add model" value="" onChange={event=>event.target.value&&onChange([...ids,event.target.value])}><option value="">Add a model</option>{board.models.filter(model=>!ids.includes(model.id)).map(model=><option key={model.id} value={model.id}>{displayName(model.name)}</option>)}</select></label>}
      {models.length===3&&<label className="mobile-pair compare-field"><span>Compare with</span><select aria-label="Second model to show" value={partner?.id??''} onChange={event=>setPartnerId(event.target.value)}>{models.filter(model=>model.id!==reference?.id).map(model=><option value={model.id} key={model.id}>{displayName(model.name)}</option>)}</select></label>}
      <label className="checkbox-label"><input type="checkbox" checked={differences} disabled={models.length<2} onChange={event=>setDifferences(event.target.checked)}/>Differences only</label>
    </div>
    {models.length>1&&<div className="comparison-key" aria-label="Score color key"><span className="key-higher"><ArrowUp size={13} aria-hidden="true"/>Higher score</span><span className="key-lower"><ArrowDown size={13} aria-hidden="true"/>Lower score</span><span><Pin size={13} aria-hidden="true"/>Compared with {displayName(reference!.name)}</span></div>}
    {models.length&&reference?<div className="matrix-scroll" role="region" aria-label="Model comparison table" tabIndex={0}>
      <table className="comparison-table">
        <caption className="sr-only">{tasks[board.id]??board.title}: model comparison against {displayName(reference.name)}</caption>
        <thead><tr><th scope="col" className="attribute-column">At a glance</th>{models.map(model=><th scope="col" key={model.id} className={(hidden(model.id)?'mobile-hidden ':'')+(model.id===reference.id?'reference-column':'')}>
          <div className="compare-model-heading"><ModelLogo model={model}/><button className="icon-button remove-model" aria-label={'Remove '+displayName(model.name)} onClick={()=>remove(model.id)}><X size={17} aria-hidden="true"/></button></div>
          <div className="comparison-identity"><span className="compare-model-name">{displayName(model.name)}</span><span className="compare-provider">{providerName(model.organization)}</span><span className={'weight-badge weight-'+weightEvidence(model,weights).kind}>{weightEvidence(model,weights).label}</span>{model.id!==model.name&&<span className="publisher-row">Publisher row #{model.sourceRank}</span>}</div>
          <span className={'reference-label'+(model.id===reference.id?' is-reference':'')} aria-hidden={model.id!==reference.id}>{model.id===reference.id&&<><Pin size={12} aria-hidden="true"/>Reference</>}</span>
          <label className="replace-model"><span className="sr-only">Change model</span><select data-model-slot={ids.indexOf(model.id)+1} aria-label={'Change model '+(ids.indexOf(model.id)+1)} value="" onChange={event=>event.target.value&&replace(model.id,event.target.value)}><option value="">Change</option>{board.models.filter(item=>item.id===model.id||!ids.includes(item.id)).map(item=><option value={item.id} key={item.id}>{displayName(item.name)}</option>)}</select></label>
        </th>)}</tr></thead>
        <tbody>{rows.map(row=><tr key={row.id} className={'comparison-row comparison-'+row.kind}><th scope="row">{row.label}</th>{models.map(model=>{
          const signal=comparisonSignal(model,reference);
          return <td key={model.id} className={(hidden(model.id)?'mobile-hidden ':'')+(row.kind==='rating'?'score-cell tone-'+signal.tone:'')}>
            {row.kind==='rating'?<div className="comparison-score" key={reference.id+model.id}>
              <strong>{row.value(model)}</strong><span className={'score-delta tone-'+signal.tone}>{signal.tone==='reference'?<Pin size={12} aria-hidden="true"/>:signal.tone==='higher'?<ArrowUp size={12} aria-hidden="true"/>:signal.tone==='lower'?<ArrowDown size={12} aria-hidden="true"/>:<Minus size={12} aria-hidden="true"/>}{signal.tone==='reference'?'Reference score':deltaText(signal.delta)}</span>
            </div>:row.kind==='range'?<div className="comparison-range"><span>{row.value(model)}</span><RatingInterval model={model} scale={scale}/><span className={'range-relation relation-'+signal.range}>{rangeLabels[signal.range]}</span></div>:row.value(model)}
          </td>;
        })}</tr>)}</tbody>
      </table>
      {rows.length===0&&<p className="empty">The available fields are the same.</p>}
    </div>:<div className="empty"><h3>Your comparison is empty</h3><p>Add a model above to get started.</p></div>}
    <details className="comparison-source"><summary>Source details</summary>
      <p>Values are bundled in the synthetic fixture. No external benchmark produced these scores.</p><p>Fixture board: <code>{board.config} / {board.category}</code></p>
      <div className="exact-values">{models.map(model=><div className="source-model" key={model.id}><strong>{displayName(model.name)}</strong><p>Model ID: <code>{model.name}</code> · fixture row #{model.sourceRank}</p><p>Example score: <code>{String(model.score)}</code> · range <code>{String(model.lower)}–{String(model.upper)}</code></p><p>Example availability: {model.license??'Not supplied'}</p><WeightSource model={model} weights={weights}/></div>)}</div>
      <p className="muted">Colors compare scores with the reference model. These scores, ranges and counts are fictional. This dataset doesn't include price, speed or product access.</p>
    </details>
    <p className="sr-only" role="status" aria-live="polite">{models.length?'Comparing '+models.map(model=>displayName(model.name)).join(', ')+'. Reference: '+displayName(reference!.name)+'.':'No models in this comparison.'}</p>
  </Modal>;
}
