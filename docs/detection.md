# How detection works

## Pipeline

1. `lib/segment.ts` splits the text into sentences.
2. The whole text is cut into even chunks of up to about 330 words, since the model reads 512 tokens at a time. The overall score is the average of the chunk scores, weighted by length. A chunk that still has too many tokens, such as text without full stops, is read in several windows.
3. Each sentence is scored again together with its neighbours: at least three sentences and, where the text allows, 40 words. Above 45 sentences, groups of three share one score so long texts stay quick.
4. `lib/signals.ts` looks for writing habits with plain rules. They explain; they never change a score.

The model runs in `workers/detector.worker.ts` with ONNX Runtime (WebAssembly, one thread: GitHub Pages cannot send the headers threads need).

Bands: 75% and up is "Likely AI", under 25% is "Likely human", the rest is "Can't tell".

## Choosing the model

Both candidates run in a browser and have a permissive licence. Tested on 31 December 2026 with the TextSight 2026 benchmark: all 56 AI texts and the first 60 of each human set. Cells show the share scored at 75% or more.

| Text set                                | [ColdVoice Check v2](https://huggingface.co/Coldstack/coldvoice-check-browser-v2) (34 MB) | [Ettin 68M](https://huggingface.co/Deckard618/textdet) (77 MB) |
| --------------------------------------- | ----------------------------------------------------------------------------------------: | -------------------------------------------------------------: |
| AI, 2026 models                         |                                                                                       66% |                                                            68% |
| Human, papers by non-anglophone authors |                                                                                        3% |                                                             2% |
| Human, Wikipedia before 2022            |                                                                                       37% |                                                             3% |
| Human, classic books                    |                                                                                       17% |                                                            28% |

Ettin is larger, but far steadier on modern factual prose, which is what people will check here.

## Results for the chosen model

| Text set                                   | Texts | Likely AI | Can't tell | Likely human |
| ------------------------------------------ | ----: | --------: | ---------: | -----------: |
| AI, 2026 models                            |    56 |        38 |          3 |           15 |
| Human, papers by non-anglophone authors    |   183 |         9 |          6 |          168 |
| Human, Wikipedia before 2022               |   155 |         5 |          6 |          144 |
| Human, classic books (first 60 of 306)     |    60 |        17 |         10 |           33 |
| Human, office emails (Enron, 1999 to 2002) |   128 |        23 |         12 |           93 |

On passages of three sentences it is weaker: it caught 78 of 136 AI passages and wrongly flagged 12 of 188 human ones (papers and Wikipedia).

## Limits

- The 75% cut-off was picked with these same results in view, so expect somewhat worse numbers elsewhere.
- Emails are the weak spot: 18% of real ones were flagged. They come from the [Enron dataset](https://huggingface.co/datasets/corbt/enron-emails): 18 blocks of 100 rows, keeping messages of 95 to 400 words without forwarded text, links, disclaimers or many numbers.
- Cover letters are barely tested. Of four human ones, all model letters from books of 1914 and 1922, two were flagged. That is too few to give a rate.
- AI text that was edited, or written to careful instructions, often scores as human. The "Harder one" samples in the app show it.
- English only, 40 words minimum.
