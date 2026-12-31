# Drafts in other detectors

Three texts were made on 31 December 2026 from the example notes on the Write page and pasted unchanged into the detectors. They were written by a larger AI chatbot, not the app's free service, with the prompt that "Copy the prompt" gives. The free service had reached its daily limit.

The share of AI each detector reported (lower is better, the aim was 20% at most):

| Text                    |                                          QuillBot |                                         Paperpal |                                        Winston AI | Tellmark |
| ----------------------- | ------------------------------------------------: | -----------------------------------------------: | ------------------------------------------------: | -------: |
| Email, 108 words        |         [0%](images/detectors/quillbot-email.jpg) |        [0%](images/detectors/paperpal-email.jpg) |        [100%](images/detectors/winston-email.jpg) |      83% |
| Cover letter, 123 words | [13%](images/detectors/quillbot-cover-letter.jpg) | [0%](images/detectors/paperpal-cover-letter.jpg) | [100%](images/detectors/winston-cover-letter.jpg) |       3% |
| Essay, 287 words        |                             not tested, see below |        [0%](images/detectors/paperpal-essay.jpg) |        [100%](images/detectors/winston-essay.jpg) |       3% |

- **QuillBot and Paperpal** passed every text they checked. QuillBot's free checks for the day ran out before the essay.
- **Winston AI** called all three fully AI. It did the same with every AI-assisted text we gave it, so no prompt here gets past it.
- **Tellmark** often misjudges short emails, by people too. See [detection.md](detection.md).

## The free writing service

The model behind the "Write it" button is smaller, and its drafts vary more. Tests of drafts made while the prompt was still changing:

| Draft                        | QuillBot | Paperpal | Winston AI |
| ---------------------------- | -------: | -------: | ---------: |
| Email                        |       6% |       0% |       100% |
| Cover letter, first version  |      24% |        - |          - |
| Cover letter, second version |      59% |      50% |          - |

Those cover letters came from short notes, and the parts marked as AI were mostly filler the model had added. The prompt now forbids that and the example notes give more real detail. Drafts made by the free service with the final prompt have not been tested in these detectors yet.

What helps most is giving real details in the notes and editing the draft yourself. A low score is not proof that a person wrote the text, and rules about AI help still apply.
