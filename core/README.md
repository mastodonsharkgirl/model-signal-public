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

## Plan a month of requests

After selecting a model, estimate how many equally priced requests fit in a monthly limit. Run this optional example from the `core` directory with Node.js. Both inputs use the same currency. Here a fictional 30 USD budget buys 7,500 requests at 0.004 USD each.

```sh
node --input-type=module -e "import { requestBudget } from './examples/request-budget.js'; console.log(requestBudget(30, 0.004))"
```

`requestBudget(limit, perRequest)` accepts finite nonnegative numbers or `null` for missing inputs. Only a `priced` result has a whole request count. A zero budget buys zero paid requests. A missing amount gives `unknown`, an explicit zero cost gives `free`, and a ratio too large for reliable counting gives `out-of-range`. All three return a null count. Use your own estimate of the marginal cost. Variable token usage, quotas, rate limits and fixed charges may reduce capacity.

### Estimate cost from a token quote

If you have input and output rates per million tokens, the new optional [token cost example](examples/token-cost.md) calculates that marginal cost offline. Pass the counts for one request and both rates in a single currency. These fictional inputs give 0.000375 per request and exactly 1,000 requests for 0.375.

```sh
node --input-type=module -e "import { tokenCost } from './examples/token-cost.js'; import { requestBudget } from './examples/request-budget.js'; console.log(requestBudget(0.375, tokenCost(2500, 250, 0.14, 0.1)))"
```

Use whole counts from zero to one billion per direction. An unknown rate for tokens you use yields `null`, which keeps capacity unknown. Use zero only for a confirmed free rate. This example has no live prices or provider integrations. It leaves the SDK, rankings, CLI and existing request budget API unchanged.

Capacity uses the decimal spelling of each supplied number (`String(amount)`) and rounds the count down. For example, `0.3` covers three calls at `0.1`, while `0.29999999999999993` covers only two. Precision already lost before calling the function cannot be recovered. Counts at or above 2⁵⁰ are out of range.

This standalone planning example leaves benchmark inputs, scores and CLI output unchanged. It cannot look up prices, monitor usage or enforce spending limits.

## Input contract

Supply a JSON object with exactly the fields shown above. Every field is required. Use plain JSON values in JavaScript. Invalid inputs throw a TypeError with the field path.

| Field | Contract |
| --- | --- |
| asOf, observedOn | Valid UTC calendar dates in YYYY-MM-DD format. Future observations relative to asOf are invalid. |
| maxAgeDays | Nonnegative safe integer. Zero requires same-day evidence. An observation qualifies through the last allowed day and first expires on the following UTC date. |
| metrics, models | Nonempty arrays. IDs must be unique within each array, case sensitive, and match `[A-Za-z0-9][A-Za-z0-9._-]*`. |
| min, max, unit | Finite increasing numbers with finite span and a nonblank unit label. Convert all measurements to this unit before input. |
| direction, weight | `higher` or `lower` and a positive finite number. The weight sum must stay finite when added in metric ID order. If it overflows, rescale all weights by the same factor. |
| observations | Array with at most one observation per configured metric per model. An empty array is valid. |
| metric, value | An existing metric ID and a finite number in the inclusive declared range. |
| source | HTTPS URL without credentials, raw whitespace, backslashes or control characters. Percent-encoded paths and query values are preserved. This is a reference supplied by the caller. Core never verifies the contents. |

## Scoring and output

- `validate(snapshot)` returns true for structurally valid data, including missing and stale observations. `compare(snapshot)` always validates first.
- `normalize(value, metric)` computes `100 × (value − min) / (max − min)` for higher-is-better metrics. Lower-is-better metrics use `max − value` as the numerator. Adding a model leaves every other model's scale unchanged.
- The report includes asOf, maxAgeDays, metrics, ranked and excluded. Each model has an ID, score and details in metric ID order. Evidence includes the original value, source, observation date, age in days and status. Fresh rows include the normalized score and its contribution, calculated as normalized score times the metric's share of total weight.
- Age equal to the limit is fresh. Any stale or missing row puts the model in excluded with a null score. An empty ranked list is a valid result.
- Scores sum contributions in metric ID order using JavaScript floating point, without display rounding. Higher scores come first. Exact ties and excluded models sort by ascending ASCII ID. No system clock or locale affects the result.

The score expresses the supplied trade-offs. It does not estimate uncertainty or establish that different evaluation procedures are comparable.

## Explain a decision

Run `node cli.js explain examples/synthetic.json`. Cedar gains 12.5 weighted points from latency and loses 7.5 on accuracy. Its net advantage is 5 points. Ash needs a fresh accuracy observation and a latency measurement to qualify.

The report lists every eligible score, compares the first two entries in ranking order and names every exact co-leader. A single eligible model gets no head-to-head claim. A snapshot with no eligible models still gets an evidence checklist. Inspect `compare` for the original units and source URLs.

For every qualifying model, `explain` also lists the first day its score would expire if its measurements stayed unchanged. The oldest observation sets that date, and every metric sharing that date is named. Add `maxAgeDays + 1` calendar days to the observation date. With seven allowed days, Cedar's February 22 accuracy first expires on March 2. Dates beyond December 31, 9999 are marked as beyond the supported calendar. This forecast uses only the snapshot and does not change the ranking.

Scores display to two decimals unless that would hide a difference anywhere in the list. In that case the full JavaScript scores appear. The margin and individual contributions are rounded independently to six significant digits after subtraction. A small difference alone says nothing about statistical significance.

With exactly two eligible models and two metrics that favor different models, the report estimates the weight ratio where the ranking changes. Divide the second metric's normalized advantage by the first metric's normalized advantage, using absolute values. For this example, 50 divided by 10 gives 5. This ratio is independent of the current weights. A zero or nonfinite ratio is omitted. Check close calls with the original measurements and `compare`.

## Check tradeoffs

Call `tradeoffs(snapshot)` from `examples/tradeoffs.js` to find an eligible alternative that matches or beats each model on every metric and improves at least one. This check uses the original measurements and each metric's direction. For example, a slower model with higher accuracy offers a tradeoff even when both latency scores round to 100. A null alternative means no eligible model strictly dominates this one. Ranking and weighted scores are unchanged.

## Command line

Use UTF-8 JSON. All three commands accept one optional byte-order mark at the very start of a file or standard input. A mark inside a JSON string remains part of the value.

```sh
node cli.js validate examples/synthetic.json
node cli.js explain examples/synthetic.json
node cli.js compare - < examples/synthetic.json
```

All three commands accept a file or `-` for stdin. Success exits 0. The `explain` command writes plain text to stdout. The other commands write JSON. Validation returns `{"valid":true}`. Failures write a diagnostic to stderr and exit 1 for file, JSON or validation errors, or 2 for incorrect usage. The CLI reads the whole input into memory. Bound input size in any service that wraps it.
