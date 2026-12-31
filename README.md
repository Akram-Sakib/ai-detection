# Tellmark

Tellmark checks an email, cover letter, research paper or article for signs of AI writing. It can also turn your notes into an email, cover letter or essay in plain, natural English. Checking runs in your browser, so the text you check is never uploaded.

**[Open the live site](https://akram-sakib.github.io/ai-detection/)**

![Tellmark showing a 93% AI likelihood for a sample email](docs/images/desktop.png)

## Features

- **A score for the whole text**: likely AI, likely human, or can't tell.
- **Highlighted passages**, so you can see which parts read like AI.
- **Writing patterns** a reader may notice, such as stock phrases, with a tip for each.
- **Write**: turns your notes into a draft, scores it straight away and lets you edit it. The prompt can be copied into any other chatbot.
- **Examples** by people and by AI, to copy or open in the checker.
- **History** of your last 30 checks, kept in your browser.
- Opens `.txt`, `.md` and `.docx` files, and prints a report or saves it as PDF.
- Works on phones, tablets and desktops, in light and dark mode.

<img src="docs/images/phone.png" alt="The same result on a phone" width="260">

## How it works

1. The first check downloads a small open-source model, [textdet Ettin 68M](https://huggingface.co/Deckard618/textdet). With the engine that runs it, that is about 95 MB. The browser keeps it for next time.
2. The model has learned from many human and AI texts. It returns how likely it is that yours belongs with the AI ones.
3. Each sentence is scored again with its neighbours, which gives the highlights.
4. Plain rules look for common AI writing habits. They never change the score.

| Score      | Result       |
| ---------- | ------------ |
| 75% and up | Likely AI    |
| 25% to 74% | Can't tell   |
| Under 25%  | Likely human |

### How writing works

The Write page sends your notes and a [prompt](src/features/writer/lib/prompt.ts) to [Pollinations](https://pollinations.ai), a free outside service, so leave out anything private. The prompt keeps your own words and facts, and bans padding and stock phrases. The service allows one draft every 45 seconds and 30 a day per network. After that, copy the prompt into any other chatbot.

Test drafts scored 0 to 13% AI in QuillBot and 0% in Paperpal, but 100% in Winston AI. [docs/detectors.md](docs/detectors.md) has every result with screenshots.

## How accurate it is

**A score is an estimate, never proof of who wrote a text.** These are the results on texts whose authors are known:

| Texts                                   | Number | Scored as likely AI |
| --------------------------------------- | -----: | ------------------: |
| AI, 2026 models                         |     56 |            38 (68%) |
| Human, papers by non-anglophone authors |    183 |              9 (5%) |
| Human, Wikipedia before 2022            |    155 |              5 (3%) |
| Human, office emails from around 2000   |    128 |            23 (18%) |
| Human, passages from classic books      |     60 |            17 (28%) |

It only knows English and needs at least 40 words. [docs/detection.md](docs/detection.md) has the full method and the known weak spots.

## Run it yourself

You need [Node.js](https://nodejs.org) 24 or later and [pnpm](https://pnpm.io).

```bash
git clone https://github.com/Akram-Sakib/ai-detection.git
cd ai-detection
pnpm install
pnpm dev
```

Then open http://localhost:3000. The first run downloads the model (81 MB) into `public/models` and checks its hash.

| Command       | Does                                |
| ------------- | ----------------------------------- |
| `pnpm dev`    | Development server                  |
| `pnpm check`  | Lint, type check and unit tests     |
| `pnpm build`  | Static site in `out/`               |
| `pnpm assets` | Download the model files if missing |
| `pnpm format` | Prettier over the repo              |

## Project structure

```
src/
  app/                 Routes: / (checker), /write, /examples, /history, /guide
  features/
    checker/           Detection engine, web worker, editor and report
    writer/            Notes to draft, the prompt and its page
    examples/          Human and AI texts to try
    history/           Saved checks (local storage)
    guide/             How to read a score, writing tips
  shared/              UI primitives, layout, providers, theme
skills/natural-writing Writing rules as a skill file, shown on the guide page
scripts/               Model download
docs/                  Detection method and test results
```

Built with Next.js 16 (static export), React 19, TypeScript, Tailwind CSS 4, Radix UI, Zustand, ONNX Runtime Web and Vitest. There is no server of our own and no database.

## Deployment

Every push to `main` runs the checks and publishes to GitHub Pages through [deploy.yml](.github/workflows/deploy.yml). The site lives under `/ai-detection`, set with `BASE_PATH`.

## Credits

The model, test texts and example texts come from other people's work. [THIRD_PARTY.md](THIRD_PARTY.md) lists them with their licences.

© 2026 Akram Sakib. All rights reserved.
