import { Check, ChevronLeft, ChevronRight } from 'lucide-react';
import type { Board, Model } from '../lib/schema';
import { displayName, score, tasks } from '../lib/presentation';
import { intervalGeometry, paginationItems, type RatingScale } from '../lib/workbench';
import type {OpenWeightModel} from '../lib/library';
import {weightEvidence} from '../lib/weight-evidence';
import { ModelLogo, providerName } from './ModelLogo';

export function RatingInterval({model,scale}: {model:Model;scale:RatingScale|null}) {
  const geometry=intervalGeometry(model,scale);
  if (!geometry) return <span className="interval-missing">Not available</span>;
  const label=`Rating ${score(model.score)}. Published interval ${score(model.lower)} to ${score(model.upper)}.`;
  return <span className="rating-interval" role="img" aria-label={label} title={label}>
    <span className="interval-line" style={{left:geometry.left+'%',width:geometry.width+'%'}} />
    <span className="interval-dot" style={{left:geometry.point+'%'}} />
  </span>;
}
export function ModelRankingsTable({board,models,scale,previewId,selected,onPreview,onToggle,ready,weights=[]}: {
  board:Board;models:Model[];scale:RatingScale|null;previewId:string|null;selected:string[];
  onPreview(id:string,openOnSmallScreen:boolean):void;onToggle(id:string):void;ready:boolean;weights?:OpenWeightModel[];
}) {
  return <table className="rankings"><caption className="sr-only">{tasks[board.id]??board.title}: published model rankings</caption>
    <thead><tr><th scope="col" className="rank-cell"><abbr title="Published rank">#</abbr></th><th scope="col" className="name-cell">Model</th><th scope="col" className="interval-cell"><span className="interval-axis" aria-hidden="true">{scale && [0,.5,1].map(t=><span key={t}>{score(scale.min+(scale.max-scale.min)*t)}</span>)}</span><span className="sr-only">Published interval</span></th><th scope="col" className="rating-cell">{board.metricLabel}</th><th scope="col" className="compare-cell"><span className="sr-only">Comparison</span></th></tr></thead>
    <tbody>{models.map(model=>{
      const added=selected.includes(model.id), preview=previewId===model.id,evidence=weightEvidence(model,weights);
      return <tr key={model.id} className={'ranking-entry'+(added?' selected':'')+(preview?' previewed':'')}>
        <td className="rank-cell">#{model.sourceRank}</td>
        <td className="name-cell"><button className="model-row" aria-label={'Preview '+displayName(model.name)+(model.id!==model.name?' · publisher row '+model.sourceRank:'')} aria-pressed={preview} onFocus={()=>onPreview(model.id,false)} onClick={()=>onPreview(model.id,true)} disabled={!ready}><ModelLogo model={model}/><span><span className="model-name">{displayName(model.name)}</span><span className="provider-name">{providerName(model.organization)} <span className={'weight-badge weight-'+evidence.kind}>{evidence.label}</span></span>{model.id!==model.name&&<span className="publisher-row">Publisher row #{model.sourceRank}</span>}</span></button></td>
        <td className="interval-cell"><RatingInterval model={model} scale={scale}/></td>
        <td className="rating-cell">{Number.isFinite(model.score)?score(model.score):'Not available'}</td>
        <td className="compare-cell"><button className="row-compare" aria-pressed={added} aria-label={(added?'Remove ':'Compare ')+displayName(model.name)} disabled={!ready||(!added&&selected.length===3)} onClick={()=>onToggle(model.id)}>{added&&<Check size={13} aria-hidden="true"/>}{added?'Added':'Compare'}</button></td>
      </tr>;
    })}</tbody>
  </table>;
}
export function ResultsPagination({page,pages,start,end,total,onPage}: {page:number;pages:number;start:number;end:number;total:number;onPage(page:number):void}) {
  return <div className="results-pagination"><span>Showing {start}–{end} of {total} models</span><nav aria-label="Results pages"><button className="icon-button" disabled={page===0} onClick={()=>onPage(page-1)} aria-label="Previous page"><ChevronLeft size={17} aria-hidden="true"/></button>{paginationItems(page,pages).map(item=>typeof item==='number'?<button key={item} aria-label={'Page '+(item+1)} aria-current={item===page?'page':undefined} onClick={()=>onPage(item)}>{item+1}</button>:<span className="pagination-gap" key={item} aria-hidden="true">…</span>)}<button className="icon-button" disabled={page===pages-1} onClick={()=>onPage(page+1)} aria-label="Next page"><ChevronRight size={17} aria-hidden="true"/></button></nav></div>;
}
