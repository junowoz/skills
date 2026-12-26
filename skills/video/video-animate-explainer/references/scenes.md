# Writing scenes

A scene is a class with `first_word` (its first word in the transcript) and `build()`. The engine starts it in the pause before that word, ends it where the next one starts, and adds background and captions.

```python
from engine import *

ctx = production(__file__, brand="example")
B = ctx.brand
prices = random_walk(n=160, seed=7)                   # illustrative, so the axis has no numbers
CHART = Box(center=[0, 1.0, 0], width=7.2, height=5.3,
            x_range=(0, 159), y_range=(prices.min() * 0.97, prices.max() * 1.03))


class S01Mean(NarratedScene):
    first_word = 0

    def build(self):
        # frame 0 is the cover: title, frame and part of the line are already there
        line = Trace(CHART, prices, B.color("primary"))
        line.k.set_value(40)
        head = Inline(B, [("The", "text"), ("mean", "accent")], size="title", weight="SEMIBOLD").place(0, 4.95)
        self.add(CHART.well(B), CHART.frame(B, axis=False), head, line)

        self.at(3)                                    # 0.12 s before word 3
        self.play(line.reveal(rate_func=linear), run_time=1.2)

        self.at("mean")                               # or by the word itself
        self.play(Create(CHART.hline(prices.mean(), B.color("accent"), dashed=True)), run_time=0.6)


SCENES = [S01Mean]
```

A `Box` needs `x_range` and `y_range` in the units of your data; without them it expects 0 to 1.

## Time

| Call | Does |
|---|---|
| `self.at(key, lead=0.12)` | Waits until just before a word. `key` is an index or the text |
| `self.t(key)`, `self.t_end(key)` | Start and end of a word, on the narration clock |
| `self.until(t)` | Waits until a time |
| `self.now` | The current time |
| `self.remaining()` | Seconds left in this scene |

Anchor to words and never to seconds you typed. When the voice is cut again, words move and typed seconds do not.

- Bad: `self.wait(2.4)`
- Good: `self.at("average")`

A move must fit before the next word that needs it: `run_time=min(0.8, self.t("next") - self.now)`.

## Pieces in the kit

| Piece | For |
|---|---|
| `text`, `Inline`, `pill` | Text; a line with several colors on one baseline; a small label |
| `Box` | A chart area: `p(x, y)` maps data to the screen, plus `series`, `hline`, `frame`, `well` |
| `Trace` | A line that draws itself, with a bright tip |
| `glow_dot`, `spring` | The point to look at; a pull that people can see |
| `random_walk`, `mean_reverting_series`, `smooth` | Illustrative series, with a fixed seed so that each render is the same |
| `Formula` (`engine/tex.py`) | A formula from TeX. Mark a part with `\part{name}{…}` to color or move it alone |

Everything in Manim also works. Prefer `Transform` and `animate` on an object that is already there.

## Habits that save renders

- Put positions in constants at the top, so that two scenes share the same place.
- A value that changes on screen uses a `ValueTracker` and an updater, with a fixed number of digits, or the number jitters.
- Remove what the next scene does not use. Objects left behind show through.
- Blur and glow are slow. Use them on one object.
- After each scene, make a sheet with its first, middle and last frame, and look at it.
