"""Building blocks shared by every production: text, labels, charts, springs, sample data."""
from functools import lru_cache

import numpy as np
from manim import (
    DOWN, LEFT, ORIGIN, RIGHT, UP, Circle, DashedLine, Dot, Line, Rectangle, RoundedRectangle, Text,
    ValueTracker, VGroup, VMobject,
)

from .brand import Brand
from .canvas import px

# Type scale in cap-height pixels on the 1080 x 1920 master.
SIZES = {"display": 64, "title": 48, "body": 38, "label": 30, "small": 24, "micro": 20}


@lru_cache(maxsize=None)
def font_size_for_cap(font: str, weight: str, cap_px: float) -> float:
    """Manim font_size that gives capitals `cap_px` tall. Measured, because each typeface differs."""
    probe = Text("H", font=font, weight=weight, font_size=100)
    return 100 * px(cap_px) / probe.height


def text(brand: Brand, value: str, size: str | float = "body", color: str = "text", weight: str = "MEDIUM",
         mono: bool = False) -> Text:
    cap = SIZES[size] if isinstance(size, str) else size
    font = brand.mono_font if mono else brand.display_font
    return Text(value, font=font, weight=weight, font_size=font_size_for_cap(font, weight, cap),
                color=brand.color(color), disable_ligatures=True)


class Inline(VGroup):
    """One line of text in several colors, on a shared baseline, centered on its cap height.

    Inline(brand, [("Return to", "text"), ("the mean", "accent")], size="title")
    Each part is its own Text, because accented letters split into extra glyphs and break coloring by index.
    """

    def __init__(self, brand: Brand, parts, size: str | float = "body", weight: str = "MEDIUM", mono: bool = False):
        super().__init__()
        cap = SIZES[size] if isinstance(size, str) else size
        font = brand.mono_font if mono else brand.display_font
        self.cap = px(cap)
        self.parts = []
        x = 0.0
        for n, (value, color) in enumerate(parts):
            probe = Text(("H " if n else "H") + value.strip(), font=font, weight=weight,
                         font_size=font_size_for_cap(font, weight, cap), color=brand.color(color),
                         disable_ligatures=True)
            h = probe.submobjects[0]
            probe.shift([x - h.get_right()[0], -h.get_bottom()[1], 0])
            glyphs = VGroup(*probe.submobjects[1:])
            x = glyphs.get_right()[0]
            self.parts.append(glyphs)
            self.add(glyphs)
        # an invisible anchor at the cap-height center travels with every move, scale or transform
        self.anchor = Dot(radius=1e-4, fill_opacity=0, stroke_width=0).move_to([x / 2, self.cap / 2, 0])
        self.add(self.anchor)
        self.place(0, 0)

    def place(self, x: float, y: float):
        """Move so the cap-height center of the line sits at (x, y)."""
        cx = (self.parts[0].get_left()[0] + self.parts[-1].get_right()[0]) / 2
        return self.shift([x - cx, y - self.anchor.get_center()[1], 0])


def pill(brand: Brand, value: str, color: str = "text", fill: str = "panel", size: str = "label",
         mono: bool = False, stroke: str = "faint") -> VGroup:
    label = Inline(brand, [(value, color)], size=size, mono=mono)
    box = RoundedRectangle(
        width=label.width + px(44), height=label.cap + px(40), corner_radius=px(16),
        fill_color=brand.color(fill), fill_opacity=1, stroke_color=brand.color(stroke), stroke_width=1.2,
    )
    box.move_to([0, 0, 0])
    label.place(0, 0)
    return VGroup(box, label)


def glow_dot(color: str, radius: float = px(11), glow: float = 3.2, layers: int = 6) -> VGroup:
    halo = VGroup(*[
        Circle(radius=radius * (1 + (glow - 1) * k / layers), stroke_width=0, fill_color=color,
               fill_opacity=0.10 * (1 - k / layers))
        for k in range(layers, 0, -1)
    ])
    core = Circle(radius=radius, stroke_width=0, fill_color=color, fill_opacity=1)
    return VGroup(halo, core)


def spring(a: np.ndarray, b: np.ndarray, coils: int = 6, amplitude: float = px(20), lead: float = px(14)) -> VMobject:
    """Zigzag spring from a to b; its tension reads from how stretched it is."""
    a, b = np.array(a, dtype=float), np.array(b, dtype=float)
    d = b - a
    length = np.linalg.norm(d)
    path = VMobject()
    if length < 1e-4:
        path.set_points_as_corners([a, b])
        return path
    u = d / length
    n = np.array([-u[1], u[0], 0.0])
    lead = min(lead, length * 0.2)
    pts = [a, a + u * lead]
    body = length - 2 * lead
    steps = coils * 2
    for k in range(1, steps):
        side = 1 if k % 2 else -1
        pts.append(a + u * (lead + body * k / steps) + n * amplitude * side)
    pts += [b - u * lead, b]
    path.set_points_as_corners(pts)
    return path


class Box:
    """A plotting rectangle in scene units, mapping data coordinates into it."""

    def __init__(self, center=ORIGIN, width: float = 7.4, height: float = 3.6,
                 x_range=(0.0, 1.0), y_range=(0.0, 1.0)):
        self.center = np.array(center, dtype=float)
        self.width, self.height = width, height
        self.x_range, self.y_range = x_range, y_range

    def p(self, x: float, y: float) -> np.ndarray:
        (x0, x1), (y0, y1) = self.x_range, self.y_range
        return self.center + np.array([
            (x - x0) / (x1 - x0) * self.width - self.width / 2,
            (y - y0) / (y1 - y0) * self.height - self.height / 2,
            0.0,
        ])

    def y(self, value: float) -> float:
        return self.p(self.x_range[0], value)[1]

    @property
    def left(self) -> float:
        return self.center[0] - self.width / 2

    @property
    def right(self) -> float:
        return self.center[0] + self.width / 2

    @property
    def top(self) -> float:
        return self.center[1] + self.height / 2

    @property
    def bottom(self) -> float:
        return self.center[1] - self.height / 2

    def series(self, ys, xs=None, color: str = "#FFFFFF", width: float = 3.0) -> VMobject:
        ys = np.asarray(ys, dtype=float)
        xs = np.arange(len(ys)) if xs is None else np.asarray(xs, dtype=float)
        path = VMobject(stroke_color=color, stroke_width=width)
        path.set_points_as_corners([self.p(x, y) for x, y in zip(xs, ys)])
        path.set_fill(opacity=0)
        return path

    def hline(self, value: float, color: str, width: float = 2.0, dashed: bool = False) -> VMobject:
        a, b = self.p(self.x_range[0], value), self.p(self.x_range[1], value)
        if dashed:
            return DashedLine(a, b, dash_length=px(14), dashed_ratio=0.55, stroke_color=color, stroke_width=width)
        return Line(a, b, stroke_color=color, stroke_width=width)

    def frame(self, brand: Brand, axis: bool = True, grid: bool = True) -> VGroup:
        """Quiet chart frame: a faint grid and a base axis."""
        group = VGroup()
        if grid:
            cell = self.height / 6
            cols = int(self.width / cell)
            for k in range(1, 6):
                y = self.bottom + cell * k
                group.add(Line([self.left, y, 0], [self.right, y, 0], stroke_color=brand.color("grid"),
                               stroke_width=1, stroke_opacity=0.10))
            for k in range(1, cols + 1):
                x = self.left + cell * k
                if x < self.right - 1e-3:
                    group.add(Line([x, self.bottom, 0], [x, self.top, 0], stroke_color=brand.color("grid"),
                                   stroke_width=1, stroke_opacity=0.10))
        if axis:
            group.add(Line([self.left, self.bottom, 0], [self.right, self.bottom, 0],
                           stroke_color=brand.color("faint"), stroke_width=2))
            group.add(Line([self.left, self.bottom, 0], [self.left, self.top, 0],
                           stroke_color=brand.color("faint"), stroke_width=2))
        return group

    def well(self, brand: Brand, pad: float = px(28)) -> RoundedRectangle:
        return RoundedRectangle(
            width=self.width + 2 * pad, height=self.height + 2 * pad, corner_radius=px(22),
            fill_color=brand.color("panel"), fill_opacity=0.55, stroke_color=brand.color("grid"),
            stroke_width=1, stroke_opacity=0.18,
        ).move_to(self.center)


class Trace(VGroup):
    """A series that draws itself point by point, with a glowing tip. Animate `trace.k` (points shown)."""

    def __init__(self, box: Box, ys, color: str, width: float = 3.0, tip: bool = True, xs=None):
        super().__init__()
        ys = np.asarray(ys, dtype=float)
        xs = np.arange(len(ys)) if xs is None else np.asarray(xs, dtype=float)
        self.pts = np.array([box.p(x, y) for x, y in zip(xs, ys)])
        self.k = ValueTracker(0.0)
        self.line = VMobject(stroke_color=color, stroke_width=width)
        self.line.set_fill(opacity=0)
        self.tip = glow_dot(color) if tip else VGroup()
        self.add(self.line, self.tip)
        self.line.add_updater(lambda m: self._redraw())
        self._redraw()

    def head(self) -> np.ndarray:
        k = float(np.clip(self.k.get_value(), 0, len(self.pts) - 1))
        n = int(k)
        if n + 1 >= len(self.pts):
            return self.pts[-1]
        return self.pts[n] + (self.pts[n + 1] - self.pts[n]) * (k - n)

    def _redraw(self) -> None:
        k = float(np.clip(self.k.get_value(), 0, len(self.pts) - 1))
        n = int(k)
        pts = list(self.pts[: n + 1])
        if k > n:
            pts.append(self.head())
        if len(pts) < 2:
            pts = [self.pts[0], self.pts[0] + 1e-4 * RIGHT]
        self.line.set_points_as_corners(pts)
        if len(self.tip):
            self.tip.move_to(self.head())

    def reveal(self, to: float | None = None, **kwargs):
        target = len(self.pts) - 1 if to is None else to
        return self.k.animate(**kwargs).set_value(target)


# ---- sample data. Never present it as real: use it only for a shape that illustrates an idea. ------------

def random_walk(n: int = 260, seed: int = 7, drift: float = 0.0016, start: float = 100.0,
                volatility: float = 0.012) -> np.ndarray:
    """A noisy trend, always above zero."""
    rng = np.random.default_rng(seed)
    steps = drift + rng.standard_normal(n) * volatility - 0.5 * volatility ** 2
    return start * np.exp(np.cumsum(steps))


def mean_reverting_series(n: int = 300, pull: float = 0.08, mean: float = 0.0, noise: float = 0.22,
                          start: float = 0.0, seed: int = 3) -> np.ndarray:
    """A series that keeps being pulled back to `mean`: x += pull * (mean - x) + noise."""
    rng = np.random.default_rng(seed)
    x = np.empty(n)
    x[0] = start
    for k in range(1, n):
        x[k] = x[k - 1] + pull * (mean - x[k - 1]) + noise * rng.standard_normal()
    return x


def smooth(values: np.ndarray, window: int = 5) -> np.ndarray:
    kernel = np.ones(window) / window
    padded = np.pad(values, (window // 2, window - 1 - window // 2), mode="edge")
    return np.convolve(padded, kernel, mode="valid")


__all__ = [
    "Box", "Inline", "Trace", "DOWN", "LEFT", "RIGHT", "SIZES", "UP", "Rectangle", "font_size_for_cap", "glow_dot",
    "mean_reverting_series", "pill", "random_walk", "smooth", "spring", "text",
]
