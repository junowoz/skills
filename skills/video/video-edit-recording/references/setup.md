# Setup

```sh
cp -R <skill folder>/kit ~/edit-kit && cd ~/edit-kit
mv gitignore.txt .gitignore
chmod +x tools/*.sh
(cd studio && npm install)
tools/doctor.sh
```

Needs ffmpeg, Python 3 and Node 20 or newer (Mac: `brew install ffmpeg python node`).

| Tool | Does |
|---|---|
| `tools/new.sh <slug> [video]` | Makes the project folder and copies the recording |
| `tools/prep.sh <project> <file>` | 30 fps copy, list of silences. Cuts nothing |
| `tools/transcript.py <in> -o <out>` | Reads Whisper, AssemblyAI, OpenAI and similar exports |
| `tools/cut.sh <project> "<ranges>"` | Joins the approved parts, -14 LUFS |
| `tools/captions.py` | Captions on the timeline of the cut, with corrections |
| `tools/render.sh <project> [scale]` | Final video. Scale 2 gives 2160 x 3840 |
| `tools/cover.sh <project> [second]` | Cover image |
| `tools/sheet.py <video> <times…>` | Contact sheet |

**Transcript.** Any tool that returns a time for every word works. Whisper runs on your computer, so the recording stays there. An online service receives the voice: ask first.

**License of Remotion.** Free for individuals and for companies of up to three people. Larger companies need a paid license (https://www.remotion.dev/license, check the current terms).

**Another font.** In `studio/`, install its `@fontsource` package and change the two lines in `src/font.ts`. The font comes with the project, so a render needs no network.

**The browser cannot be downloaded.** Set `REMOTION_BROWSER` to a Chrome headless shell on the machine.
