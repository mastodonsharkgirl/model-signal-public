import type { Board, Model } from '../lib/schema';
import { count, date, displayName, score, tasks } from '../lib/presentation';
import { releaseLabel } from '../lib/workbench';
import { ModelLogo, providerName } from './ModelLogo';
import type {OpenWeightModel} from '../lib/library';
import {WeightSource} from './WeightSource';

export function ModelDetails({model,board,selected,full,onToggle,weights=[]}: {model:Model;board:Board;selected:boolean;full:boolean;onToggle():void;weights?:OpenWeightModel[]}) {
  return <div className="model-details">
    <div className="detail-identity"><ModelLogo model={model}/><div><h3>{displayName(model.name)}</h3><p>{providerName(model.organization)} · {tasks[board.id]??board.title}</p></div></div>
    <dl>{[['Release date',releaseLabel(model)],['Fixture rank','#'+model.sourceRank],[board.metricLabel,score(model.score)],['Score range',score(model.lower)+'–'+score(model.upper)],['Example count',count(model.count)+' '+model.countLabel],['Example availability',model.license??'Not supplied'],['Fixture date',date(board.publishedAt)],['Exact model ID',model.name],['Benchmark',board.config+' / '+board.category]].map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
    <WeightSource model={model} weights={weights}/>
    <details className="exact-values"><summary>Exact fixture values</summary><p>{board.metricLabel}: <code>{String(model.score)}</code></p><p>Lower bound: <code>{String(model.lower)}</code></p><p>Upper bound: <code>{String(model.upper)}</code></p></details>
    <p className="muted">All values are invented. The displayed ranges show how the comparison handles overlapping intervals.</p>
    <div className="detail-actions"><button className="primary-button" disabled={!selected&&full} onClick={onToggle}>{selected?'Remove from comparison':full?'Comparison full (3/3)':'Add to comparison'}</button><span>Source: bundled synthetic fixture</span></div>
  </div>;
}
