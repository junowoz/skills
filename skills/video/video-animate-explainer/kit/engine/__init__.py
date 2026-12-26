"""Engine for narrated vertical explainers: Manim, a brand file, and captions that follow the voice.

    from engine import *
"""
import warnings

warnings.filterwarnings("ignore", category=SyntaxWarning)  # pydub, pulled in by manim

from manim import *  # noqa: E402,F401,F403

from .brand import Brand, load_brand  # noqa: E402,F401
from .canvas import (  # noqa: E402,F401
    CAPTION_Y, CONTENT_W, FRAME_H, FRAME_W, MARGIN_X, SAFE_BOTTOM, SAFE_TOP, STAGE_BOTTOM, STAGE_CENTER_Y,
    STAGE_TOP, px,
)
from .easing import ease_in, ease_in_out, ease_out, gentle  # noqa: E402,F401
from .kit import (  # noqa: E402,F401
    SIZES, Box, Inline, Trace, glow_dot, mean_reverting_series, pill, random_walk, smooth, spring, text,
)
from .scene import NarratedScene, production  # noqa: E402,F401
from .tex import Formula  # noqa: E402,F401
