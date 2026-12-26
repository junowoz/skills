// The font comes from npm, so a render needs no network. For another brand, install its @fontsource package
// and change the two lines below.
import "@fontsource/inter/800.css";
import { continueRender, delayRender } from "remotion";

export const fontFamily = "Inter";

const handle = delayRender("Loading the font");
document.fonts
  .load(`800 84px ${fontFamily}`)
  .then(() => continueRender(handle))
  .catch((error: unknown) => {
    throw error;
  });
