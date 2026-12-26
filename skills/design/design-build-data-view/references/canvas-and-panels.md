# Canvas and resizable panels

Start from a library (React Flow, tldraw, d3-zoom and others) and set these behaviors. Check its license.

## Canvas

1. **The point below the cursor does not move when you zoom.** The most common fault.

   ```js
   // camera: screen = world * z + (x, y). px, py: cursor from the corner of the viewport
   function zoomAt({ x, y, z }, px, py, next) {
     const k = next / z;
     return { x: px - (px - x) * k, y: py - (py - y) * k, z: next };
   }
   ```

2. **Two fingers move, pinch zooms.** On a trackpad, a pinch arrives as `wheel` with `ctrlKey: true`; Safari sends `gesturechange`; touch gives two pointers.
3. **The page does not zoom with it.** Listen on the canvas itself with `{ passive: false }` and prevent the default. React's `onWheel` cannot do this.
4. **You cannot get lost.** Limits (10% to 800% is a good start), Fit, 100%, and the current zoom on screen. Fit leaves room for floating panels.
5. **Tools keep their size.** Outlines, handles and names do not grow with the zoom.
6. **A thrown canvas slides on**, and stops when touched. Do not add this to the trackpad: the system does it.
7. **Detail by distance.** Text too small to read becomes a bar. Draw only what is in view.
8. **Sharp at rest.** `will-change` only while it moves, or the text stays blurred.
9. **One write per frame**, outside the component's render.
10. **Everything has a button and a key**, and a list of the objects outside the canvas, for those who cannot use it.

Test: put the cursor on a letter and zoom from the smallest to the largest. The letter stays below it.

## Aligning objects

Guides appear within about 6 px of screen, not of the drawing, so that they work the same at each zoom. A key turns them off. Show the distance as a number. Arrows move by 1, with Shift by 10. A whole drag is one step of Undo.

## Resizable panels

- The line is thin and the area to grab is 8 px or more, 24 on touch.
- The line follows the pointer with no easing.
- Minimum and maximum from the content. Below the minimum it closes, and it reopens at the last size.
- Double click returns to the default. The size is remembered before the first paint, so that nothing jumps.
- It is a `role="separator"` with focus, a value and arrows.
