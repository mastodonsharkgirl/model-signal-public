import type {Model} from '../lib/schema';
import type {OpenWeightModel} from '../lib/library';
import {familyQualification,weightEvidence} from '../lib/weight-evidence';
import {date} from '../lib/presentation';

export function WeightSource({model,weights=[],compact=false}:{model:Model;weights?:OpenWeightModel[];compact?:boolean}) {
  const evidence=weightEvidence(model,weights),repository=evidence.repository;
  return <div className="weight-source">
    <span className={'weight-badge weight-'+evidence.kind}>{evidence.label}</span>
    {repository?<><p><a href={repository.url+'/tree/'+repository.revision} target="_blank" rel="noreferrer">Public checkpoint ↗</a><span> · {repository.license}</span></p>
      {!compact&&<><p className="muted">{familyQualification}</p><p className="muted">Repository checked {date(repository.verifiedAt)} · <a href={repository.licenseUrl} target="_blank" rel="noreferrer">Checkpoint licence ↗</a></p></>}
    </>:!compact&&<p className="muted">{evidence.kind==='proprietary'?'This example uses a proprietary label.':'The bundled example makes no claims about model weights.'}</p>}
  </div>;
}
