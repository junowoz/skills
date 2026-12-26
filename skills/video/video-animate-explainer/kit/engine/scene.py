"""NarratedScene: a Manim scene that knows the narration clock, the brand and its own slice of the video.

A production module (projects/<slug>/scenes.py) calls `production(...)` once, then declares scenes in order:

    ctx = production(__file__, brand="example")

    class S01Hook(NarratedScene):
        first_word = 0          # transcript index of the first word this scene covers
        def build(self):
            self.at("the mean", lead=0.15)   # wait until that word is about to be heard
            ...

    SCENES = [S01Hook, S02...]

Each scene runs from the pause before its first word to the pause before the next scene, so cuts between
scenes always fall in silence. Captions are added automatically.
"""
import os
import sys
import traceback
from dataclasses import dataclass
from pathlib import Path

import av
import manim.scene.scene_file_writer as _sfw
import numpy as np
from manim import Scene
from PIL import Image

from .brand import Brand, load_brand
from .canvas import setup_vertical
from .captions import CaptionTrack
from .narration import Narration

TAIL = 0.9  # seconds of picture after the last word
CACHE = Path(__file__).resolve().parent.parent / ".cache"


# Manim writes its partial movies at CRF 23, which bands dark gradients. Raise the quality (env ANIM_CRF).
class _ContainerProxy:
    def __init__(self, container):
        self._c = container

    def add_stream(self, codec, rate=None, options=None, **kw):
        options = dict(options or {})
        if codec == "libx264":
            options["crf"] = os.environ.get("ANIM_CRF", "12")
            options["preset"] = os.environ.get("ANIM_PRESET", "medium")
            options["tune"] = "animation"
        return self._c.add_stream(codec, rate=rate, options=options, **kw)

    def __getattr__(self, name):
        return getattr(self._c, name)


class _AvShim:
    def __getattr__(self, name):
        return getattr(av, name)

    @staticmethod
    def open(path, mode="r", *args, **kwargs):
        container = av.open(path, mode, *args, **kwargs)
        return _ContainerProxy(container) if mode == "w" else container


_sfw.av = _AvShim()


@dataclass
class Production:
    root: Path
    brand: Brand
    narration: Narration
    scenes: list = None

    def bounds(self, scene_cls) -> tuple[float, float]:
        order = self.scenes or getattr(sys.modules[scene_cls.__module__], "SCENES", [])
        k = [c.__name__ for c in order].index(scene_cls.__name__)
        nxt = order[k + 1].first_word if k + 1 < len(order) else None
        return self.narration.scene_bounds(scene_cls.first_word, nxt, TAIL)


_ctx: Production | None = None


def production(module_file: str, brand: str) -> Production:
    """Call once at the top of scenes.py."""
    global _ctx
    setup_vertical(os.environ.get("ANIM_QUALITY", "draft"))
    root = Path(module_file).resolve().parent
    _ctx = Production(root=root, brand=load_brand(brand), narration=Narration(root / "narration.json"))
    return _ctx


def background_png(brand: Brand, width: int, height: int) -> Path:
    """Flat brand background with a soft vignette and fine grain (grain stops banding after compression)."""
    folder = CACHE / "backgrounds"
    folder.mkdir(parents=True, exist_ok=True)
    center, edge = brand.color("bg"), brand.color("bg_deep")
    out = folder / f"{center[1:]}-{edge[1:]}-{width}x{height}.png"
    if out.exists():
        return out

    def rgb(hex_: str) -> np.ndarray:
        return np.array([int(hex_[i:i + 2], 16) for i in (1, 3, 5)], dtype=float)

    yy, xx = np.mgrid[0:height, 0:width]
    cx, cy = width / 2, height * 0.42
    r = np.sqrt(((xx - cx) / width) ** 2 + ((yy - cy) / height * 0.56) ** 2)
    k = np.clip((r - 0.18) / 0.62, 0, 1)[..., None] ** 1.6
    img = rgb(center) * (1 - k) + rgb(edge) * k
    img += np.random.default_rng(1).normal(0, 1.1, img.shape)
    tmp = out.with_suffix(f".{os.getpid()}.png")  # scenes render in parallel: write apart, then rename
    Image.fromarray(np.clip(img, 0, 255).astype(np.uint8)).save(tmp)
    os.replace(tmp, out)
    return out


class NarratedScene(Scene):
    first_word: int = 0
    captions: bool = True

    @property
    def ctx(self) -> Production:
        assert _ctx is not None, "call production(__file__, brand=...) in scenes.py"
        return _ctx

    @property
    def brand(self) -> Brand:
        return self.ctx.brand

    @property
    def now(self) -> float:
        """Global narration time of the frame being rendered."""
        return self.t0 + self.renderer.time

    def setup(self):
        self.t0, self.t1 = self.ctx.bounds(type(self))
        cam = self.camera
        cam.background_image = str(background_png(self.brand, cam.pixel_width, cam.pixel_height))
        cam.init_background()
        if self.captions:
            track = CaptionTrack(self.ctx.narration, self.brand, self.t0, self.t1)
            track.update_to(self.t0)
            # a dt-updater counts as time-based, so Manim renders every frame of a wait instead of freezing one
            track.add_updater(lambda m, dt: m.update_to(self.now))
            self.add_foreground_mobject(track)

    # --- timing -------------------------------------------------------------------------------------

    def t(self, key: int | str, after: float | None = None) -> float:
        """Global start time of a word (by transcript index or text, searched from this scene's start)."""
        return self.ctx.narration.word(key, after=self.t0 if after is None else after).start

    def t_end(self, key: int | str) -> float:
        return self.ctx.narration.word(key, after=self.t0).end

    def until(self, global_time: float) -> None:
        dt = global_time - self.now
        if dt > 1 / self.camera.frame_rate:
            self.wait(dt)

    def at(self, key: int | str, lead: float = 0.12) -> float:
        """Wait until `lead` seconds before the word starts. Returns the word time."""
        t = self.t(key)
        self.until(t - lead)
        return t

    def remaining(self) -> float:
        return self.t1 - self.now

    def construct(self):
        try:
            self.build()
            self.until(self.t1)
        except Exception:
            # Manim's writer thread keeps the process alive after an exception; exit so the render tool sees it
            traceback.print_exc()
            sys.stderr.flush()
            os._exit(1)

    def build(self):
        raise NotImplementedError
