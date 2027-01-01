# Publication manifest

This source snapshot uses fictional data and an MIT licence. Third-party fonts retain the terms in THIRD_PARTY_NOTICES.md.

## Included

- Standalone Model Signal Core SDK, local JSON CLI, synthetic benchmark fixture, documentation and tests.
- An optional offline request budget example and tests using fictional amounts. It accepts user-supplied costs and includes no pricing feed or billing integration.
- An optional offline token cost example, worked guide and tests. It estimates a marginal cost from user-supplied token counts and two per-million rates for the budget example. No provider prices, network calls, account data or changes to scoring are included.
- A self-contained HTML example with seven fixture results, a local script to refresh them and a test comparing each browser download with the CLI.
- Static Astro/React interface and local fonts.
- A synthetic snapshot and empty model library.
- Pure validation and presentation code needed to render the demo.
- Unit and browser checks for local-only behavior and accessible interaction.

## Deliberately excluded

- Original repository history and every private operational file.
- Any production or Cloudflare configuration, namespace/table identifier, KV binding, deployment command, endpoint, credential reference, log, backup, and archive dataset.
- All collector, n8n reader/writer, import, generator, and publish route code.
- Real benchmark snapshots, model-weight evidence, release feeds, third-party provider imagery not required by this demo, and stale operational claims.

## Data provenance

The static demo derives its software from application revision c848608. All fixture rows were invented for UI or SDK verification. The reserved example.invalid value is a non-routing source marker used in local examples and validation. The browser makes no outbound requests and never presents the marker as an external benchmark.
