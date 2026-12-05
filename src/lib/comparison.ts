import type { Model } from './schema';
import { count,score } from './presentation';
import { releaseLabel } from './workbench';

export type ComparisonTone='reference'|'higher'|'lower'|'same'|'unknown';
export type RangeRelation='reference'|'above'|'below'|'overlap'|'unknown';
const finite=(value:number)=>Number.isFinite(value);
const validRange=(model:Model)=>[model.lower,model.score,model.upper].every(finite)&&model.lower<=model.score&&model.score<=model.upper;

/** Colors describe source values relative to one model, not an overall winner. */
export function comparisonSignal(model:Model,reference:Model) {
  if(model.id===reference.id) return {tone:'reference' as ComparisonTone,delta:0,range:'reference' as RangeRelation};
  const delta=finite(model.score)&&finite(reference.score)?model.score-reference.score:null;
  const tone:ComparisonTone=delta===null?'unknown':delta>0?'higher':delta<0?'lower':'same';
  const range:RangeRelation=!validRange(model)||!validRange(reference)?'unknown':model.lower>reference.upper?'above':model.upper<reference.lower?'below':'overlap';
  return {tone,delta,range};
}
export function deltaText(delta:number|null) {
  if(delta===null||!finite(delta)) return 'Not available';
  if(delta===0) return 'Same score';
  const magnitude=Math.abs(delta),text=magnitude<.001?'<0.001':score(magnitude);
  return text+(delta>0?' higher':' lower');
}
export function comparisonSelection(available:Model[],ids:string[],referenceId:string|null,partnerId:string|null) {
  const selected=[...new Set(ids)].slice(0,3).map(id=>available.find(model=>model.id===id)).filter((model):model is Model=>Boolean(model));
  const reference=selected.find(model=>model.id===referenceId)??selected[0]??null;
  const others=selected.filter(model=>model.id!==reference?.id);
  const partner=others.find(model=>model.id===partnerId)??others[0]??null;
  return {reference,partner,models:reference?[reference,...others]:[]};
}
export type ComparisonRow={id:string;label:string;kind:'rating'|'range'|'text';value(model:Model):string;key(model:Model):string|number};
export function comparisonRows(metricLabel:string):ComparisonRow[] {
  return [
    {id:'rating',label:metricLabel,kind:'rating',value:model=>finite(model.score)?score(model.score):'Not available',key:model=>model.score},
    {id:'range',label:'Score range',kind:'range',value:model=>validRange(model)?score(model.lower)+'–'+score(model.upper):'Not available',key:model=>model.lower+'/'+model.upper},
    {id:'rank',label:'Fixture rank',kind:'text',value:model=>'#'+model.sourceRank,key:model=>model.sourceRank},
    {id:'evidence',label:'Example count',kind:'text',value:model=>finite(model.count)?count(model.count)+' '+model.countLabel:'Not available',key:model=>model.count+'/'+model.countLabel},
    {id:'licence',label:'Example availability',kind:'text',value:model=>model.license??'Not supplied',key:model=>model.license??''},
    {id:'release',label:'Release date',kind:'text',value:releaseLabel,key:releaseLabel},
  ];
}
