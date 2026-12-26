"""TeX formulas through MathJax (Node), so no LaTeX install is needed.

Mark the parts you want to animate or color with \\part{name}{...}:

    f = Formula(r"\\part{pull}{\\theta(\\mu - x)} + \\part{noise}{\\sigma\\,\\varepsilon}")
    f["pull"].set_color(brand.accent)

MathJax draws each part in its own tag color, then the glyphs are grouped by that color.
"""
import hashlib
import os
import re
import subprocess
from pathlib import Path

from manim import SVGMobject, VGroup
from manim.utils.color import ManimColor

ROOT = Path(__file__).resolve().parent.parent
CACHE = ROOT / ".cache" / "tex"
SCRIPT = ROOT / "engine" / "tex2svg.mjs"
BASE_COLOR = "#FFFFFF"


def _tag(n: int) -> str:
    return f"#0{n + 1:02X}0FE"  # #0010FE, #0020FE, ... distinct, and unlikely in a brand


class Formula(VGroup):
    def __init__(self, tex: str, height: float | None = None, width: float | None = None,
                 color: str = BASE_COLOR, **kwargs):
        super().__init__(**kwargs)
        names: list[str] = []

        def repl(m: re.Match) -> str:
            names.append(m.group(1))
            # "{\color{c} ...}": the closing brace of \part ends the colored group in any \color semantics
            return r"{\color{" + _tag(len(names) - 1) + "}"

        source = re.sub(r"\\part\{([\w-]+)\}\{", repl, tex)
        mob = SVGMobject(str(self._svg(source)), height=height or 1.0, stroke_width=0)
        if width:
            mob.scale_to_fit_width(width)
        tags = {ManimColor(_tag(n)).to_hex().upper(): name for n, name in enumerate(names)}
        self.parts: dict[str, VGroup] = {name: VGroup() for name in names}
        for glyph in mob.submobjects:
            hex_ = ManimColor(glyph.get_fill_color()).to_hex().upper()
            if hex_ in tags:
                self.parts[tags[hex_]].add(glyph)
            glyph.set_fill(color, opacity=1)
        self.add(*mob.submobjects)

    def __getitem__(self, key):
        if isinstance(key, str):
            return self.parts[key]
        return super().__getitem__(key)

    @staticmethod
    def _svg(tex: str) -> Path:
        CACHE.mkdir(parents=True, exist_ok=True)
        out = CACHE / (hashlib.sha1(tex.encode()).hexdigest()[:16] + ".svg")
        if not out.exists() or out.stat().st_size == 0:
            # scenes render in parallel: write to a private temp file, then rename atomically
            tmp = out.with_suffix(f".{os.getpid()}.tmp")
            subprocess.run(["node", str(SCRIPT), tex, str(tmp)], check=True, cwd=ROOT)
            tmp.write_text(tmp.read_text().replace("currentColor", BASE_COLOR))
            os.replace(tmp, out)
        return out
