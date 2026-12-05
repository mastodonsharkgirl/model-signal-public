import type { Model } from './schema';
import { searchable } from './presentation';

/** Keep dense boards usable while preserving publisher ranks across pages. */
export const PAGE_SIZE = 10;
export type AccessFilter='all'|'open'|'proprietary';
export type WorkbenchState = {
  role: string; boardId: string; query: string; page: number; access:AccessFilter;
  previewId: string | null; selected: string[];
};
export const initialWorkbench: WorkbenchState = {
  role:'Beginner', boardId:'text_style_control/overall', query:'', page:0, access:'all', previewId:null, selected:[],
};
type Action =
  | {type:'task';boardId:string} | {type:'role';role:string}
  | {type:'query';query:string} | {type:'page';page:number}
  | {type:'access';access:AccessFilter}
  | {type:'preview';id:string} | {type:'toggle';id:string}
  | {type:'selection';ids:string[]} | {type:'reconcile';ids:string[]} | {type:'clear'};

export function workbenchReducer(state: WorkbenchState, action: Action): WorkbenchState {
  switch(action.type) {
    case 'task': return {...state,boardId:action.boardId,query:'',access:'all',page:0,previewId:null,selected:[]};
    case 'role': return {...state,role:action.role};
    case 'query': return {...state,query:action.query,page:0};
    case 'access': return {...state,access:action.access,page:0};
    case 'page': return {...state,page:Math.max(0,Math.floor(action.page))};
    case 'preview': return {...state,previewId:action.id};
    case 'clear': return {...state,selected:[]};
    case 'selection': return {...state,selected:[...new Set(action.ids)].slice(0,3)};
    case 'toggle': return {...state,selected:state.selected.includes(action.id)
      ? state.selected.filter(id=>id!==action.id)
      : state.selected.length<3 ? [...state.selected,action.id] : state.selected};
    case 'reconcile': return {...state,
      selected:state.selected.filter(id=>action.ids.includes(id)),
      previewId:state.previewId && action.ids.includes(state.previewId) ? state.previewId : null,
    };
  }
}

export function paginationItems(page:number,pages:number):Array<number|string> {
  const last=Math.max(0,pages-1),current=Math.min(last,Math.max(0,page));
  const numbers=[...new Set([0,last,current,...(current===0&&last>0?[1]:current===last&&last>0?[last-1]:[])])].sort((a,b)=>a-b);
  const items:Array<number|string>=[];
  numbers.forEach((value,index)=>{if(index&&value>numbers[index-1]+1)items.push('gap-'+(numbers[index-1]+1));items.push(value);});
  return items;
}

export function pageModels(models: Model[], query: string, page: number, size=PAGE_SIZE) {
  const filtered=models.filter(model=>searchable(model).includes(query.trim().toLowerCase()));
  const pageSize=Math.max(1,Math.floor(size));
  const pages=Math.max(1,Math.ceil(filtered.length/pageSize));
  const current=Math.max(0,Math.min(pages-1,Math.floor(page)||0));
  const offset=current*pageSize;
  return {items:filtered.slice(offset,offset+pageSize),filtered,page:current,pages,total:filtered.length,
    start:filtered.length ? offset+1 : 0,end:Math.min(filtered.length,offset+pageSize)};
}

export type RatingScale = {min:number;max:number};
type IntervalValues = {score:number|null;lower:number|null;upper:number|null};
const finite = (value: unknown): value is number => typeof value==='number' && Number.isFinite(value);
export function boardScale(models: Array<IntervalValues>): RatingScale | null {
  const values=models.flatMap(model=>[model.lower,model.score,model.upper]).filter(finite);
  if (!values.length) return null;
  const min=Math.min(...values),max=Math.max(...values);
  const padding=(max-min)*.08 || Math.max(Math.abs(min)*.02,1);
  return {min:min-padding,max:max+padding};
}
export function intervalGeometry(model: IntervalValues, scale: RatingScale | null) {
  if (!scale || !finite(model.score) || !finite(model.lower) || !finite(model.upper)
    || model.lower>model.score || model.upper<model.score || scale.max<=scale.min) return null;
  const position=(value:number)=>Math.max(0,Math.min(100,(value-scale.min)/(scale.max-scale.min)*100));
  return {left:position(model.lower),width:position(model.upper)-position(model.lower),point:position(model.score)};
}

/** The source contract supplies benchmark dates, not verified model releases. */
export const releaseLabel = (_model: Model) => 'Not verified';
