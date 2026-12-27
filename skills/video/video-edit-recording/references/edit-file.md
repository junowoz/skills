# `edit.json`

Paths are relative to the project. Everything that changes between videos is here, so the code stays the same.

```json
{
  "videoSrc": "work/cut.mp4",
  "durationInSeconds": 48.2,
  "title": "I deleted\nhalf my tests",
  "titleUntilSec": 4,
  "accentColor": "#FFD24A",
  "captions": "work/captions.json",
  "captionBottomPx": 640,
  "wordsPerGroup": 3,
  "inserts": [
    { "src": "assets/report.png", "startSec": 12.4, "endSec": 15.1, "position": "full", "fit": "contain" }
  ]
}
```

| Field | Meaning |
|---|---|
| `durationInSeconds` | The length `cut.sh` printed |
| `title` | `\n` breaks the line. At most 2 lines |
| `titleUntilSec` | Leave it out to keep the title for the whole video |
| `accentColor` | The current word. 4.5:1 or more against dark footage |
| `captionBottomPx` | Distance from the bottom. Set it once for each framing: between chin and chest |
| `wordsPerGroup` | 1 to 3. Fewer for fast speech |
| `inserts[].position` | `full` for a screen or document that people must read: it covers the person for its sentence. `bottom` is a strip 220 px high, for a logo or one line. `left` and `right` sit beside the person |
| `inserts[].fit` | `contain` when the image must be read whole, `cover` for a photo |

Times are on the cut video and not on the recording. If the cut changes, make the captions again with the new ranges and check each insert.
