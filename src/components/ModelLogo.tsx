import { useEffect, useRef, useState } from 'react';
import type { Model } from '../lib/schema';
import { modelMark, providerName } from '../lib/providers';
export { modelMark, providerName } from '../lib/providers';
export function ProviderLogo({organization,id}: {organization:string;id?:string}) {
  const model={organization,id};
  const path=modelMark(model);
  const [failed,setFailed]=useState(false);
  const image=useRef<HTMLImageElement>(null);
  useEffect(()=>{
    // A server-rendered image may fail before React attaches its error listener.
    setFailed(Boolean(image.current?.complete && image.current.naturalWidth===0));
  },[path]);
  return <span className="model-logo" data-provider={organization} aria-hidden="true">{path && !failed
    ? <img ref={image} src={path} width="28" height="28" alt="" onError={()=>setFailed(true)} />
    : <span className="logo-fallback">{providerName(model.organization).slice(0,2)}</span>}</span>;
}
export function ModelLogo({model}: {model: Model}) { return <ProviderLogo organization={model.organization} id={model.id}/>; }
