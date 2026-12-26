#!/usr/bin/env python3
"""Builds the narration track of an animated video from a recorded voice and its word-level transcript.

Reads <project>/cuts.json:
  {
    "audio": "raw/voice.wav",             # any file ffmpeg can read
    "transcript": "raw/transcript.json",  # {"words": [{"text", "start", "end"}]} in ms (see tools/transcript.py)
    "segments": [[0, 31], [113, 127, 400]],  # inclusive word-index ranges in playback order;
                                             # optional third value = pause before it in ms
    "pause_ms": 260,                      # silence between segments
    "max_gap_ms": 220,                    # longer pauses inside a segment are shortened to this
    "tempo": 1.0,                         # pitch-preserving speed (1.0 = untouched)
    "lufs": -14,
    "fix": {"Next": "Next.js"}            # caption corrections, whole word, case-sensitive
  }

Writes <project>/work/narration.wav and <project>/narration.json:
  {"duration": s, "words": [{"i", "text", "start", "end"}], "segments": [{"start", "end", "words": [i0, i1]}]}
Times are seconds on the narration timeline, so scenes and captions can anchor to words.

Usage: narrate.py <project-dir>
"""
import json
import subprocess
import sys
import tempfile
from pathlib import Path

import numpy as np

RATE = 48000
FRAME_MS = 10
EDGE_PRE_MS = 60     # air kept before the real onset of a run
EDGE_POST_MS = 110   # air kept after the real end of a run (soft consonant tails)
SEARCH_MS = 420      # speech-to-text word times drift up to about 0.4 s, so cuts are searched around them
SPEECH_DB = -42      # frames louder than this count as voice
FADE_MS = 12


def load_audio(path: Path) -> np.ndarray:
    raw = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", str(path), "-vn", "-ac", "1", "-ar", str(RATE), "-f", "f32le", "-"],
        check=True, capture_output=True,
    ).stdout
    return np.frombuffer(raw, dtype=np.float32).copy()


def fade(piece: np.ndarray) -> np.ndarray:
    n = min(int(RATE * FADE_MS / 1000), len(piece) // 2)
    if n:
        ramp = np.linspace(0, 1, n, dtype=np.float32)
        piece[:n] *= ramp
        piece[-n:] *= ramp[::-1]
    return piece


class Envelope:
    """Loudness per 10 ms frame, used to put cuts in real silence instead of trusting transcript edges."""

    def __init__(self, audio: np.ndarray):
        n = int(RATE * FRAME_MS / 1000)
        frames = audio[: len(audio) // n * n].reshape(-1, n)
        self.db = 20 * np.log10(np.sqrt(np.mean(frames ** 2, axis=1)) + 1e-9)

    def _idx(self, ms: float) -> int:
        return int(np.clip(ms / FRAME_MS, 0, len(self.db) - 1))

    def quietest(self, lo: float, hi: float) -> float:
        a, b = self._idx(lo), self._idx(hi)
        return (a + int(np.argmin(self.db[a:b + 1]))) * FRAME_MS if b > a else lo

    def onset_after(self, ms: float, limit: float) -> float:
        a, b = self._idx(ms), self._idx(limit)
        loud = np.nonzero(self.db[a:b + 1] > SPEECH_DB)[0]
        return (a + loud[0]) * FRAME_MS if len(loud) else ms

    def offset_before(self, ms: float, limit: float) -> float:
        a, b = self._idx(limit), self._idx(ms)
        loud = np.nonzero(self.db[a:b + 1] > SPEECH_DB)[0]
        return (a + loud[-1] + 1) * FRAME_MS if len(loud) else ms


def run_bounds(env: Envelope, words, a: int, b: int) -> tuple[float, float, float, float]:
    """Returns (cut_in, onset, offset, cut_out) in ms for the run of words a..b."""
    first, last = words[a], words[b]
    lo = max(first["start"] - SEARCH_MS, words[a - 1]["start"] + 80 if a > 0 else 0)
    quiet_in = env.quietest(lo, first["start"] + 120)
    hi = min(last["end"] + SEARCH_MS, words[b + 1]["end"] - 80 if b + 1 < len(words) else 1e12)
    quiet_out = env.quietest(last["end"] - 150, hi)
    onset = env.onset_after(quiet_in, quiet_out)
    offset = env.offset_before(quiet_out, onset)
    return max(quiet_in, onset - EDGE_PRE_MS), onset, offset, min(quiet_out, offset + EDGE_POST_MS)


def runs_in_segment(words, i0, i1, max_gap):
    """Splits a segment into runs of words whose inner pauses are short enough to keep as recorded."""
    runs, start = [], i0
    for i in range(i0, i1):
        if words[i + 1]["start"] - words[i]["end"] > max_gap:
            runs.append((start, i))
            start = i + 1
    runs.append((start, i1))
    return runs


def main() -> None:
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    project = Path(sys.argv[1]).resolve()
    cfg = json.loads((project / "cuts.json").read_text(encoding="utf-8"))
    words = json.loads((project / cfg["transcript"]).read_text(encoding="utf-8"))["words"]
    audio = load_audio(project / cfg["audio"])
    env = Envelope(audio)
    pause = cfg.get("pause_ms", 260)
    max_gap = cfg.get("max_gap_ms", 220)
    fixes = cfg.get("fix", {})

    pieces, out_words, out_segments = [], [], []
    cursor = 0.0  # ms on the new timeline

    for s_index, seg in enumerate(cfg["segments"]):
        i0, i1 = seg[0], seg[1]
        if not 0 <= i0 <= i1 < len(words):
            sys.exit(f"segment {seg} is outside the transcript (0 to {len(words) - 1})")
        if s_index:
            gap = seg[2] if len(seg) > 2 else pause
            pieces.append(np.zeros(int(RATE * gap / 1000), dtype=np.float32))
            cursor += gap
        seg_start = cursor
        for r_index, (a, b) in enumerate(runs_in_segment(words, i0, i1, max_gap)):
            if r_index:
                pieces.append(np.zeros(int(RATE * max_gap / 1000), dtype=np.float32))
                cursor += max_gap
            t0, onset, offset, t1 = run_bounds(env, words, a, b)
            piece = audio[int(t0 * RATE / 1000):int(t1 * RATE / 1000)]
            pieces.append(fade(piece.copy()))
            # Word times are stretched so the run's first and last word sit on the measured voice edges.
            src0, src1 = words[a]["start"], words[b]["end"]
            k = (offset - onset) / (src1 - src0) if src1 > src0 else 1.0
            for i in range(a, b + 1):
                value = words[i]["text"]
                core = value.strip(".,;:¿?¡!")
                if core in fixes:
                    value = value.replace(core, fixes[core])
                start = onset + (words[i]["start"] - src0) * k
                end = onset + (words[i]["end"] - src0) * k
                out_words.append({"i": i, "text": value, "start": (cursor + start - t0) / 1000,
                                  "end": (cursor + end - t0) / 1000})
            cursor += t1 - t0
        out_segments.append({"start": seg_start / 1000, "end": cursor / 1000, "words": [i0, i1]})

    track = np.concatenate(pieces)
    tempo = cfg.get("tempo", 1.0)
    work = project / "work"
    work.mkdir(exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        raw = Path(tmp) / "raw.f32"
        raw.write_bytes(track.astype(np.float32).tobytes())
        filters = ["highpass=f=70"]
        if abs(tempo - 1.0) > 1e-3:
            filters.append(f"atempo={tempo}")
        filters.append(f"loudnorm=I={cfg.get('lufs', -14)}:TP=-1.5:LRA=11")
        subprocess.run(
            ["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(RATE), "-ac", "1", "-i", str(raw),
             "-af", ",".join(filters), "-ar", str(RATE), str(work / "narration.wav")],
            check=True,
        )

    scale = 1 / tempo
    for item in out_words + out_segments:
        item["start"] = round(item["start"] * scale, 3)
        item["end"] = round(item["end"] * scale, 3)
    duration = round(len(track) / RATE * scale, 3)
    (project / "narration.json").write_text(
        json.dumps({"duration": duration, "words": out_words, "segments": out_segments}, ensure_ascii=False, indent=1),
        encoding="utf-8",
    )
    print(f"narration: {duration:.2f}s, {len(out_words)} words, {len(out_segments)} segments -> work/narration.wav")
    for n, s in enumerate(out_segments):
        first = next(w for w in out_words if w["i"] == s["words"][0])
        print(f"  {n:2d}  {s['start']:6.2f}-{s['end']:6.2f}  {first['text']} …")


if __name__ == "__main__":
    main()
