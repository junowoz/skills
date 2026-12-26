#!/usr/bin/env python3
"""Contact sheet of a video at given times, to review frames without scrubbing.

    sheet.py <video> <t1> <t2> ... [-o sheet.jpg] [--width 360] [--cols 4]
"""
import argparse
import subprocess
import tempfile
from pathlib import Path


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("video")
    ap.add_argument("times", nargs="+", type=float)
    ap.add_argument("-o", "--out", default=None)
    ap.add_argument("--width", type=int, default=360)
    ap.add_argument("--cols", type=int, default=4)
    a = ap.parse_args()
    video = Path(a.video).resolve()
    out = Path(a.out) if a.out else video.with_name(video.stem + "-sheet.jpg")
    with tempfile.TemporaryDirectory() as tmp:
        frames = []
        for n, t in enumerate(a.times):
            f = Path(tmp) / f"{n:03d}.png"
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{t:.3f}", "-i", str(video), "-frames:v", "1",
                            "-vf", f"scale={a.width}:-2", str(f)], check=True)
            if not f.exists():
                raise SystemExit(f"no frame at {t}s: is the video shorter?")
            frames.append(f)
        if len(frames) == 1:  # xstack needs two inputs
            graph = "[0]null"
        else:
            cols = min(a.cols, len(frames))
            layout = "|".join(
                f"{'+'.join(['w0'] * (k % cols)) or '0'}_{'+'.join(['h0'] * (k // cols)) or '0'}"
                for k in range(len(frames))
            )
            graph = "".join(f"[{k}]" for k in range(len(frames)))
            graph += f"xstack=inputs={len(frames)}:layout={layout}:fill=black"
        inputs = sum((["-i", str(f)] for f in frames), [])
        subprocess.run(["ffmpeg", "-v", "error", "-y", *inputs, "-filter_complex", graph, "-frames:v", "1", str(out)],
                       check=True)
    print(out)


if __name__ == "__main__":
    main()
