# Model Signal Core

[![Verify](https://github.com/mastodonsharkgirl/model-signal-public/actions/workflows/verify.yml/badge.svg?branch=main)](https://github.com/mastodonsharkgirl/model-signal-public/actions/workflows/verify.yml) · [Releases](https://github.com/mastodonsharkgirl/model-signal-public/releases) · [MIT](LICENSE)

Compare model benchmarks offline with a [JavaScript SDK and CLI](core/). Each report shows how the raw measurements, scale, direction, weights and observation dates affected the result. Models with incomplete or stale evidence appear separately, with reasons.

The repository also contains a [static comparison demo](#web-demo). Both examples use fictional data. No API key, provider account or network access is needed to run Core from a checkout.

After comparing models, [estimate monthly request capacity](core/README.md#plan-a-month-of-requests) offline. Supply your spending limit and either a cost per request or [your token counts and quoted rates](core/examples/token-cost.md). These optional examples use no provider feed and leave ranking unchanged.

## Try it in a minute

[Download the interactive example](https://github.com/mastodonsharkgirl/model-signal-public/raw/refs/heads/main/core/examples/weight-lab.html) and open the saved HTML file in a browser. The entire example works offline. Choose **5** to see a tie, then **6** to put Birch ahead. **Download input JSON** saves the exact observations and weights behind the selected point. [View the source](core/examples/weight-lab.html).

With Node.js 20 or newer, run these commands from the repository root. Core has zero package dependencies and needs no installation.

```sh
node core/cli.js validate core/examples/synthetic.json
node core/cli.js explain core/examples/synthetic.json
node core/cli.js compare core/examples/synthetic.json
npm --prefix core test
```

Use `explain` to read the decision in plain text and `compare` to inspect the underlying JSON. Both commands accept your own snapshot or a file downloaded from the interactive example.

The [example](core/examples/synthetic.json) gives accuracy three times the weight of latency. The date is fixed at March 1, 2026, and observations up to seven days old qualify.

| Model | Accuracy | Latency | Weighted score |
| --- | ---: | ---: | --- |
| cedar | 80% | 200 ms | 78.75 |
| birch | 90% | 400 ms | 73.75 |
| ash | 99% | Missing | Excluded. Accuracy is eight days old. |

Why does cedar lead? Its 200 ms latency earns 75 points on the declared 100–500 ms scale. Its score is `80 × 0.75 + 75 × 0.25 = 78.75`. Change the accuracy weight to 6 in a copy of the fixture and birch takes the lead. Choose bounds and weights that reflect your workload before comparing candidates.

## When does the winner change?

To check the interactive example against the CLI, save the input for weight 6 in the repository root and run `node core/cli.js compare weights-6.json`. The rounded scores are 79.29 for Cedar and 80.71 for Birch. The lead is 1.43 points using full precision.

Run `node core/examples/weight-sweep.js` to replay seven choices on the same observations. The first number is the weight of accuracy. Latency stays at one.

| Accuracy to latency | Cedar | Birch | Leader |
| --- | ---: | ---: | --- |
| 3 to 1 | 78.75 | 73.75 | Cedar |
| 5 to 1 | 79.17 | 79.17 | Tie |
| 6 to 1 | 79.29 | 80.71 | Birch |

Cedar gains 50 normalized points on speed. Birch gains 10 on accuracy. At five times the weight, the gains cancel. Ash remains excluded at every step because changing a preference cannot supply missing evidence. The example marks differences below 0.0000000001 points as ties to absorb floating-point noise. The SDK still uses exact scores.

## Use the SDK

```js
import { readFileSync } from 'node:fs'
import { compare } from './core/index.js'

const snapshot = JSON.parse(readFileSync('core/examples/synthetic.json', 'utf8'))
const { ranked, excluded } = compare(snapshot)
console.table(ranked.map(({ id, score }) => ({ id, score })))
console.dir(excluded, { depth: null })
```

See the [API and input contract](core/README.md) for installation from a local checkout, validation rules, CLI exit codes and scoring details. To review the implementation, start with [the calculation](core/index.js), [edge cases](core/test/core.test.js) and [CLI integration tests](core/test/cli.test.js).

## Web demo

The root Astro/React app has a separate synthetic snapshot and its own validation code. It demonstrates task filtering, shortlists, comparison, keyboard navigation and reduced motion. It runs independently of the SDK and does not load CLI reports.

```sh
npm ci
npm run dev
```

Open [the local demo](http://127.0.0.1:4815). For the web checks, install the Playwright browser binaries with `npx playwright install` and run `npm run qa`. The root package remains private to prevent accidental npm publication.

## Scope and maintenance

The fixtures make no claims about real models. Core accepts measurements you provide and never fetches source URLs. Verify the benchmark procedure, units, model revisions and source reliability before interpreting a score.

[Contributing](CONTRIBUTING.md) · [Changes](CHANGELOG.md) · [Security](SECURITY.md) · [Publication scope](PUBLICATION_MANIFEST.md) · [MIT license](LICENSE) · [Third-party notices](THIRD_PARTY_NOTICES.md)
