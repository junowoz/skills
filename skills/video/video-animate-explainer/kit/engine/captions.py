"""Word-by-word captions driven by the narration clock.

Lines are short (one line, about 24 characters), break at punctuation and pauses, and sit in the caption
band, which no visual may enter. The word being spoken takes the brand's active color; words already
spoken use the text color; words still to come are dimmed.
"""
from dataclasses import dataclass

import numpy as np
from manim import DOWN, UP, Text, VGroup

from .brand import Brand
from .canvas import CAPTION_Y, CONTENT_W, px
from .kit import font_size_for_cap
from .narration import Narration, Word

MAX_CHARS = 24
BREAK_GAP = 0.32     # a pause this long starts a new line
LEAD = 0.06          # a line appears slightly before its first word
LINGER = 0.45        # how long the last line stays after its last word
FADE = 0.12
RISE = px(10)
CAP_PX = 50          # cap height of caption text, in master pixels
WEIGHT = "SEMIBOLD"


@dataclass
class Line:
    words: list[Word]
    start: float
    end: float
    joined_prev: bool = False  # follows another line with no gap: swap instantly, no fade
    joined_next: bool = False


def chunk(words: list[Word]) -> list[Line]:
    lines, current = [], []
    for n, w in enumerate(words):
        candidate = " ".join(x.text for x in current + [w])
        if current and len(candidate) > MAX_CHARS:
            lines.append(current)
            current = []
        current.append(w)
        nxt = words[n + 1] if n + 1 < len(words) else None
        ends_clause = w.text[-1:] in tuple(".,;:?!")
        long_pause = nxt is not None and nxt.start - w.end > BREAK_GAP
        if ends_clause or long_pause:
            lines.append(current)
            current = []
    if current:
        lines.append(current)
    # avoid a lonely one-word line when it can join the previous one
    merged: list[list[Word]] = []
    for ln in lines:
        if merged and len(ln) == 1 and len(" ".join(x.text for x in merged[-1] + ln)) <= MAX_CHARS + 4 \
                and merged[-1][-1].text[-1:] not in tuple(".?!") and ln[0].start - merged[-1][-1].end < BREAK_GAP:
            merged[-1] += ln
        else:
            merged.append(ln)
    out = []
    for n, ln in enumerate(merged):
        start = ln[0].start - LEAD
        nxt = merged[n + 1][0].start - LEAD if n + 1 < len(merged) else None
        end = ln[-1].end + LINGER
        joined = nxt is not None and nxt - ln[-1].end < 0.9
        if joined:
            end = nxt
        line = Line(ln, start, min(end, nxt) if nxt is not None else end, joined_next=joined)
        if out and out[-1].joined_next:
            line.joined_prev = True
        out.append(line)
    return out


def _word_mob(text: str, brand: Brand, font_size: float) -> tuple[VGroup, float]:
    """Text for one word plus its baseline y, measured with a leading 'H' glyph that is then dropped."""
    probe = Text("H" + text, font=brand.display_font, weight=WEIGHT, font_size=font_size, disable_ligatures=True)
    baseline = probe.submobjects[0].get_bottom()[1]
    return VGroup(*probe.submobjects[1:]), baseline


class CaptionTrack(VGroup):
    """Add once to a scene; call `update_to(t)` every frame with the global narration time."""

    def __init__(self, narration: Narration, brand: Brand, t0: float, t1: float, y: float = CAPTION_Y):
        super().__init__()
        self.brand = brand
        self.lines = [ln for ln in chunk(narration.words) if ln.end > t0 and ln.start < t1]
        font_size = font_size_for_cap(brand.display_font, WEIGHT, CAP_PX)
        space = px(CAP_PX * 0.42)
        self.line_mobs = []
        for ln in self.lines:
            row = VGroup()
            x = 0.0
            for w in ln.words:
                glyphs, base = _word_mob(w.text, brand, font_size)
                glyphs.shift([x - glyphs.get_left()[0], -base, 0])
                x = glyphs.get_right()[0] + space
                row.add(glyphs)
            # every word was shifted so its baseline sits at 0; move the shared baseline to y
            row.shift(UP * y)
            row.set_x(0)
            if row.width > CONTENT_W:
                row.scale_to_fit_width(CONTENT_W)
            row.set_fill(brand.color(brand.captions.get("spoken", "text")), opacity=0)
            self.line_mobs.append((ln, row))
            self.add(row)
        self._home = {id(row): row.get_center().copy() for _, row in self.line_mobs}

    def update_to(self, t: float) -> None:
        spoken = self.brand.color(self.brand.captions.get("spoken", "text"))
        active = self.brand.color(self.brand.captions.get("active", "accent"))
        dim = self.brand.captions.get("upcoming_opacity", 0.38)
        for ln, row in self.line_mobs:
            if not (ln.start <= t < ln.end):
                row.set_fill(opacity=0)
                continue
            # no fade-in after another line, nor on the very first frame (the cover)
            appear = 1.0 if ln.joined_prev or ln.start <= 0 else np.clip((t - ln.start) / FADE, 0, 1)
            leave = 1.0 if ln.joined_next else np.clip((ln.end - t) / FADE, 0, 1)
            alpha = min(appear, leave)
            eased = 1 - (1 - np.clip((t - ln.start) / FADE, 0, 1)) ** 3
            row.move_to(self._home[id(row)] + DOWN * RISE * (1 - eased))
            current = None
            for w in ln.words:
                if w.start - 0.02 <= t:
                    current = w
            for w, glyphs in zip(ln.words, row.submobjects):
                if current is not None and w is current:
                    glyphs.set_fill(active, opacity=alpha)
                elif w.start - 0.02 <= t:
                    glyphs.set_fill(spoken, opacity=alpha)
                else:
                    glyphs.set_fill(spoken, opacity=alpha * dim)
