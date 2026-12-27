# Contributing

For Core, use Node.js 20 or newer. Run `npm --prefix core test` and `npm --prefix core run example` from the repository root. No install step is needed. For web changes, follow the [demo setup](README.md#web-demo) and run `npm run qa`.

Include a minimal fictional input and the expected result with each bug report. For scoring changes, show a hand-calculated example and explain the impact on existing rankings. Add a regression test under `core/test/` and update the input contract and changelog if behavior changes.

Keep the SDK offline and dependency-free. Use reserved example.invalid URLs in fixtures. Omit real provider data, personal information, secrets and machine-specific files. Follow [the security policy](SECURITY.md) for sensitive reports.
