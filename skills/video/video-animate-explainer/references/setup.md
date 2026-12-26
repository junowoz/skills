# Setup

Copy the kit to a folder of its own. Projects and renders are large and do not belong inside a skill.

```sh
cp -R <skill folder>/kit ~/explainer-kit && cd ~/explainer-kit
mv gitignore.txt .gitignore
chmod +x tools/*.sh
```

| Need | Mac | Debian or Ubuntu |
|---|---|---|
| ffmpeg, Node 20 or newer, uv | `brew install ffmpeg node uv` | your package manager, and the uv installer |
| Text drawing libraries | `brew install cairo pango pkg-config` | `apt install libcairo2-dev libpango1.0-dev pkg-config` |

```sh
uv sync          # Python packages (Manim) into .venv
npm install      # formulas to SVG, so LaTeX is not needed
```

## A brand

```sh
cp -R brands/example brands/acme
```

Edit `brands/acme/brand.toml`: colors by role, fonts, captions, logo. Scenes ask for roles ("accent"), never for hex values, so one file changes the whole video.

- **Fonts**: put static TTF files in `brands/acme/fonts/`, with their license file, and list them in `files`. Variable fonts can render at the wrong weight.
- **Contrast**: text on `bg` at 4.5:1 or more. Video compression and sunlight make low contrast worse.

## Errors you may see

| Message | Cause and fix |
|---|---|
| `Package pangocairo was not found` | The drawing libraries are missing (table above) |
| Text appears in another font | The family name in `brand.toml` differs from the name inside the file. `fc-scan <file>` shows it |
| `narration.json` not found | Run `tools/narrate.py` before the render |
| Words out of step with the voice | The transcript belongs to another export of the audio. Transcribe the file in `raw/` |
| Times a thousand times too long | Seconds read as milliseconds: `transcript.py --unit s` |
| Draft is slow | Lower `--jobs` when memory is short; render with `--only` |
