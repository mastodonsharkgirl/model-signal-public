# Which measurements should I collect first?

Run this command from the `core` directory with Node.js 20 or newer. It prints an offline checklist for the fictional benchmark.

```sh
node --input-type=module -e "import { readFileSync } from 'node:fs'; import { evidenceTasksCsv } from './examples/evidence-tasks.js'; process.stdout.write(evidenceTasksCsv(JSON.parse(readFileSync('examples/synthetic.json', 'utf8'))))"
```

On March 1, 2026 the example allows seven days of evidence. Cedar’s February 22 accuracy is exactly seven days old and still qualifies. Ash needs two updates.

| Model | Updates needed | Metric | Status | Action | Previous observation | Age in days |
| --- | ---: | --- | --- | --- | --- | ---: |
| ash | 2 | accuracy | stale | refresh | 2026-02-21 | 8 |
| ash | 2 | latency | missing | measure | | |

Replace Ash’s old accuracy result and add one latency result. Give each observation a source and a date within the allowed window, then rerun the command. A header alone means every model has complete, current evidence.

`evidenceTasksCsv(snapshot)` uses `compare` for validation and eligibility. It returns a quoted CSV with a header, CRLF line endings and one row per gap. Each row includes the snapshot date and age limit. The update count repeats for each task on the same model. Models needing fewer updates come first, then model ID and metric ID in ascending ASCII order. The list measures missing work, independent of model quality or the effort per task.

The checklist omits measurements, scores, units and source URLs. Model and metric IDs remain visible, so check them before sharing. Invalid snapshots throw the same field error as `compare`.
