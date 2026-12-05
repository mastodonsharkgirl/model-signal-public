/* Shared by the local collector, Pages and the generated n8n Code node. */
/* library-contract:start */
function createModelLibraryContract() {
  const ORGANIZATIONS = {
    'zai-org': {provider:'Z.ai',organization:'zai'},
    moonshotai: {provider:'Moonshot AI',organization:'moonshot'},
    Qwen: {provider:'Qwen / Alibaba',organization:'alibaba'},
    XiaomiMiMo: {provider:'Xiaomi MiMo',organization:'xiaomi'},
    mistralai: {provider:'Mistral AI',organization:'mistral'},
    'deepseek-ai': {provider:'DeepSeek',organization:'deepseek'},
    'MiniMaxAI': {provider:'MiniMax',organization:'minimax'},
  };
  const REVIEWED_IDS = ['zai-org/GLM-5.3','zai-org/GLM-5.3-Flash','moonshotai/Kimi-K3','XiaomiMiMo/MiMo-V2.6-Flash-RL','XiaomiMiMo/MiMo-V2.6-Pro-RL','mistralai/Mistral-Small-3.1-24B-Instruct-2503','deepseek-ai/DeepSeek-V3.2','Qwen/Qwen3-32B'];
  const CUSTOM = {'zai-org/GLM-5.3':'GLM-5.3 License','moonshotai/Kimi-K3':'Kimi K3 License'};
  const LICENSES = new Set(['mit','apache-2.0','bsd-2-clause','bsd-3-clause','cc-by-4.0','cc0-1.0']);
  const SOURCES = {
    helm: {id:'helm',name:'HELM Capabilities',publisher:'Stanford CRFM',version:'v1.15.0',publishedAt:'2025-11-24',url:'https://crfm.stanford.edu/helm/capabilities/latest/',artifactUrl:'https://storage.googleapis.com/crfm-helm-public/capabilities/benchmark_output/releases/v1.15.0/groups/core_scenarios.json',license:'Apache-2.0',licenseUrl:'https://github.com/stanford-crfm/helm/blob/main/LICENSE',note:'Published archive; HELM is in maintenance mode. Scores are external aggregates, not runs by Model Signal or Opik.',metrics:[{id:'mean',label:'Mean score',maximum:1},{id:'mmlu',label:'MMLU-Pro',maximum:1},{id:'gpqa',label:'GPQA',maximum:1},{id:'ifeval',label:'IFEval strict accuracy',maximum:1},{id:'wildbench',label:'WildBench',maximum:1},{id:'omnimath',label:'Omni-MATH',maximum:1}]},
    evalplus: {id:'evalplus',name:'EvalPlus',publisher:'EvalPlus',version:'4ebfa0d4b62edb942232c723b9d1641fe1d24780',publishedAt:'2024-12-26',url:'https://evalplus.github.io/leaderboard.html',artifactUrl:'https://raw.githubusercontent.com/evalplus/evalplus.github.io/4ebfa0d4b62edb942232c723b9d1641fe1d24780/results.json',license:'Apache-2.0',licenseUrl:'https://github.com/evalplus/evalplus.github.io/blob/main/LICENSE',note:'Published archive from December 2024. pass@1 scores are external aggregates, not current frontier rankings or runs by Model Signal or Opik.',metrics:[{id:'humaneval+',label:'HumanEval+',maximum:100},{id:'mbpp+',label:'MBPP+',maximum:100},{id:'humaneval',label:'HumanEval',maximum:100},{id:'mbpp',label:'MBPP',maximum:100}]}
  };
  const fail=()=>{throw new Error('Invalid model library')};
  const record=v=>v&&typeof v==='object'&&!Array.isArray(v);
  const text=(v,max=200)=>{if(typeof v!=='string'||!v.trim()||v.length>max)fail();return v};
  function timestamp(v,now){text(v,40);const d=new Date(v);if(!Number.isFinite(d.getTime())||d.toISOString()!==v||d>now)fail();return v}
  function canonical(v,host){text(v,500);const match=v.match(/^https:\/\/([a-z0-9.-]+)(\/[^?#\s]*)?$/i);if(!match||match[1]!==host)fail();const path=match[2]??'/';if(path.includes('\\')||path.split('/').some(part=>part==='.'||part==='..')||/%(?:2e|2f|5c)/i.test(path))fail();return 'https://'+host+path}
  function validateModel(v,now){
    if(!record(v))fail();const id=text(v.id,180);const parts=id.split('/');if(parts.length!==2||!Object.hasOwn(ORGANIZATIONS,parts[0])||!/^[\w.-]+$/.test(parts[1]))fail();
    const lab=ORGANIZATIONS[parts[0]];if(v.provider!==lab.provider||v.organization!==lab.organization||v.url!=='https://huggingface.co/'+id||!(/^[a-f0-9]{40}$/).test(v.revision)||v.weights!=='public'||v.releaseDate!==null)fail();
    const license=text(v.license,100);if(!LICENSES.has(license)&&CUSTOM[id]!==license)fail();
    if(v.licenseUrl!=='https://huggingface.co/'+id+'/blob/'+v.revision+'/'+(CUSTOM[id]?'LICENSE':'README.md'))fail();
    const verifiedAt=timestamp(v.verifiedAt,now);if(!['reviewed','repository-metadata'].includes(v.verification))fail();
    const repositoryCreatedAt=v.repositoryCreatedAt===null?null:timestamp(v.repositoryCreatedAt,now);
    return {id,name:text(v.name,160),provider:lab.provider,organization:lab.organization,url:v.url,license,licenseUrl:v.licenseUrl,revision:v.revision,weights:'public',releaseDate:null,repositoryCreatedAt,verifiedAt,verification:v.verification};
  }
  function normalizeHubModel(m,now=new Date()){
    try{
      const id=m.id??m.modelId;if(typeof id!=='string')return null;const owner=id.split('/')[0];if(!Object.hasOwn(ORGANIZATIONS,owner)||m.private!==false||m.gated!==false||m.disabled===true)return null;
      const files=Array.isArray(m.siblings)?m.siblings.map(s=>s.rfilename):[];
      if(!files.some(f=>typeof f==='string'&&/\.safetensors$/.test(f)&&!/(adapter|lora)/i.test(f))||files.includes('adapter_config.json')||/(?:gguf|gptq|awq|adapter|lora)/i.test(id))return null;
      const raw=m.cardData?.license;const license=CUSTOM[id]??raw;
      if(CUSTOM[id]&&!files.some(f=>/^LICENSE(?:\.|$)/i.test(f)))return null;
      if(!CUSTOM[id]&&!LICENSES.has(license))return null;
      return validateModel({id,name:id.split('/')[1].replaceAll('-',' '),...ORGANIZATIONS[owner],url:'https://huggingface.co/'+id,license,licenseUrl:'https://huggingface.co/'+id+'/blob/'+m.sha+'/'+(CUSTOM[id]?'LICENSE':'README.md'),revision:m.sha,weights:'public',releaseDate:null,repositoryCreatedAt:m.createdAt??null,verifiedAt:now.toISOString(),verification:REVIEWED_IDS.includes(id)?'reviewed':'repository-metadata'},now);
    }catch{return null}
  }
  function modelSources(previous){
    const organizations=Object.keys(ORGANIZATIONS).map(organization=>({organization,modelId:null,url:'https://huggingface.co/api/models?author='+encodeURIComponent(organization)+'&sort=lastModified&direction=-1&limit=20&full=true&cardData=true'}));
    const ids=[...new Set([...REVIEWED_IDS,...(previous?.models??[]).map(m=>m.id)])];
    return [...organizations,...ids.map(modelId=>({organization:modelId.split('/')[0],modelId,url:'https://huggingface.co/api/models/'+modelId}))];
  }
  // Only complete official metadata can revoke a saved verification. A timeout,
  // rate limit or truncated response must not silently remove known good data.
  function authoritativeModel(raw){
    return record(raw)&&typeof (raw.id??raw.modelId)==='string'&&typeof raw.private==='boolean'&&(raw.gated===false||raw.gated===true||typeof raw.gated==='string')&&typeof raw.sha==='string'&&/^[a-f0-9]{40}$/.test(raw.sha)&&Array.isArray(raw.siblings)&&raw.siblings.every(file=>record(file)&&typeof file.rfilename==='string');
  }
  function validateEvaluation(v){
    if(!record(v)||!Object.hasOwn(SOURCES,v.id))fail();const definition=SOURCES[v.id];
    for(const key of ['name','publisher','version','publishedAt','url','artifactUrl','license','licenseUrl','note'])if(v[key]!==definition[key])fail();
    if(!Array.isArray(v.rows)||v.rows.length<1||v.rows.length>300)fail();
    const rows=v.rows.map(row=>{if(!record(row)||!record(row.scores))fail();const scores={};for(const metric of definition.metrics){const score=row.scores[metric.id];if(score!==null&&(typeof score!=='number'||!Number.isFinite(score)||score<0||score>metric.maximum))fail();scores[metric.id]=score}return {model:text(row.model),scores}});
    if(new Set(rows.map(r=>r.model)).size!==rows.length)fail();return {...definition,rows};
  }
  function normalizeEvaluation(id,data){
    const definition=SOURCES[id];if(!definition)fail();let rows;
    if(id==='helm'){
      const table=Array.isArray(data)&&data.find(t=>t.name==='accuracy');if(!table||table.header?.length!==7)fail();
      rows=table.rows.map(row=>({model:row[0]?.value,scores:Object.fromEntries(definition.metrics.map((m,i)=>[m.id,row[i+1]?.value??null]))}));
    }else{
      if(!record(data))fail();rows=Object.entries(data).map(([model,v])=>({model,scores:Object.fromEntries(definition.metrics.map(m=>[m.id,v['pass@1']?.[m.id]??null]))}));
    }
    return validateEvaluation({...definition,rows});
  }
  function parseReddit(response,now=new Date()){
    if(response?.statusCode!==200||typeof response.body!=='string'||response.body.length>2_000_000)fail();
    const clean=s=>s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g,'$1').replace(/<[^>]*>/g,' ').replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#39;|&apos;/g,"'").replace(/\s+/g,' ').trim();
    const items=[];
    for(const match of response.body.matchAll(/<entry\b[^>]*>([\s\S]*?)<\/entry>/gi)){
      try{const block=match[1];const title=clean(block.match(/<title(?:\s[^>]*)?>([\s\S]*?)<\/title>/i)?.[1]??'');if(!/releas|open.?weight|model|mistral|mimo|xiaomi|qwen|glm|deepseek|kimi|llama/i.test(title))continue;
        const url=canonical(clean(block.match(/<link\b[^>]*href=["']([^"']+)["']/i)?.[1]??''),'www.reddit.com');if(!url.startsWith('https://www.reddit.com/r/LocalLLaMA/comments/'))continue;
        const time=block.match(/<(?:published|updated)>([^<]+)<\/(?:published|updated)>/i)?.[1];const d=new Date(time);if(!Number.isFinite(d.getTime())||d>now)continue;
        items.push({title:text(title),url,publisher:'Reddit r/LocalLLaMA',publishedAt:d.toISOString().slice(0,10),kind:'community'});
      }catch{}
      if(items.length===12)break;
    }
    if(!items.length)fail();return items;
  }
  function validateLibrary(value,now=new Date()){
    if(!record(value)||value.schemaVersion!==1)fail();const checkedAt=timestamp(value.checkedAt,now);
    if(!Array.isArray(value.models)||value.models.length>100)fail();const models=value.models.map(m=>validateModel(m,now));if(new Set(models.map(m=>m.id)).size!==models.length)fail();
    if(!Array.isArray(value.evaluations)||value.evaluations.length>2)fail();const evaluations=value.evaluations.map(validateEvaluation);if(new Set(evaluations.map(e=>e.id)).size!==evaluations.length)fail();
    if(!Array.isArray(value.discoveries)||value.discoveries.length>12)fail();const discoveries=value.discoveries.map(v=>{if(v.publisher!=='Reddit r/LocalLLaMA'||v.kind!=='community'||!/^\d{4}-\d\d-\d\d$/.test(v.publishedAt)||!Number.isFinite(Date.parse(v.publishedAt))||Date.parse(v.publishedAt)>now.getTime())fail();const url=canonical(v.url,'www.reddit.com');if(!url.startsWith('https://www.reddit.com/r/LocalLLaMA/comments/'))fail();return {title:text(v.title),url,publisher:v.publisher,publishedAt:v.publishedAt,kind:'community'}});
    if(!Array.isArray(value.feeds)||value.feeds.length>12)fail();const feeds=value.feeds.map(f=>({name:text(f.name,100),status:['live','unavailable'].includes(f.status)?f.status:fail()}));
    return {schemaVersion:1,checkedAt,models,evaluations,discoveries,feeds};
  }
  /** @param {{previous: any, modelResponses?: Array<{statusCode: number, body?: any, organization?: string, modelId?: string|null}>, evaluationResponses?: Record<string, any>, reddit?: any, now?: Date}} options */
  function buildLibrary({previous,modelResponses=[],evaluationResponses={},reddit=null,now=new Date()}){
    const prior=validateLibrary(previous,now);const models=new Map(prior.models.map(m=>[m.id,m]));const feeds=[];
    for(const response of modelResponses){
      if(response.modelId&&[401,404,410].includes(response.statusCode))models.delete(response.modelId);
      const body=response?.body;const rows=Array.isArray(body)?body:record(body)?[body]:null;const success=response?.statusCode===200&&rows!==null&&rows.every(authoritativeModel);feeds.push({name:response.organization??'Official model repository',status:success?'live':'unavailable'});
      if(response?.statusCode===200&&rows)for(const raw of rows){
        if(!authoritativeModel(raw))continue;const id=raw.id??raw.modelId;
        if(response.modelId&&response.modelId!==id)continue;
        if(response.organization&&id.split('/')[0]!==response.organization)continue;
        const model=normalizeHubModel(raw,now);if(model)models.set(model.id,model);else models.delete(id);
      }
    }
    const evaluations=[];
    for(const id of Object.keys(SOURCES)){try{const r=evaluationResponses[id];if(r?.statusCode!==200)fail();evaluations.push(normalizeEvaluation(id,r.body));feeds.push({name:SOURCES[id].name,status:'live'})}catch{const old=prior.evaluations.find(e=>e.id===id);if(old)evaluations.push(old);feeds.push({name:SOURCES[id].name,status:'unavailable'})}}
    let discoveries=prior.discoveries;try{discoveries=parseReddit(reddit,now);feeds.push({name:'Reddit r/LocalLLaMA',status:'live'})}catch{feeds.push({name:'Reddit r/LocalLLaMA',status:'unavailable'})}
    const all=[...models.values()].sort((a,b)=>Number(REVIEWED_IDS.includes(b.id))-Number(REVIEWED_IDS.includes(a.id))||b.verifiedAt.localeCompare(a.verifiedAt)||a.name.localeCompare(b.name)).slice(0,100);
    const uniqueFeeds=[...new Set(feeds.map(f=>f.name))].map(name=>({name,status:feeds.some(f=>f.name===name&&f.status==='unavailable')?'unavailable':'live'})).slice(0,12);
    return validateLibrary({schemaVersion:1,checkedAt:now.toISOString(),models:all,evaluations,discoveries,feeds:uniqueFeeds},now);
  }
  return {ORGANIZATIONS,REVIEWED_IDS,SOURCES,validateLibrary,normalizeHubModel,modelSources,normalizeEvaluation,parseReddit,buildLibrary};
}
/* library-contract:end */
export const modelLibraryContract=createModelLibraryContract();
