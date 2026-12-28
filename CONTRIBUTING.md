# Contributing

For Core, use Node.js 20 or newer. Run `npm --prefix core test` and `npm --prefix core run example` from the repository root. No install step is needed. For web changes, follow the [demo setup](README.md#web-demo) and run `npm run qa`.

Include a minimal fictional input and the expected result with each bug report. For scoring changes, show a hand-calculated example and explain the impact on existing rankings. Add a regression test under `core/test/` and update the input contract and changelog if behavior changes.

Keep the SDK offline and dependency-free. Use reserved example.invalid URLs in fixtures. Omit real provider data, personal information, secrets and machine-specific files. Follow [the security policy](SECURITY.md) for sensitive reports.

The web demo overrides two selector dependencies for SVGO 4.1.0 only. When updating Astro or SVGO, check whether the upstream dependency ranges cover the patched versions. Remove the overrides when they are no longer needed. Run `npm ci`, `npm audit` and `npm run qa` from the repository root. The web tests check both the project's logo and the handling of CSS selectors inside an SVG.
