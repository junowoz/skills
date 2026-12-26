#!/usr/bin/env python3
"""Renders a production's scenes in parallel, cuts each to its exact slice of the narration, joins them and
adds the voice.

    render.py <project-dir> [--quality draft|final|final60] [--only S03,S05] [--jobs 4]

Output: <project>/out/<project-name>.mp4 (final qualities) or <project>/work/preview.mp4 (draft).
With --only, just those scenes are rendered; the join uses the latest render of every scene.
Run it with the kit's own Python (.venv/bin/python), because it imports the engine.
"""
import argparse
import importlib.util
import json
import os
import subprocess
import sys
import time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

KIT = Path(__file__).resolve().parent.parent
QUALITY_FPS = {"draft": 30, "final": 30, "final60": 60}


def load_production(project: Path):
    sys.path.insert(0, str(KIT))
    spec = importlib.util.spec_from_file_location("scenes", project / "scenes.py")
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    ctx = module.ctx
    ctx.scenes = module.SCENES
    return ctx


def render_scene(project: Path, name: str, quality: str, media: Path) -> tuple[str, float, str]:
    env = dict(os.environ, ANIM_QUALITY=quality, PYTHONPATH=str(KIT), PYTHONWARNINGS="ignore")
    if quality == "draft":
        env.setdefault("ANIM_CRF", "18")
        env.setdefault("ANIM_PRESET", "veryfast")
    started = time.time()
    proc = subprocess.run(
        [sys.executable, "-m", "manim", "render", str(project / "scenes.py"), name,
         "--media_dir", str(media / name), "-o", name, "--disable_caching", "--progress_bar", "none", "-v", "WARNING"],
        env=env, capture_output=True, text=True, cwd=project, timeout=1800,
    )
    log = (proc.stdout + proc.stderr).strip()
    if proc.returncode != 0:
        raise RuntimeError(f"{name} failed:\n{log[-3000:]}")
    return name, time.time() - started, log


def find_clip(media: Path, name: str) -> Path:
    # each scene has its own media dir: Manim's text and SVG caches race when processes share one
    clips = sorted((media / name).glob(f"videos/scenes/*/{name}.mp4"), key=lambda p: p.stat().st_mtime)
    if not clips:
        raise FileNotFoundError(f"no render for {name} in {media}")
    return clips[-1]


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("project")
    ap.add_argument("--quality", default="draft", choices=list(QUALITY_FPS))
    ap.add_argument("--only")
    ap.add_argument("--jobs", type=int, default=4)
    ap.add_argument("--no-join", action="store_true")
    args = ap.parse_args()

    project = Path(args.project).resolve()
    os.environ["ANIM_QUALITY"] = args.quality
    ctx = load_production(project)
    names = [cls.__name__ for cls in ctx.scenes]
    todo = args.only.split(",") if args.only else names
    unknown = [n for n in todo if n not in names]
    if unknown:
        sys.exit(f"unknown scene(s): {', '.join(unknown)}. SCENES has: {', '.join(names)}")
    media = project / "work" / "media" / args.quality

    print(f"rendering {len(todo)} scene(s) at {args.quality} with {args.jobs} jobs")
    failed = False
    with ThreadPoolExecutor(max_workers=args.jobs) as pool:
        for f in [pool.submit(render_scene, project, n, args.quality, media) for n in todo]:
            try:
                name, secs, log = f.result()
                warn = [ln for ln in log.splitlines() if "WARNING" in ln or "Error" in ln]
                print(f"  {name:28s} {secs:6.1f}s" + (f"  ({len(warn)} warnings)" if warn else ""))
            except (RuntimeError, subprocess.TimeoutExpired) as e:
                failed = True
                print(e)
    if failed:
        sys.exit(1)
    if args.no_join:
        return

    fps = QUALITY_FPS[args.quality]
    inputs, chains = [], []
    total = 0.0
    for k, cls in enumerate(ctx.scenes):
        t0, t1 = ctx.bounds(cls)
        frames = round(t1 * fps) - round(t0 * fps)  # frame-exact against the global clock
        total += frames / fps
        inputs += ["-i", str(find_clip(media, cls.__name__))]
        chains.append(f"[{k}:v]fps={fps},tpad=stop_mode=clone:stop_duration=3,trim=end_frame={frames},"
                      f"setpts=PTS-STARTPTS[v{k}]")
    n = len(ctx.scenes)
    graph = ";".join(chains) + ";" + "".join(f"[v{k}]" for k in range(n)) + f"concat=n={n}:v=1:a=0[v]"
    final = args.quality != "draft"
    out = project / "out" / f"{project.name}.mp4" if final else project / "work" / "preview.mp4"
    out.parent.mkdir(exist_ok=True)
    subprocess.run(
        ["ffmpeg", "-v", "error", "-y", *inputs, "-i", str(project / "work" / "narration.wav"), "-filter_complex",
         graph + f";[{n}:a]apad[a]", "-map", "[v]", "-map", "[a]", "-t", f"{total:.3f}",
         "-c:v", "libx264", "-crf", "14" if final else "20", "-preset", "slow" if final else "veryfast",
         "-tune", "animation", "-pix_fmt", "yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709",
         "-color_trc", "bt709", "-r", str(fps), "-c:a", "aac", "-b:a", "192k", "-ar", "48000",
         "-movflags", "+faststart", str(out)],
        check=True,
    )
    meta = json.loads(subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration,size", "-of", "json", str(out)],
        capture_output=True, text=True, check=True).stdout)["format"]
    print(f"-> {out}  {float(meta['duration']):.2f}s  {int(meta['size']) / 1e6:.1f} MB")


if __name__ == "__main__":
    main()
