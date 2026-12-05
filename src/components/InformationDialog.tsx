import type { InfoPanel } from './AppHeader';
import { Modal } from './Modal';

export function InformationDialog({panel,onClose}: {panel:InfoPanel;onClose():void}) {
  const title=panel==='guide'?'Reading guide':panel==='methodology'?'Methodology':'About Model Signal';
  return <Modal open={panel!==null} title={title} id="info-title" onClose={onClose}><div className="info-content">
    {panel==='guide'?<><ol>
      <li><strong>Pick a task.</strong> Choose the work you do, then a task. “All tasks” shows the full list.</li>
      <li><strong>Find a few models.</strong> Filter for open weights or proprietary models, or search by name or provider. Open a model for details, or use Compare to add it to your shortlist.</li>
      <li><strong>Compare them side by side.</strong> Choose two or three, then open Compare selected. You can change models and pick a reference inside the comparison.</li>
    </ol><p>Higher scores indicate stronger results on this task. The thin line shows the source’s score range. Overlapping ranges may be too close to separate.</p><p>Your shortlist stays when you filter, search or change pages. Picking a different task starts a new comparison.</p></>:panel==='methodology'?<>
      <p>Each task uses a different fictional scenario. Compare the examples within the same task.</p>
      <p>The dot is the model’s score. The thin line is the range supplied by the source. All models in a task use the same chart scale.</p>
      <p>Numbers in the table are rounded. Model details and Source details show the original values and model IDs.</p>
      <p>The empty model catalogue makes no claims about real checkpoint availability or licensing.</p>
      <p>The date identifies the bundled example. It is not a benchmark publication or model release date.</p>
      <p>These results don’t measure price, speed or which features you can access. Research articles don’t change a score.</p>
    </>:<>
      <p>This source snapshot demonstrates Model Signal’s task selection, shortlist and comparison workflow on a fictional dataset.</p>
      <p>The demo is independent and runs without credentials.</p>
    </>}
  </div></Modal>;
}
