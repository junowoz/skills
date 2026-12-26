# Layout, 1080 x 1920

Manim uses units with the origin in the center. One unit is 120 px, so the frame is 9 wide (x from -4.5 to 4.5) and 16 high (y from -8 to 8).

```
y  8.00 ┌───────────────┐
        │ apps cover it │   top 260 px
   5.83 ├───────────────┤
   4.95 │     title     │
        │               │
        │    picture    │   y -2.55 to 4.3 with a title, to 5.83 without
        │               │
  -2.55 ├───────────────┤
  -3.45 │   captions    │
  -4.50 ├───────────────┤
        │ apps cover it │   bottom 420 px
  -8.00 └───────────────┘
        x -3.9 … 3.9 for text (72 px margins)
```

| Thing | Size |
|---|---|
| Title | capitals about 50 px high, one line, two at most |
| Label on a chart | capitals 24 px or more |
| Caption | capitals about 40 px, 1 to 4 words at a time |
| Data line | 3 to 6 px |
| Gap between the picture and the caption band | 48 px or more |

- `px(24)` turns pixels into units.
- Compare heights by capitals and not by font size, because families differ. The kit does this for `size="title"` and the others.
- Horizontal video: move the picture to one side and text to the other. Do not stretch the vertical layout.
- App buttons cover more on the right side near the bottom. Keep the important end of a chart above y = -2.55.
