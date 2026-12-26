#!/usr/bin/env python3
"""Turns a word transcript of the RAW recording into captions for the CUT video.

Input:  {"words": [{"text", "start", "end"}]} in ms (make it with tools/transcript.py)
Output: [{"text", "startMs", "endMs"}]

--keep "0-12.4,14.1-30"        the same ranges given to cut.sh. Words outside disappear, and the times of the
                               others move to the timeline of the cut video. So one transcript is enough.
--fix "next js=Next.js,d1=D1"  corrects terms. Ignores case, and a term may span several words.

Usage: captions.py <transcript.json> -o captions.json [--keep ...] [--fix ...]
"""
import argparse
import json
import sys

PUNCT = ".,!?;:"


def parse_keep(text):
    ranges = []
    for part in text.split(","):
        a, b = part.split("-")
        ranges.append((float(a) * 1000, float(b) * 1000))
    return ranges


def remap(words, keep):
    """Keeps a word when its middle is inside a range, because transcripts are off by a few tens of ms."""
    out, offset = [], 0.0
    for a, b in keep:
        for w in words:
            if a <= (w["startMs"] + w["endMs"]) / 2 < b:
                start, end = max(w["startMs"], a), min(w["endMs"], b)
                out.append({**w, "startMs": round(start - a + offset), "endMs": round(end - a + offset)})
        offset += b - a
    return out


def fix(words, table):
    rules = [(k.strip().lower().split(), v.strip()) for k, v in table]
    out, i = [], 0
    while i < len(words):
        for key, value in rules:
            window = words[i:i + len(key)]
            if [w["text"].strip(PUNCT).lower() for w in window] == key:
                last = window[-1]["text"]
                tail = last[len(last.rstrip(PUNCT)):]
                out.append({"text": value + tail, "startMs": window[0]["startMs"], "endMs": window[-1]["endMs"]})
                i += len(key)
                break
        else:
            out.append(words[i])
            i += 1
    return out


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("input")
    ap.add_argument("-o", "--out", required=True)
    ap.add_argument("--keep")
    ap.add_argument("--fix")
    a = ap.parse_args()
    with open(a.input, encoding="utf-8") as f:
        words = [{"text": w["text"], "startMs": w["start"], "endMs": w["end"]} for w in json.load(f)["words"]]
    if a.keep:
        words = remap(words, parse_keep(a.keep))
    if a.fix:
        words = fix(words, [p.split("=", 1) for p in a.fix.split(",")])
    with open(a.out, "w", encoding="utf-8") as f:
        json.dump(words, f, ensure_ascii=False, indent=1)
    print(f"{len(words)} words -> {a.out}", file=sys.stderr)


if __name__ == "__main__":
    main()
