"""Narration timeline: word times produced by tools/narrate.py (narration.json)."""
import json
import re
from dataclasses import dataclass
from pathlib import Path


def _norm(text: str) -> str:
    return re.sub(r"[^\w\-]", "", text.lower())  # \w keeps accented and non-Latin letters


@dataclass
class Word:
    i: int          # index in the source transcript (stable when the cut changes)
    text: str
    start: float    # seconds on the narration timeline
    end: float


class Narration:
    def __init__(self, path: Path):
        data = json.loads(Path(path).read_text(encoding="utf-8"))
        self.duration: float = data["duration"]
        self.words = [Word(**w) for w in data["words"]]
        self.segments = data["segments"]
        self._by_index = {w.i: w for w in self.words}

    def word(self, key: int | str, after: float = 0.0) -> Word:
        """Word by transcript index, or the first word matching `key` (case and punctuation ignored) after `after`."""
        if isinstance(key, int):
            return self._by_index[key]
        parts = [_norm(p) for p in key.split()]
        whole = "".join(parts)
        for n, w in enumerate(self.words):
            if w.start < after - 1e-6:
                continue
            if _norm(w.text) == whole:  # one token can hold several words after a caption fix
                return w
            if [_norm(x.text) for x in self.words[n:n + len(parts)]] == parts:
                return w
        raise KeyError(f"word {key!r} not found after {after:.2f}s")

    def scene_bounds(self, first_word: int, next_first_word: int | None, tail: float) -> tuple[float, float]:
        """A scene owns the time from the pause before its first word to the pause before the next scene."""
        def cut_before(i: int) -> float:
            w = self._by_index[i]
            n = self.words.index(w)
            if n == 0:
                return 0.0
            return (self.words[n - 1].end + w.start) / 2

        start = cut_before(first_word)
        end = cut_before(next_first_word) if next_first_word is not None else self.duration + tail
        return start, end
