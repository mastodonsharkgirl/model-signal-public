# Changelog

## Unreleased

- The CLI now accepts UTF-8 benchmark exports with a single leading byte-order mark from files and standard input.
- Added an expiry forecast to `explain` for each eligible model, including the first stale UTC date and the metrics due for refresh. Existing JSON input and output stay unchanged.
- Added an offline `explain` command for score differences, break-even weights and missing or stale evidence. Existing JSON commands are unchanged.
- Updated the web demo's SVG processing dependencies and added checks for the logo and chart styles. No runtime dependency was added to Core.
- Added a single-file offline chart with a JSON download for every accuracy weight. The chart values come from Core. The browser test passes each downloaded file back through the CLI.
- Reject raw control characters in benchmark source URLs so the saved evidence matches the reference a URL parser reads.
- Fixed tradeoff comparisons when distinct measurements normalize to the same score. The example now checks the original values in each metric's preferred direction.
- Added a seven-step example showing how the relative importance of accuracy and latency changes the ranking. A separate arithmetic check covers the crossover and missing evidence. The SDK scoring rules are unchanged.
- Fixed an edge case where extreme weights could pass validation in one input order and turn every score into zero. Validation and ranking now share one weight total in metric ID order.

- Added an optional offline request-capacity example for user-supplied monthly limits and per-request prices, with tests for missing, zero and extreme values.
- Fixed request capacity rounding up across a small budget shortfall. The example divides the supplied decimal amounts in integer units.

## Model Signal Core 0.1.0

- Added a standalone JavaScript SDK and CLI for validating benchmark snapshots and comparing weighted metrics on fixed scales.
- Added dated source references, explicit stale and missing evidence, and deterministic tie handling.
- Included a synthetic example and Node tests. The existing Astro demo retains its independent dataset and package version.
