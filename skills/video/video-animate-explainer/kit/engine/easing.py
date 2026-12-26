"""Rate functions from cubic-bezier curves. The same curves as the motion-animate-ui skill, so a product
and its videos move alike.

ease_out    entrances and anything that answers the voice: fast start, soft landing.
ease_in_out things already on screen that move to a new place.
ease_in     short exits only.
gentle      long camera moves.
"""
from functools import lru_cache

import numpy as np


@lru_cache(maxsize=None)
def cubic_bezier(x1: float, y1: float, x2: float, y2: float):
    ts = np.linspace(0, 1, 2001)

    def coord(t, a, b):
        return 3 * a * t * (1 - t) ** 2 + 3 * b * t ** 2 * (1 - t) + t ** 3

    bx = coord(ts, x1, x2)
    by = coord(ts, y1, y2)

    def rate(t: float) -> float:
        return float(np.interp(t, bx, by))

    return rate


ease_out = cubic_bezier(0.16, 1, 0.3, 1)
ease_in_out = cubic_bezier(0.65, 0, 0.35, 1)
ease_in = cubic_bezier(0.5, 0, 0.75, 0)
gentle = cubic_bezier(0.45, 0, 0.55, 1)
