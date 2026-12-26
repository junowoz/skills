#!/usr/bin/env python3
"""Turns a word-level transcript from a common tool into {"words": [{"text", "start", "end"}]} in milliseconds.

Reads:
  - {"words": [{"text", "start", "end"}]} in ms (AssemblyAI and this kit)
  - {"words": [{"word" or "text", "start", "end"}]} in seconds (OpenAI, Deepgram-like exports)
  - {"segments": [{"words": [{"word", "start", "end"}]}]} in seconds (Whisper, WhisperX)

Usage: transcript.py <input.json> -o transcript.json [--unit ms|s]
The unit is guessed from the size of the numbers. Pass --unit when the guess is wrong.
"""
import argparse
import json
import sys


def words_of(data):
    if data.get("words"):
        return data["words"]
    return [w for s in data.get("segments", []) for w in s.get("words", [])]


def guess_unit(words):
    # Speech runs at 1 to 6 words a second, so the mean gap between starts is about 0.3 in s and 300 in ms.
    span = words[-1]["start"] - words[0]["start"]
    return "ms" if len(words) > 1 and span / (len(words) - 1) > 20 else "s"


def normalize(data, unit=None):
    # WhisperX leaves out the times of a token it could not align (numbers, often)
    words = [w for w in words_of(data) if "start" in w and "end" in w]
    if not words:
        raise SystemExit("no words with times found: export the transcript with word timestamps")
    k = 1 if (unit or guess_unit(words)) == "ms" else 1000
    return {"words": [
        {"text": (w.get("text") or w.get("word") or "").strip(), "start": round(w["start"] * k), "end": round(w["end"] * k)}
        for w in words
    ]}


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("input")
    ap.add_argument("-o", "--out", required=True)
    ap.add_argument("--unit", choices=["ms", "s"])
    a = ap.parse_args()
    with open(a.input, encoding="utf-8") as f:
        out = normalize(json.load(f), a.unit)
    with open(a.out, "w", encoding="utf-8") as f:
        json.dump(out, f, ensure_ascii=False, indent=1)
    last = out["words"][-1]["end"] / 1000
    print(f"{len(out['words'])} words, last one ends at {last:.1f}s -> {a.out}", file=sys.stderr)


if __name__ == "__main__":
    main()
