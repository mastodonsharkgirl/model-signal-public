# Model Signal Core

A dependency-free ES module and CLI for comparing a fixed set of benchmark observations. Requires Node.js 20+. All bundled measurements are synthetic.

From this directory run `npm run example` or `node cli.js compare examples/synthetic.json`. To use Core in another Node project, run `npm install /absolute/path/to/model-signal-public/core` there. The package exposes a local `model-signal` binary and three named exports.

```js
import { normalize, validate, compare } from 'model-signal-core'

const metric = { id: 'latency', unit: 'ms', min: 100, max: 500, direction: 'lower', weight: 1 }
console.log(normalize(200, metric)) // 75

const snapshot = {
  asOf: '2026-03-01',
  maxAgeDays: 7,
  metrics: [metric],
  models: [{
    id: 'cedar',
    observations: [{
      metric: 'latency', value: 200,
      observedOn: '2026-02-22', source: 'https://example.invalid/cedar/speed'
    }]
  }]
}
console.log(validate(snapshot)) // true
console.log(compare(snapshot).ranked[0].score) // 75
```

## Reproduce a ranking change

Open [weight-lab.html](examples/weight-lab.html) locally for a self-contained, interactive chart of all seven results. Choose a weight and download its input JSON to rerun with the CLI. This example uses fixed fictional observations and stores nothing in the browser. After changing the fixture or SDK, run `node examples/refresh-lab.js` to refresh the chart values, review the explanations and run `npm test`.

Run `node examples/weight-sweep.js` here. At an accuracy weight of three, Cedar leads. At five, the normalized advantage of 50 points on latency cancels a 10-point accuracy gap. At six, Birch leads. The example reads the same fictional observations for every comparison. See the [worked table](../README.md#when-does-the-winner-change) and [independent arithmetic check](test/weight-sweep.test.js).

## Input contract

Supply a JSON object with exactly the fields shown above. Every field is required. Use plain JSON values in JavaScript. Invalid inputs throw a TypeError with the field path.

| Field | Contract |
| --- | --- |
| asOf, observedOn | Valid UTC calendar dates in YYYY-MM-DD format. Future observations relative to asOf are invalid. |
| maxAgeDays | Nonnegative safe integer. Zero requires same-day evidence. |
| metrics, models | Nonempty arrays. IDs must be unique within each array, case sensitive, and match `[A-Za-z0-9][A-Za-z0-9._-]*`. |
| min, max, unit | Finite increasing numbers with finite span and a nonblank unit label. Convert all measurements to this unit before input. |
| direction, weight | `higher` or `lower` and a positive finite number. The weight sum must stay finite when added in metric ID order. If it overflows, rescale all weights by the same factor. |
| observations | Array with at most one observation per configured metric per model. An empty array is valid. |
| metric, value | An existing metric ID and a finite number in the inclusive declared range. |
| source | HTTPS URL without credentials. This is a reference supplied by the caller. Core never verifies the contents. |

## Scoring and output

- `validate(snapshot)` returns true for structurally valid data, including missing and stale observations. `compare(snapshot)` always validates first.
- `normalize(value, metric)` computes `100 × (value − min) / (max − min)` for higher-is-better metrics. Lower-is-better metrics use `max − value` as the numerator. Adding a model leaves every other model's scale unchanged.
- The report includes asOf, maxAgeDays, metrics, ranked and excluded. Each model has an ID, score and details in metric ID order. Evidence includes the original value, source, observation date, age in days and status. Fresh rows include the normalized score and its contribution, calculated as normalized score times the metric's share of total weight.
- Age equal to the limit is fresh. Any stale or missing row puts the model in excluded with a null score. An empty ranked list is a valid result.
- Scores sum contributions in metric ID order using JavaScript floating point, without display rounding. Higher scores come first. Exact ties and excluded models sort by ascending ASCII ID. No system clock or locale affects the result.

The score expresses the supplied trade-offs. It does not estimate uncertainty or establish that different evaluation procedures are comparable.

## Command line

```sh
node cli.js validate examples/synthetic.json
node cli.js compare - < examples/synthetic.json
```

Both commands accept a file or `-` for stdin. Success writes JSON to stdout and exits 0. Validation returns `{"valid":true}`. Failures write a diagnostic to stderr and exit 1 for file, JSON or validation errors, or 2 for incorrect usage. The CLI reads the whole input into memory. Bound input size in any service that wraps it.
