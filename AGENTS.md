# ai-detection

Tellmark, a static Next.js app that checks a text for signs of AI writing. Read [docs/detection.md](docs/detection.md) before touching the engine.

## Rules

- **No server, no uploads.** Texts are scored in the browser and saved only in local storage. Don't add analytics or calls that carry text.
- **Structure**: feature code in `src/features/<feature>/`, code two features share in `src/shared/`, kebab-case file names. Import across folders with `@features/*` and `@shared/*`.
- **Colours**: pink (`ai`), yellow (`unclear`) and green (`human`) only ever mean a band. Tokens live in `src/shared/styles/globals.css`; don't hard-code colours in components.
- **Signals never change the score.** They come from rules, the score from the model.
- **Copy** stays honest: a score is an estimate. Numbers on the guide page must match `docs/detection.md`.
- **New model?** Update the commit and hashes in `scripts/fetch-assets.mjs`, the cache name in the worker, and rerun the tests in `docs/detection.md`.
- Dependencies are pinned without `^`. Commits follow Conventional Commits.
- Done means `pnpm check` and `pnpm build` both pass.
