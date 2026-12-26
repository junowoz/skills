# Text tells

Forty-six patterns that make prose read as machine-made, grouped by kind. Each row has a short example and the fix. The examples are invented for this file.

Read them as patterns. One instance is normal writing; flag a tell when it repeats, clusters with others, or costs the reader something. Run the substance check (section F) on every paragraph, because it catches what the word lists miss.

## A. Structure and rhythm

| # | Tell | Example | Fix |
| --- | --- | --- | --- |
| 1 | Contrast nobody drew ("not X, it's Y") | `This isn't a camera app. It's a record of the job.` | State the second half: `The app keeps a dated record of each job.` |
| 2 | Stacked denials ("Not X. Not Y. Just Z.") | `No forms. No logins. Just photos.` | State Z and why it matters: `Crews add photos without filling in a form.` |
| 3 | Reflex triads | `fast, simple, and reliable` | List what is true. Two or four items are fine. Keep three only when there are exactly three things |
| 4 | Fragments as paragraphs | `Snap. Tag. Send.` in a marketing paragraph | One sentence with a verb and a reason. Fragments stay fine in steppers and buttons |
| 5 | Pull-quote closer | A paragraph ending `Proof, not promises.` | End on the last fact |
| 6 | Question then answer | `The result? Fewer callbacks.` | Write the statement: `Clients called back less often.` and give the number if you have it |
| 7 | Staged run-up | `Here's the thing:` | Delete the run-up, keep the point |
| 8 | Same opening, sentence after sentence | Three sentences starting `It lets you` | Merge them into one list, or vary the subject |
| 9 | Shallow "-ing" tail | `..., ensuring a smooth handover.` | Cut the tail, or turn it into a real clause with a fact |
| 10 | False range | `from first visit to final invoice` | Name the actual items the product covers |
| 11 | Dash as the all-purpose joint | A dash in nearly every sentence | Comma, colon, period or parentheses. Keep a dash where it carries meaning; about one per 300 words in prose is plenty |
| 12 | Stacked hedges | `This may potentially help in some cases.` | Say it once at the confidence you have: `This helps when the crew works offline.` Say what you do not know in one plain sentence |

## B. Openings, endings and signposts

| # | Tell | Example | Fix |
| --- | --- | --- | --- |
| 13 | Preamble | `In this section we will look at uploads.` | Start with the answer, the change or the decision |
| 14 | Counting the points | `Three reasons this works:` | Drop the count; give the list |
| 15 | Signposted ending | `In summary, ...` closing a short doc | Stop after the last useful fact. A long doc may open with a summary |
| 16 | Problems waved away | `Despite these challenges, the future looks bright.` | Name the real problem and the next step, with an owner or date if known |
| 17 | The same point at every level | Heading, first sentence and last sentence all say the same thing | Say it once, where the reader needs it |
| 18 | Loop back to the opening image | Ending on the metaphor the intro used | End after the answer |
| 19 | Writing about the writing | `This report explains the billing flow.` | Delete it and explain the billing flow |
| 20 | Point buried under its evidence | Three paragraphs of context, then the claim | Claim first, then the one piece of evidence that matters |
| 21 | Chat residue | `Certainly!`, `Great question`, `Let's dive in`, `Feel free to`, `I hope this helps`, `As an AI`, cut-off disclaimers | Delete. The reader is not the person who asked |

## C. Vocabulary and tone

| # | Tell | Example | Fix |
| --- | --- | --- | --- |
| 22 | Words that cluster in model output | `delve`, `tapestry`, `pivotal`, `underscore`, `showcase`, `foster`, `leverage`, `multifaceted`, `serves as` for "is" | The plain word (`is`, `has`, `use`) or the specific noun. These lists change with each model release, so trust clusters over single words. As a floor, more than two such words per 500 words is a pattern. Also `boasts`, `features`, `offers`, `stands as` for plain facts |
| 23 | Inflated significance | `marks a pivotal moment for field service` | What happened, when, and one measured effect |
| 24 | Sales words | `seamless`, `powerful`, `supercharge`, `unlock`, `effortless` | Name the capability or the number, or cut |
| 25 | Unnamed authority | `Experts agree`, `many users report` | Name the source and date, or remove the claim |
| 26 | Vague connection | `reflects a growing recognition of how teams work` | Say what connects to what, with one fact |
| 27 | Fake precision | `10,000+ crews`, a quote from a named persona, `studies show` | A real figure with its source, or no figure. This is a data-honesty problem |
| 28 | Coined concept labels | `the documentation gap paradox` | Describe the thing in a plain clause |
| 29 | Synonym cycling | dashboard, console, hub and panel for one screen | Repeat the one noun the product uses |
| 30 | Teacher voice | `Let's break this down`, `Think of it as`, `Imagine a world where` | Explain once, directly |
| 31 | Put-on candour or a false "we" | `Honestly, we struggled with this too.` from a product page | Write as the author or product really is |
| 32 | Empty intensifiers | `truly`, `genuinely`, `deeply`, `at its core`, `simply` | Delete, or give the fact that earns the emphasis |
| 33 | Office jargon | `lean into`, `unpack`, `circle back`, `navigate challenges` | The plain verb |
| 34 | Worn figures and long words | `at the end of the day`, `utilize`, `facilitate` | The short word. Cut a word when you can. Prefer active voice unless the actor is unknown |

## D. Formatting

| # | Tell | Example | Fix |
| --- | --- | --- | --- |
| 35 | Title Case where the product uses sentence case | `Create Your First Project` | Sentence case, the product's own style |
| 36 | Every bullet opens with a bold label | A list where each item starts with a bolded word and a colon | Plain bullets or a short table. Bold only a term the reader scans for |
| 37 | Emoji as decoration | Emoji in headings, bullets, commit subjects, changelogs | Remove, unless the brand uses emoji on purpose |
| 38 | Typographic decoration | Unicode arrows and curly quotes sprinkled through plain text | Follow the repo's convention. Weak signal alone |
| 39 | Question headings | `Why it matters`, `What changes` | A noun heading that names the content: `Upload limits` |
| 40 | Enumeration as prose | `The first benefit ... The second benefit ...` | A list, or one sentence |
| 41 | Markdown where it will not render | `**` in an SMS, a heading in a commit body | Match the target surface |

## E. Surface notes

- Commit messages and pull requests. Tells: `This commit introduces`, bold or emoji, `comprehensive`, a paragraph that restates the diff, a list of obvious file moves. Fix: an imperative subject under about 72 characters and a short paragraph on why. Follow the repo's attribution rule.
- Docs and READMEs. Tells: an overview that repeats the title, claims with no measured status, `robust` and `seamless` describing the project itself. Fix: the thing, the command, the expected result, and the repo's exact status words.
- UI strings. Follow `writing-write-interface-copy`. Also remove `Oops`, routine exclamation marks, and greetings such as `Welcome back!` that tell the user nothing.
- Drafts a model writes for a client. Build only from the inputs (the crew's words, photos, tags). No praise, no filler, no invented times or measurements. Turn each gap into a short question: `No photo of the north gutter yet.` Keep the trade's own vocabulary.

## F. Substance check

Ask three questions of every paragraph:

1. What fact does it add?
2. Who said it, and when?
3. Could it be pasted into a document about another product unchanged?

If the answer to the third is yes, the paragraph is generic. Replace it with a specific fact or delete it. Fixing the surface tells without this check produces cleaner-sounding text that still says nothing.

## G. Further tells

| # | Tell | Example | Fix |
| --- | --- | --- | --- |
| 42 | Structure heavier than the content | Headings over a three-paragraph text; a table for two facts; a list of items that are not parallel | Plain paragraphs, or a sentence. Use a table or list only for parallel items |
| 43 | Exclamation marks in product text | `Your report is ready!` | A full stop. Allow one only for a real celebration |
| 44 | Overclaims | `production-ready`, `fully secure`, `the most accurate` | Say what was tested and what was not |
| 45 | Uniform rhythm | Every sentence the same length; every paragraph three sentences | Let the content set the length |
| 46 | Connector openers | `Additionally`, `Moreover`, `Furthermore`, `That said`, `Ultimately` | Delete, or use `and`, `but`, `so` once |
