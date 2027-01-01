---
name: video-animate-explainer
description: "Make a video from scratch with animation: an idea, a script, a voice recording or an older video becomes a narrated, fully animated video with charts, formulas, diagrams, moving type and word-by-word captions. Use it when someone says 'make an animated video', 'animate this idea', 'explainer', 'motion graphics', 'animate this voiceover', 'faz um vídeo animado', 'anima essa ideia', 'transforma esse áudio em vídeo', 'reel animado' or 'haz un video animado'. For footage of a person talking use video-edit-recording. For motion inside an app or website use motion-animate-ui."
license: MIT
metadata:
  author: junowoz
  summary: "Makes an animated video that explains an idea"
---

# Animate an explainer

The output is a finished video in which every picture is drawn and moves with the voice. The kit in `kit/` does the mechanical part: it cuts the voice, gives each word a time, renders scenes in parallel and joins them. Your part is the idea of each scene.

Default: vertical, 1080 x 1920, 30 or 60 fps.

## Choose the tool first

| The video needs | Use | Why |
|---|---|---|
| Ideas, charts, formulas, diagrams, a voice | The kit here (Manim in Python) | Every line is code, so a word can drive a movement |
| A real product shown in 3D or in a device frame | A product-shot tool, such as `stageshow`, then join the clips | Drawing a real interface again makes it wrong |
| HTML and CSS you already have, moving | A page renderer such as Remotion | The design exists; do not rebuild it |
| A person on camera | `video-edit-recording` | Different work: cuts, not drawings |

## Before you start

You need three things. Ask for what is missing in one message.

1. **The one idea**: what the viewer understands at the end, in one sentence.
2. **The voice**: a recording, or permission to use a synthetic voice for a draft. Never clone a voice without its owner's yes.
3. **The brand**: colors, fonts, logo. Take them from the project's design system if there is one. With no brand, the neutral one in `kit/brands/example` works.

Every number, quote and name in the video comes from the person or from a source you read, and goes into `brief.md` with that source. *Why:* a video is hard to correct after it is posted. A curve that only illustrates has no axis values, so nobody reads it as data.

## The process

1. **Set up** once: copy `kit/` out of the skill, then follow `references/setup.md`.
2. **Create the project**: `tools/new.sh <brand> <slug> <voice-file>`. Fill in `brief.md`.
3. **Transcribe** with a tool that gives a time for every word, then `tools/transcript.py <file> -o projects/<p>/raw/transcript.json`.
4. **Cut the voice by word**: write the ranges to keep in `cuts.json`, then `tools/narrate.py projects/<p>`. Remove retakes and dead pauses; keep a breath of 200 to 300 ms between sentences, because speech with no pauses sounds edited.
5. **Storyboard** in `storyboard.md`: one row for each scene, one idea for each row. **Show it and wait for approval.** A changed row costs a minute here and an hour after drawing.
6. **Draw** the scenes in `scenes.py` (`references/scenes.md`).
7. **Render a draft**: `.venv/bin/python tools/render.py projects/<p>`. Make a contact sheet at the start, middle and end of each scene: `tools/sheet.py <video> 0 1.5 3 …`. Look at the images. A render that finished is not a picture that works.
8. **Fix**, rendering only what changed: `--only S03`.
9. **Final**: `--quality final60`. Watch it once with sound and once without, on a phone.

## Rules for the picture

**One idea for each scene.** If a scene needs two sentences to describe, split it.
- Bad: a formula, a chart and three labels appear together while the voice explains the first.
- Good: the chart draws itself; the formula comes when the voice names it.

**Show the case before the formula.** People keep a formula when it names something they already saw.
- Bad: opens on `x̄ = Σx / n`.
- Good: five bars level out to one height, then the formula labels that height.

**Frame 0 is the cover.** Title and picture are complete on the first frame, because feeds show it as the thumbnail. Never fade in from black.

**Transform, do not replace.** The point that was in the chart becomes the point in the next picture. Continuity tells the viewer it is the same thing; a cut to a new drawing makes them start again.

**Movement follows the word.** A thing moves about 0.1 s before its word, and holds still while it is explained. If everything moves, the eye has no place to rest.

**One accent.** The accent color marks the one thing to look at. When it moves to another object, the first one goes quiet.

**Type is large and short.** At most 6 words on screen besides captions. A phone shows the video at a third of its size.

**Ease.** Things enter with ease-out and move with ease-in-out. 0.4 to 1.2 s for most moves; longer only when the change is the content. These are video times. In an interface the ceiling is 300 ms (`motion-animate-ui`), because there the person is waiting.

**Safe areas.** Text stays 72 px from the sides, 260 px from the top and 420 px from the bottom, because apps cover those parts with their buttons. Positions: `references/layout.md`.

More on scripts and scenes: `references/storytelling.md`.

## Before you deliver

- [ ] Someone who did not make it can say the one idea after one view.
- [ ] It makes sense without sound, and the captions match the words.
- [ ] Frame 0 works as a cover.
- [ ] Contact sheet: nothing overlaps, no text is cut, all of it inside the safe area.
- [ ] Every number is in `brief.md` with its source.
- [ ] Music, fonts and images have a license that allows the use, with credit where it asks.
- [ ] Loudness is about -14 LUFS (`narrate.py` sets it).

Deliver the file, the length, and what you decided without asking. Never post it: publishing is the person's step.

## Files

- `references/setup.md`: install on Mac and Linux, brand, fonts, common errors.
- `references/scenes.md`: how to write a scene, with working code.
- `references/layout.md`: coordinates, sizes, safe areas.
- `references/storytelling.md`: hook, order, pace, what to cut.
- `examples/mean.md`: one video from brief to scene code.
- `kit/`: engine, tools, templates and a neutral brand.
