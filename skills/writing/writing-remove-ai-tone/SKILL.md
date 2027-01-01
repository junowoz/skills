---
name: writing-remove-ai-tone
description: "Find and remove the marks of machine-written text: padding, invented claims, stock contrasts, inflated words and stiff formatting. Works on docs, READMEs, marketing, emails, reports, store listings, commit messages, pull requests and drafts a model wrote for a client. Use it before publishing any text and when someone says 'sounds like AI', 'sounds like ChatGPT', 'generic', 'slop', 'make it human', 'less AI', 'tira a cara de IA', 'parece ChatGPT', 'deixa mais humano', 'suena a IA' or 'quita el tono de IA'. It works from the facts, never adds one, and flags claims with no source. For a screen that looks generic use design-polish-screen."
license: MIT
metadata:
  author: junowoz
  summary: "Makes a text sound like a person wrote it"
---

# Remove the AI tone

A model drifts to the most common choice. Specific facts are rare in what it learned, so it fills gaps with upbeat, important-sounding words. A tell is a decision nobody made. Find the missing decision, make it from the real facts, and keep the writer's voice.

People cannot reliably tell machine text from human text by feel. So judge each finding by what it costs the reader (time, trust, a wrong belief), never by "this sounds like AI". One word is weak evidence; several patterns together are the signal.

## The test for any sentence

Delete it when all three answers are no:

- Does it carry a fact the reader does not have yet?
- Does it let the reader do something?
- Would the reader notice if it were gone?

## How to run it

1. Collect the text in scope.
2. Run the procedure below. Write each finding as: where, which tell, the fix.
3. Fix in this order: invented content, structure, formatting, wording. Remove before you rewrite, because a rewritten empty sentence is still empty.
4. Run the checks again and report the counts before and after.

The project's own language guide wins over this skill.

## Text procedure

Work in this order. Substance first, surface second.

1. **List the claims.** Write down every fact the text asserts: who, what, when, how many, and the source. Mark a claim with no source in the input as `unsupported`, and one that the input denies as `contradicted`. Do not reword either to make it sound safer. Take it out of the text and list it in the report, because a reader of the text cannot see your flag.
2. **Note the voice.** Person (I, we, you), register, sentence length, and the nouns and verbs the product already uses. For UI strings, list the words the product already uses for each thing. Keep odd, specific details the writer chose.
3. **Scan.** Run `node scripts/scan.mjs <paths>` for the high-confidence tells, then read with the catalog in [references/text-tells.md](references/text-tells.md). Read the first and last sentence of each paragraph: openers that repeat the heading and closers that repeat the paragraph are the most common padding.
4. **Rewrite from the claims, not from the sentences.** Swapping words inside a "not X, but Y" sentence gives you another tell. Write each claim as the simplest true sentence, in the writer's voice.
5. **Never add a fact.** No new numbers, dates, names, quotes, praise or outcomes. A fact from the notes that came with the draft is not new: use it when the reader needs it. If the text needs a fact you do not have, leave a visible gap such as `[photo of the gutter missing]` and list it.
6. **Diff the claim list.** Same facts, names, numbers and real hedges as before. A claim you removed or flagged goes in the report.
7. **Check the rewrite for new tells.** Rewrites tend to add triads, dashes and a neat closing line. Remove them.

A worked example. Input, a drafted job report:

> `Our dedicated team went above and beyond to deliver a spotless result. It's not just cleaning, it's peace of mind. All 12 windows were cleaned and the client was thrilled.`

Claims: 12 windows cleaned (from the crew's note). "Spotless" and "the client was thrilled" have no source, so they are `unsupported`. "Above and beyond" and "peace of mind" carry no fact. Output:

> `The crew cleaned all 12 windows.`

Report: removed two claims with no source (spotless result, client reaction) and added nothing. Ask the crew whether the client said anything they want included. Do not add a line about photos unless the input shows photos.

Surface notes:

- Formatting: no emoji in headings, bullets or buttons; bold only labels, not phrases inside sentences; no bold label opening every bullet; no headings over a three-paragraph text, table for two facts or list of unrelated items; sentence case where the product uses it; zero exclamation marks outside a real celebration; em dashes counted, not habitual. The rows are in [references/text-tells.md](references/text-tells.md) (sections D and G).
- Commit messages and pull requests: imperative subject under about 72 characters, then why the change was made. No preamble, no file-by-file list the diff already shows, no emoji, no AI attribution where the repo forbids it.
- Docs and reports: state the thing, the command and the expected result. Use the repo's exact status words. Cut overview sections that repeat the title.
- UI strings: `writing-write-interface-copy` owns them. Here, cut emoji flourishes, routine exclamation marks and greetings that add no information. Do not explain the interface inside the interface: if a screen needs a paragraph to be understood, change the screen. A heading names the content; a subtitle stays only if it adds a fact.
- Drafts a model writes for a client: build only from what the crew said, the photos and the tags. No praise, no filler, no invented measurements or dates. Show gaps as plain questions. Keep the trade's own words.

## Documents, PDFs and emails

- A document opens with what it is, for whom and the date. No decorative cover page, no "Executive summary" over a one-page text.
- One type scale, real margins, tables with aligned numbers, page breaks that do not split a row or leave a heading alone at the bottom.
- An email has one purpose and one action. No hero image, no "We're excited to announce", no three-column footer of links. Plain text reads as a person.
- Generated summaries state their source and their limits. They never present a guess as a finding.

## Review output

Report findings in one table, substance first, then surface. One row per root cause, listing every location.

| Severity | Kind | Location | Tell | Before | After |
| --- | --- | --- | --- | --- | --- |

- `HIGH`: an invented or unsupported fact, fake data or proof, or a rewrite that changed meaning.
- `MEDIUM`: a cluster of tells that costs the reader time or trust, such as a padded opener and closer on every section.
- `LOW`: a single surface tell.

`Location` is `path:line`. After the table add three short lines: claims flagged `unsupported` (with what is missing), what you kept on purpose and why, and a verdict: `Fix substance`, `Fix surface` or `Clean`. If you edited the text, add the claim-list diff. Also give the counts before and after for each check, one before and after example per group, and the rules worth adding to the project's language document so the slop does not return. For a text of under about 300 words, give the new text, the claims you removed and the questions, and leave out the table: a report longer than the text is padding too. With nothing to report, write "No slop findings" and say what you checked.

## Do not flag

- Quotations, titles, proper names, code, and text that discusses a phrase.
- Text written before 30 November 2022, when ChatGPT launched.
- Correct grammar, a formal register, plain or bland prose, or a transition word on its own.
- One dash, one triad or one contrast. Patterns need several together.
- Literal uses of watch words: "landscape" in landscaping, "robust" in engineering, "key" in a key/value store, "journey" where the product has one.
- Short fragments in UI: step labels, buttons and status lines are meant to be short.
- A deliberate brand voice, unless it creates inconsistency, ambiguity or the wrong tone for the stakes. Check the brand guide before removing emoji or phrases it defines.
- Legal, compliance and safety text. Do not paraphrase it.
- Curly quotes or Unicode arrows alone. Editors insert them.
- Normal greetings and "let me know" in a human email.
- Passive voice where the actor is unknown or irrelevant ("The photo was uploaded at 14:02"), and adverbs that carry meaning. Absolute bans over-correct.

## Files

- [references/text-tells.md](references/text-tells.md): 46 tells, each with an example and the fix.
- [references/detect.md](references/detect.md): search commands and the review checklist.
- [examples/before-after.md](examples/before-after.md): a README intro, a client report and a pull request, before and after.
- `scripts/scan.mjs`: `node scripts/scan.mjs [--strict] [--json] [--tests] <paths>` prints `file:line` for the high-confidence tells. It reads fixed phrases only, so exclamation marks, title case, triads and vague words are yours to find. It edits nothing and exits 0, or 1 with `--strict` when it finds something. Add `ai-tone-ignore` to a line to silence it.

## Sources

Patterns and examples are written in our own words. These sources gave ideas.

- Wikipedia, Signs of AI writing: https://en.wikipedia.org/wiki/Wikipedia:Signs_of_AI_writing
- tropes.fyi: https://tropes.fyi
- blader/humanizer: https://github.com/blader/humanizer
- hardikpandya/stop-slop: https://github.com/hardikpandya/stop-slop
- kmaida/deslop-skills: https://github.com/kmaida/deslop-skills
- George Orwell, Politics and the English Language: https://www.orwell.ru/library/essays/politics/english/e_polit
- Apple HIG, Writing: https://developer.apple.com/design/human-interface-guidelines/writing
- Federal plain language guidance: https://digital.gov/guides/plain-language/writing
- mocasus/unprompted: https://github.com/mocasus/unprompted
