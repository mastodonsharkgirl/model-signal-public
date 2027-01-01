# Will this decision still hold on review day?

The offline reviewHorizon(snapshot, days) example uses the same evidence, weights and freshness limit at a later date. It gives the leaders today, the leaders then, and every currently eligible model that would lose eligibility. Ranks are recomputed by Core. A model already missing evidence cannot silently enter the comparison. The result contains only a date and validated identifiers.

From the core directory run

```sh
node --input-type=module -e "import { readFileSync } from 'node:fs'; import { reviewHorizon } from './examples/review-horizon.js'; console.log(reviewHorizon(JSON.parse(readFileSync('./examples/synthetic.json')), 1))"
```

Cedar leads on March 1. Its accuracy reaches eight days old on March 2, beyond the seven-day limit. Birch then leads. After another six days no score qualifies. A return value of [] for projected leaders means the buyer needs more evidence. Every tied leader is listed.

Use a nonnegative safe integer day count. Day zero repeats the snapshot. Dates are UTC through 9999-12-31. Invalid inputs throw. This scenario estimates expiry only and makes no prediction about future model performance.
