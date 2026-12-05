import type {Model} from './schema';
import type {OpenWeightModel} from './library';

export type WeightEvidence={kind:'open'|'proprietary'|'unverified';label:string;repository:OpenWeightModel|null};
// Explicit family references retain the tested Arena label. They do not assert
// that a hosted benchmark used the linked checkpoint or the same serving setup.
const familyAliases:Record<string,string>={
  'xiaomi/mimo-v2.6-pro':'XiaomiMiMo/MiMo-V2.6-Pro-RL',
  'xiaomi/mimo-v2.6-flash':'XiaomiMiMo/MiMo-V2.6-Flash-RL',
  'mistral/mistral-large-3':'mistralai/Mistral-Large-3-675B-Instruct-2512',
  'mistral/mistral-small-4':'mistralai/Mistral-Small-4-119B-2603',
  'deepseek/deepseek-v4-pro-high-20260813':'deepseek-ai/DeepSeek-V4-Pro-0813',
  'deepseek/deepseek-v4-pro-high-0813':'deepseek-ai/DeepSeek-V4-Pro-0813',
};
const effortFamilies:Record<string,RegExp>={
  zai:/^(glm-5(?:\.[123])?(?:-flash)?)-(?:max|high|medium|low)$/,
  moonshot:/^(kimi-k3)-(?:max|high|medium|low)$/,
  deepseek:/^(deepseek-v4\.1-flash)-(?:max|high|medium|low)$/,
};
export function weightEvidence(model:Model,weights:OpenWeightModel[]=[]):WeightEvidence {
  if(model.license?.trim().toLowerCase()==='proprietary')return {kind:'proprietary',label:'Proprietary',repository:null};
  // Arena's agent board uses spaces/parentheses where its rating boards use
  // hyphens. Normalize presentation only; version digits and effort remain.
  const normalized=(value:string)=>value.toLowerCase().replace(/[()]/g,'').trim().replace(/[\s_]+/g,'-');
  const label=normalized(model.name);
  const candidates=weights.filter(item=>item.organization===model.organization);
  const exact=candidates.find(item=>normalized(item.id.split('/')[1])===label);
  const alias=Object.hasOwn(familyAliases,model.organization+'/'+label)?familyAliases[model.organization+'/'+label]:null;
  const family=Object.hasOwn(effortFamilies,model.organization)?label.match(effortFamilies[model.organization])?.[1]:null;
  const repository=exact??candidates.find(item=>item.id===alias || (family&&item.id.split('/')[1].toLowerCase()===family))??null;
  return repository?{kind:'open',label:'Open weights',repository}:{kind:'unverified',label:'Weights unverified',repository:null};
}

export const familyQualification='Public weights are verified for this model family. Example scores do not identify a real checkpoint or serving setup.';
