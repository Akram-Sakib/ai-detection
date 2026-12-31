# Third-party work

- **Detection model**: [Deckard618/textdet](https://huggingface.co/Deckard618/textdet), folder `ettin-68m`, MIT. Fine-tuned from [Ettin encoder 68M](https://huggingface.co/jhu-clsp/ettin-encoder-68m) by Johns Hopkins University, MIT. Served unchanged from this site.
- **Test texts** (not included here): [TextSight 2026 benchmark](https://huggingface.co/datasets/textsightai/ai-text-detection-benchmark-2026).
- **ONNX Runtime Web** (MIT) runs the model; **tokenizers.js** by Hugging Face (Apache-2.0) prepares its input.
- **Writing service**: [Pollinations](https://pollinations.ai) writes the drafts on the Write page. It receives the notes typed there.
- **Fonts**: Schibsted Grotesk and Newsreader, SIL Open Font License.

## Example texts

The human texts on the Examples page (`src/features/examples/lib/human-texts.ts`) link to their source there.

- **Emails**: [Enron email dataset](https://huggingface.co/datasets/corbt/enron-emails), a public record. Surnames and a phone number were removed.
- **Articles**: excerpts from Wikipedia, by its contributors, [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/). Reference marks were removed.
- **Papers**: excerpts from two articles, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
- **Cover letters**: model letters from [How to Write Letters](https://www.gutenberg.org/ebooks/22222) by Mary Owens Crowther (1922) and [Business English](https://www.gutenberg.org/ebooks/38046) by Rose Buhlig (1914), through Project Gutenberg. Public domain in the United States. Addresses were left out.
