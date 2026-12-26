"""Vertical 9:16 canvas for Reels, Shorts and TikTok, and the areas those apps cover with their own UI.

1 unit = 120 px at 1080 x 1920. The frame is 9 units wide and 16 tall, with the origin at the center.
"""
from manim import config

PX = 1 / 120  # one pixel of the 1080 x 1920 master, in units
FRAME_W = 9.0
FRAME_H = 16.0

# Keep clear: 260 px at the top (status and header) and 420 px at the bottom (handle, text, audio).
# The apps change their UI: check on a phone before a series, and edit the numbers here only.
SAFE_TOP = FRAME_H / 2 - 260 * PX       # +5.83
SAFE_BOTTOM = -FRAME_H / 2 + 420 * PX   # -4.50
MARGIN_X = 72 * PX                      # side gutter of every layout
CONTENT_W = FRAME_W - 2 * MARGIN_X      # 7.8 units

# Bands: the stage holds the visuals, the caption band holds the subtitles.
STAGE_TOP = SAFE_TOP
STAGE_BOTTOM = -2.55
STAGE_CENTER_Y = (STAGE_TOP + STAGE_BOTTOM) / 2   # about +1.64
CAPTION_Y = -3.45

QUALITIES = {
    # name: (pixel_width, pixel_height, fps)
    "draft": (540, 960, 30),
    "final": (1080, 1920, 30),
    "final60": (1080, 1920, 60),
}


def px(n: float) -> float:
    return n * PX


def setup_vertical(quality: str = "draft") -> None:
    width, height, fps = QUALITIES[quality]
    config.pixel_width = width
    config.pixel_height = height
    config.frame_rate = fps
    config.frame_width = FRAME_W
    config.frame_height = FRAME_H
