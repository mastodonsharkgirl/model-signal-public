import type { Model } from './schema';
import { appUrl } from './app-url';
const providers: Record<string, {name: string; mark?: string}> = {
  google:{name:'Google',mark:'google-color'}, anthropic:{name:'Anthropic',mark:'claude-color'},
  openai:{name:'OpenAI',mark:'openai'}, meta:{name:'Meta',mark:'meta-color'}, moonshot:{name:'Moonshot',mark:'kimi-color'},
  xiaomi:{name:'Xiaomi',mark:'xiaomimimo'}, alibaba:{name:'Alibaba',mark:'alibaba-color'}, xai:{name:'xAI',mark:'grok'},
  tencent:{name:'Tencent',mark:'tencent-color'}, baidu:{name:'Baidu',mark:'baidu-color'}, bfl:{name:'Black Forest Labs',mark:'flux'},
  bytedance:{name:'ByteDance',mark:'bytedance-color'}, minimax:{name:'MiniMax',mark:'minimax-color'},
  aorizon:{name:'Aorizon'}, wan:{name:'Wan'}, hidream:{name:'HiDream'}, shengshu:{name:'ShengShu',mark:'vidu-color'},
  kling:{name:'Kling',mark:'kling-color'}, runway:{name:'Runway',mark:'runway'}, 'microsoft-ai':{name:'Microsoft',mark:'microsoft-color'},
  reve:{name:'Reve',mark:'reve'}, ideogram:{name:'Ideogram',mark:'ideogram'}, deepseek:{name:'DeepSeek',mark:'deepseek-color'}, zai:{name:'Z.ai',mark:'zai'}, mistral:{name:'Mistral AI',mark:'mistral-color'},
};
const provider = (id: string) => Object.hasOwn(providers,id) ? providers[id] : {name:id.trim()||'Not supplied'};
export const providerName = (id: string) => provider(id).name;
/** Publisher organization selects the mark. Unknown providers retain a labelled monogram. */
export function modelMark(model: Pick<Model,'organization'> & Partial<Pick<Model,'id'>>) {
  const item = provider(model.organization);
  let mark = item.mark;
  if (model.organization === 'google' && model.id?.startsWith('gemini-')) mark = 'gemini-color';
  if (model.organization === 'alibaba' && model.id?.startsWith('qwen')) mark = 'qwen-color';
  if (model.organization === 'aorizon' && model.id?.startsWith('happyhorse')) mark = 'happyhorse';
  const local = model.organization === 'wan' || (model.organization === 'alibaba' && model.id?.startsWith('wan')) ? 'wan' : model.organization === 'hidream' ? 'hidream' : null;
  return local ? appUrl('providers/' + local + '.png') : mark ? appUrl('providers/lobe/' + mark + '.svg') : null;
}
