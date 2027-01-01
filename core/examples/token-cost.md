# How much does one request cost?

Run this offline example from the `core` directory with Node.js 20 or newer. The rates are fictional, in the same currency per million tokens.

```sh
node --input-type=module -e "import { tokenCost } from './examples/token-cost.js'; console.log(tokenCost(2500, 250, 0.14, 0.1))"
```

| Direction | Tokens per request | Rate per million | Charge |
| --- | ---: | ---: | ---: |
| Input | 2,500 | 0.14 | 0.000350 |
| Output | 250 | 0.10 | 0.000025 |
| Total | | | 0.000375 |

A limit of 0.375 covers 1,000 such requests. Direct floating-point multiplication and addition can give 0.00037500000000000006, which can make the last request appear unaffordable. Keep the per-request rate unrounded when calculating capacity. Round only for display.

## Arguments and result

`tokenCost(inputTokens, outputTokens, inputRate, outputRate)` accepts whole counts between 0 and 1 billion per direction. Each rate is a finite nonnegative number or `null` if missing. Invalid counts and rates throw a TypeError, including invalid rates on an unused direction.

A missing rate makes the result `null` when that direction has usage. For example, `tokenCost(0, 100, null, 2)` costs 0.0002. An explicit zero rate is free. Zero tokens in both directions cost zero. A positive total that would round to zero or overflow to infinity returns `null`. Exclude unknown costs from purchasing decisions.

The calculation uses integer units for the decimal spelling of each supplied rate, including scientific notation. It divides the combined amount by one million and rounds once to a JavaScript Number. The result is still subject to that type's precision. The calculation cannot restore digits lost before the call. It assumes constant rates for the given request. Include billed reasoning tokens in the output count when applicable. Separate fees, discounts, caching and tax are outside this example.

Run `node --test test/token-cost.test.js` to check the boundaries.
