# Model Signal source snapshot

An inspectable, static edition of Model Signal with a fictional dataset. Start the local workspace to explore its task selection, comparison and score validation.

## What it demonstrates

- An accessible, responsive model-comparison interface.
- A small bundled synthetic snapshot that exercises filtering, shortlist, details, comparison, keyboard navigation, and reduced-motion-safe presentation.
- Strict local validation of that illustrative data shape.

## Deliberate boundaries

- All visible models, scores, counts, dates, and licences in the shipped snapshot are invented examples.
- The browser does not fetch data by default and this tree contains no API writer, deployment configuration, Cloudflare binding, workflow generator, credential, or scheduled collector.
- This candidate does not make recommendations or represent current model performance.
- The original private application, its Git history, production configuration, historical data, and operational integrations are deliberately excluded.

## Run locally

```sh
npm ci
npm run qa
```

`npm run dev` starts the local static demo. The package is marked `private` to prevent accidental npm publication. See the [publication scope](PUBLICATION_MANIFEST.md).
