---
name: video-edit-recording
description: "Edit a recording of a person into a finished vertical video: choose the best take, remove mistakes and dead pauses, set the sound, add a title, word-by-word captions and only the images that prove something. Use it when someone sends a raw video or says 'edit this video', 'cut the pauses', 'add captions', 'make a reel from this recording', 'edita esse vídeo', 'corta os silêncios', 'coloca legenda', 'monta esse reel', 'edita este video' or 'ponle subtítulos'. For a video drawn from scratch use video-animate-explainer."
license: MIT
metadata:
  author: junowoz
  summary: "Turns a recording into a finished video"
---

# Edit a recording

The person and what they say are the video. Editing removes what stands between them and the viewer. Add something only when it proves a point the voice makes.

Default output: 1080 x 1920, 30 fps, MP4, -14 LUFS.

## Rules that come first

- **The original is never changed.** Work on a copy, because a take cannot be recorded again.
- **Cuts are approved before the edit.** Show what goes and why. A cut changes what a person said, and that is their decision.
- **Never change the meaning.** Do not join halves of two sentences into one the person did not say, and do not remove a "not", an "about" or a condition.
- **Never invent.** No number, quote or logo that the person did not give or that you did not read at a source.
- **Never publish.** Deliver the file. Posting is the person's step.

## The process

1. **Set up** once: copy `kit/` out of the skill (`references/setup.md`), then `tools/doctor.sh`.
2. **Create the project**: `tools/new.sh <slug> <video>`, then `tools/prep.sh <project> <file>`. It makes a 30 fps copy and lists the silences.
3. **Transcribe** the clip with a time for every word, then `tools/transcript.py`. Read all of it before you judge anything.
4. **Find the thesis**: one sentence the video leaves behind. Write it in `script.md`. Two theses are two videos.
5. **Propose the cut** as a table (below) and **stop until it is approved**.
6. **Cut**: `tools/cut.sh <project> "0-12.4,14.1-30"`. Listen to every join.
7. **Captions**: `tools/captions.py <transcript> -o <project>/work/captions.json --keep "<same ranges>" --fix "next js=Next.js"`. Read them all; tools get names and terms wrong.
8. **Write `edit.json`** (`references/edit-file.md`), then `tools/render.sh <project>`.
9. **Review**: once with sound, once without, once on a phone. Make a contact sheet with `tools/sheet.py` and look at the faces: no closed eyes on a held frame, no text over the mouth.
10. **Cover**: `tools/cover.sh <project> <second>`.

## The cut proposal

| Part | Time | Keep or cut | Why |
|---|---|---|---|
| "So, um, hi everyone…" | 0.0 to 6.2 | Cut | The idea starts at 6.2 |
| First try of the example | 21.0 to 34.5 | Cut | The second take is clearer |
| "…in most cases" | 41.2 to 42.0 | **Keep** | Without it the claim is false |

End with the length before and after, and with anything you were unsure of.

- Bad: "I removed the boring parts. New length: 48 s."
- Good: the table, "1:52 becomes 0:48", and "Not sure about 1:05 to 1:09: a good line, but off the thesis."

## Order of the edit

Do these in order. Each one hides the mistakes of the one before it.

1. **Best take.** Choose by energy and clarity, not by the fewest stumbles.
2. **Mistakes and dead pauses.** Pauses over about 0.4 s get shorter, not removed. Leave a short one before the main point, because that is where people think.
3. **Sound.** Remove hum, then set loudness to -14 LUFS. People forgive a soft image and leave with bad sound.
4. **Title and captions.**
5. **Images that prove something.** A screen, a document, the object itself.
6. **Nothing else.** No stock clips, no zoom on each sentence, no sound on each cut. They tell the viewer that the content does not hold alone.

## Title and captions

- **Title**: the hook in at most 2 lines, above the head, from frame 0. Good: "I deleted half my tests". Bad: "My thoughts on software testing".
- **Captions**: 1 to 3 words at a time, between the chin and the chest, so that the eye stays near the face. One accent color on the current word.
- They say what the voice says. Fix terms and spelling, not style.
- The title and the captions never cover the mouth, the eyes or the thing being shown.

## Images

- An image stays on screen while its sentence lasts, and at least 1.5 s.
- Show the part that matters, large. A whole desktop is unreadable on a phone.
- Blur or crop private data: emails, names, tabs, notifications, balances. Check frame by frame, because a second is enough for a screenshot.
- Use the person's own material, or work with a license that allows it (public domain, CC BY with credit). Write the source in `script.md`.

## Before you deliver

- [ ] Can someone say the thesis after one view?
- [ ] Does it hold without sound?
- [ ] Would the person say "yes, that is what I meant"?
- [ ] No click at a join; loudness about -14 LUFS.
- [ ] Captions read word by word against the voice.
- [ ] Nothing important in the top 260 px or the bottom 420 px.
- [ ] No private data on any frame.

Deliver the video, the cover, the length before and after, and open doubts.

## Files

- `references/setup.md`: install, tools, license of Remotion.
- `references/structure.md`: the shape of a 30 to 60 s video, and how to choose what stays.
- `references/edit-file.md`: every field of `edit.json`.
- `examples/one-minute.md`: one edit from transcript to `edit.json`.
- `kit/`: scripts and the Remotion composition.
