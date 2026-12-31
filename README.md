# Tellmark

Tellmark checks an email, cover letter, research paper or article for signs of AI writing. It gives a likelihood for the whole text, highlights the passages that stand out, and lists writing habits a reader may notice.

**Live: https://akram-sakib.github.io/ai-detection/**

The check runs in the browser. There is no server and no database. Texts are never uploaded; drafts and history stay in local storage.

A score is an estimate and never proof of who wrote a text. [docs/detection.md](docs/detection.md) has the method, the test results and the known weak spots.

## Run it

Needs Node 24 and pnpm.

```bash
pnpm install
pnpm dev      # http://localhost:3000
```

The first run downloads the detection model (81 MB) into `public/models` and checks its hash. It is not committed.

| Command       | Does                                |
| ------------- | ----------------------------------- |
| `pnpm dev`    | Development server                  |
| `pnpm check`  | Lint, type check and unit tests     |
| `pnpm build`  | Static site in `out/`               |
| `pnpm assets` | Download the model files if missing |
| `pnpm format` | Prettier over the repo              |

## Layout

```
src/
  app/                 Routes: / (checker), /examples, /history, /guide
  features/
    checker/           Detection engine, web worker, editor and report
    examples/          Human and AI texts to try
    history/           Saved checks (local storage)
    guide/             How to read a score, writing tips
  shared/              UI primitives, layout, providers, theme
skills/natural-writing Writing rules as a skill file, shown on the guide page
scripts/               Model download
```

Stack: Next.js 16 (static export), React 19, TypeScript, Tailwind CSS 4, Radix UI, Zustand, ONNX Runtime Web, Vitest.

## Deploy

Every push to `main` runs the checks and publishes to GitHub Pages (`.github/workflows/deploy.yml`). The site lives under `/ai-detection`, set through `BASE_PATH`.

## Credits

See [THIRD_PARTY.md](THIRD_PARTY.md).
