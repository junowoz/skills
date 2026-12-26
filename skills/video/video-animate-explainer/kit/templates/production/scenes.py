"""<Title>: <one line about the video>.

Render: .venv/bin/python tools/render.py projects/<folder> [--quality final60]
Storyboard: storyboard.md. Narration timeline: narration.json (made from cuts.json).
"""
from engine import *

ctx = production(__file__, brand="__BRAND__")
B = ctx.brand

TITLE_Y = 4.95
CHART = Box(center=[0, 1.0, 0], width=7.2, height=5.3)


def title(*parts) -> Inline:
    """title("Text", ("highlight", "accent")) on the title line."""
    spec = [(p, "text") if isinstance(p, str) else p for p in parts]
    return Inline(B, spec, size="title", weight="SEMIBOLD").place(0, TITLE_Y)


class S01Hook(NarratedScene):
    first_word = 0  # transcript index of the first word of this scene

    def build(self):
        # frame 0 is the cover: title and picture complete from the start
        self.add(CHART.well(B), CHART.frame(B, axis=False), title("The title", ("of the idea", "accent")))


SCENES = [S01Hook]
