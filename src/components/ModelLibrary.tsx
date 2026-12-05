import type { Snapshot } from '../lib/schema';
import type { ModelLibrary as Library } from '../lib/library';
import { date } from '../lib/presentation';

export function ModelLibrary({snapshot,library}: {snapshot:Snapshot;library:Library}) {
  return <section className="model-library" aria-labelledby="library-heading">
    <header className="library-heading"><div><p className="section-label">Demo boundaries</p><h2 id="library-heading">Bundled data only</h2><p>This candidate contains {snapshot.boards.length} small synthetic task boards and no real model library, published archive, release feed, or automatic update path.</p><p className="library-export-note">Bundled at {date(snapshot.checkedAt)}. There is no export or collection feature in this candidate.</p></div></header>
    <div className="library-view"><p className="library-empty">No weight claims or source links are included. The interface retains this section to show how an intentionally empty, safe state is presented. {library.models.length === 0 ? 'No model records are bundled.' : ''}</p></div>
  </section>;
}
