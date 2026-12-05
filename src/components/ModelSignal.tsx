import { useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { BookOpen, ChevronRight, Search, X } from 'lucide-react';
import { type ModelLibrary as Library } from '../lib/library';
import type { Model, Snapshot } from '../lib/schema';
import { date, roles, tasks } from '../lib/presentation';
import { boardScale, initialWorkbench, pageModels, workbenchReducer } from '../lib/workbench';
import {weightEvidence} from '../lib/weight-evidence';
import { AppHeader, type InfoPanel } from './AppHeader';
import { ComparisonHero } from './ComparisonHero';
import { WorkSelector } from './WorkSelector';
import { ModelRankingsTable, ResultsPagination } from './ModelRankingsTable';
import { ModelPreview } from './ModelPreview';
import { ModelDetails } from './ModelDetails';
import { ShortlistBar } from './ShortlistBar';
import { CompareDialog } from './CompareDialog';
import { Modal } from './Modal';
import { InformationDialog } from './InformationDialog';
import { ModelLibrary } from './ModelLibrary';

export default function ModelSignal({initialSnapshot,initialLibrary}: {initialSnapshot: Snapshot;initialLibrary:Library}) {
  const [snapshot] = useState(initialSnapshot);
  const [library] = useState(initialLibrary);
  const [state,dispatch] = useReducer(workbenchReducer,initialWorkbench);
  const [ready,setReady] = useState(false);
  const [activeNav,setActiveNav] = useState<'models'|'tasks'>('tasks');
  const [info,setInfo] = useState<InfoPanel>(null);
  const [compareOpen,setCompareOpen] = useState(false);
  const [detailId,setDetailId] = useState<string|null>(null);
  const connection = 'saved' as const;
  const [message,setMessage] = useState('');
  const heading = useRef<HTMLHeadingElement>(null);
  const board = snapshot.boards.find(item=>item.id===state.boardId) ?? snapshot.boards[0];
  const accessibleModels=useMemo(()=>state.access==='all'?board.models:board.models.filter(model=>weightEvidence(model,library.models).kind===state.access),[board.models,library.models,state.access]);
  const results = useMemo(()=>pageModels(accessibleModels,state.query,state.page),[accessibleModels,state.query,state.page]);
  const scale = useMemo(()=>boardScale(board.models),[board.models]);
  const preview = board.models.find(model=>model.id===state.previewId) ?? results.items[0] ?? board.models[0] ?? null;
  const detail = board.models.find(model=>model.id===detailId);
  const selectedModels = state.selected.map(id=>board.models.find(model=>model.id===id)).filter((model):model is Model=>Boolean(model));
  const taskName = tasks[board.id] ?? board.title;
  // Keep every saved row readable in the server render when JavaScript is unavailable.
  const rows = ready ? results.items : results.filtered;

  // This public candidate is deliberately network-free. Its dataset is a bundled,
  // labelled synthetic snapshot; no browser request can fetch, collect, or write data.
  useEffect(()=>{setReady(true);},[]);
  useEffect(()=>{
    const ids=board.models.map(model=>model.id);
    dispatch({type:'reconcile',ids});
    if (detailId && !ids.includes(detailId)) setDetailId(null);
  },[board,detailId]);

  function chooseTask(id:string) {
    if (id===board.id) return;
    dispatch({type:'task',boardId:id}); setDetailId(null); setCompareOpen(false);
    setMessage((tasks[id]??'Task')+' selected. Start a new comparison for this task.');
  }
  function chooseRole(value:string) {
    dispatch({type:'role',role:value});
    if (value!=='all' && roles[value] && !roles[value].includes(board.id)) chooseTask(roles[value][0]);
  }
  function toggle(id:string) {
    if (!state.selected.includes(id) && state.selected.length===3) return;
    dispatch({type:'toggle',id});
    setMessage(state.selected.includes(id)?'Removed from comparison.':'Added to comparison. Choose up to three models.');
  }
  function removeSelection(id?:string) {
    dispatch(id?{type:'selection',ids:state.selected.filter(item=>item!==id)}:{type:'clear'});
    setMessage(id?'Model removed from comparison.':'Comparison cleared.');
    requestAnimationFrame(()=>heading.current?.focus({preventScroll:true}));
  }
  function showPreview(id:string,openOnSmallScreen:boolean) {
    dispatch({type:'preview',id});
    if (openOnSmallScreen && window.matchMedia('(max-width:1199px)').matches) setDetailId(id);
  }
  function changePage(page:number) {
    dispatch({type:'page',page}); setMessage('Page '+(page+1)+' of '+results.pages+'. Selected models retained.');
    requestAnimationFrame(()=>heading.current?.focus({preventScroll:true}));
  }

  return <div className="app-shell">
    <a className="skip-link" href="#rankings-heading">Skip to rankings</a>
    <AppHeader active={activeNav} onNavigate={setActiveNav} onInfo={setInfo} ready={ready}/>
    <ComparisonHero modelCount={board.models.length} taskCount={snapshot.boards.length}/>
    <main className="workspace">
      <WorkSelector role={state.role} boardId={board.id} boards={snapshot.boards} onRole={chooseRole} onTask={chooseTask} ready={ready}/>
      <div className="search-panel"><label htmlFor="model-search">Search models<span className="search-label-detail"> and providers</span></label><div className="search-box"><input id="model-search" type="search" placeholder="Name, ID, or provider" value={state.query} disabled={!ready} onChange={event=>dispatch({type:'query',query:event.target.value})}/>{state.query?<button className="icon-button" onClick={()=>dispatch({type:'query',query:''})} aria-label="Clear search"><X size={17} aria-hidden="true"/></button>:<Search size={18} aria-hidden="true"/>}</div><p aria-live="polite">{results.total} of {board.models.length} synthetic models</p></div>
      <section id="rankings" className="results-panel" aria-labelledby="rankings-heading">
        <header className="results-heading"><h2 id="rankings-heading" tabIndex={-1} ref={heading}>{taskName}</h2>
          <p>{board.metricLabel}<span aria-hidden="true"> · </span>{board.models.length} synthetic models<span aria-hidden="true"> · </span>Snapshot <time dateTime={board.publishedAt}>{date(board.publishedAt)}</time></p>
        </header>
        <div className="results-utilities"><button className="reading-guide" onClick={()=>setInfo('guide')} disabled={!ready}><BookOpen size={19} aria-hidden="true"/>Reading guide<ChevronRight size={16} aria-hidden="true"/></button>
          <details className="connection" data-state={connection}><summary><span className="connection-dot" aria-hidden="true"/>Synthetic demo snapshot</summary><div className="source-popover"><p>This standalone candidate uses invented demo rows only. It makes no browser requests and does not collect, publish, or write data.</p><p>Last bundled: <time dateTime={snapshot.checkedAt}>{date(snapshot.checkedAt)} · {new Intl.DateTimeFormat('en-GB',{hour:'2-digit',minute:'2-digit',timeZone:'UTC'}).format(new Date(snapshot.checkedAt))} UTC</time>.</p></div></details>
        </div>
        <div className="model-access" role="group" aria-label="Model access">
          {(['all','open','proprietary'] as const).map(access=><button key={access} aria-pressed={state.access===access} disabled={!ready} onClick={()=>{dispatch({type:'access',access});setMessage('Model filter changed. Selected models retained.');}}>{access==='all'?'All models':access==='open'?'Open weights':'Proprietary'}</button>)}
          <p>Keep your shortlist as you filter. The demo does not assert weight availability.</p>
        </div>
        <ShortlistBar models={selectedModels} onRemove={removeSelection} onClear={()=>removeSelection()} onCompare={()=>setCompareOpen(true)}/>
        <div className="table-context"><span>Open a model for details.</span><div className="chart-legend" aria-hidden="true"><span><i className="legend-line"/>Score range</span><span><i className="legend-dot"/>{board.metricLabel}</span></div></div>
        <div className="ranking-table-wrap"><ModelRankingsTable board={board} models={rows} scale={scale} previewId={preview?.id??null} selected={state.selected} onPreview={showPreview} onToggle={toggle} ready={ready} weights={library.models}/>
          {results.total===0&&<div className="empty"><p>{state.query?'No models match “'+state.query+'”.':'No examples match this filter on this task.'}</p><button onClick={()=>{dispatch({type:'query',query:''});dispatch({type:'access',access:'all'});}}>Reset filters</button></div>}
          {ready?<ResultsPagination page={results.page} pages={results.pages} start={results.start} end={results.end} total={results.total} onPage={changePage}/>:<p className="static-result-count">Showing all {results.total} saved models</p>}
        </div>
      </section>
      <ModelPreview model={preview} board={board} onDetails={()=>preview&&setDetailId(preview.id)} ready={ready} weights={library.models}/>
    </main>
    <ModelLibrary snapshot={snapshot} library={library}/>
    <div className="supporting-content">
      <details><summary>Data &amp; boundaries</summary><p>This candidate is a UI and interaction demonstration. Every displayed model, score, interval, count, licence label, and date is synthetic. It is not a benchmark, model recommendation, source archive, or live leaderboard.</p><p>Benchmark-shaped fields remain only to exercise the comparison interface and its validation contract. Fixture revision: <code>{snapshot.datasetRevision}</code>.</p></details>
      <details><summary>Research &amp; releases <span className="muted">not included</span></summary><p>This public candidate ships no research feed, collection workflow, or automatic refresh.</p></details>
    </div>
    <footer className="site-footer"><span>Model Signal</span><span>Synthetic snapshot · local-only demo</span></footer>
    <div role="status" aria-live="polite" className="sr-only">{message}</div>
    <Modal open={Boolean(detail)} title="Model details" id="details-title" onClose={()=>setDetailId(null)}>{detail&&<ModelDetails model={detail} board={board} selected={state.selected.includes(detail.id)} full={state.selected.length===3} onToggle={()=>toggle(detail.id)} weights={library.models}/>}</Modal>
    <CompareDialog open={compareOpen} board={board} ids={state.selected} onChange={ids=>dispatch({type:'selection',ids:ids.filter(id=>board.models.some(model=>model.id===id))})} onClose={()=>setCompareOpen(false)} weights={library.models}/>
    <InformationDialog panel={info} onClose={()=>setInfo(null)}/>
    <noscript><p className="no-js">You can read the saved results here. Turn on JavaScript to change tasks, search, or compare models.</p></noscript>
  </div>;
}
