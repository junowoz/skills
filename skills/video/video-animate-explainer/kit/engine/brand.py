"""Brand = one design system: colors, fonts and logo, read from brands/<name>/brand.toml."""
import re
import tomllib
from dataclasses import dataclass, field
from pathlib import Path

import manimpango
from manim import SVGMobject, VGroup

BRANDS_DIR = Path(__file__).resolve().parent.parent / "brands"


@dataclass
class Brand:
    slug: str
    name: str
    colors: dict[str, str]
    display_font: str
    mono_font: str
    dir: Path
    logo: dict = field(default_factory=dict)
    captions: dict = field(default_factory=dict)

    def __getattr__(self, key: str) -> str:
        # brand.accent, brand.bg ... read straight from [colors]
        colors = self.__dict__.get("colors", {})
        if key in colors:
            return colors[key]
        raise AttributeError(key)

    def color(self, key_or_hex: str) -> str:
        return key_or_hex if key_or_hex.startswith("#") else self.colors[key_or_hex]

    def symbol(self, height: float = 1.0, color: str = "primary") -> SVGMobject:
        mob = SVGMobject(str(self.dir / self.logo["symbol"]), height=height)
        mob.set_fill(self.color(color), opacity=1).set_stroke(width=0)
        return mob

    def lockup(self, width: float = 6.0) -> VGroup:
        """Full logo, recolored for the video background.

        [logo.colors] maps a fill in the source SVG to a brand color ("#0052FF" = "primary").
        Paths with any other fill, or none, take [logo] default_color.
        """
        path = self.dir / self.logo["lockup"]
        table = {k.lower(): v for k, v in self.logo.get("colors", {}).items()}
        fallback = self.logo.get("default_color", "text")
        fills = [
            (re.search(r'fill="(#[0-9a-fA-F]{6})"', tag) or [None, ""])[1].lower()
            for tag in re.findall(r"<path[^>]*>", path.read_text())
        ]
        mob = SVGMobject(str(path), width=width)
        for part, fill in zip(mob.submobjects, fills):
            part.set_fill(self.color(table.get(fill, fallback)), opacity=1).set_stroke(width=0)
        return mob


_loaded: dict[str, Brand] = {}


def load_brand(slug: str) -> Brand:
    if slug in _loaded:
        return _loaded[slug]
    root = BRANDS_DIR / slug
    data = tomllib.loads((root / "brand.toml").read_text())
    for font in data["fonts"].get("files", []):
        manimpango.register_font(str(root / font))
    brand = Brand(
        slug=slug,
        name=data["name"],
        colors=data["colors"],
        display_font=data["fonts"]["display"],
        mono_font=data["fonts"]["mono"],
        dir=root,
        logo=data.get("logo", {}),
        captions=data.get("captions", {}),
    )
    _loaded[slug] = brand
    return brand
