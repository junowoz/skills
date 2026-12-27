#!/usr/bin/env node
// WCAG 2.x contrast for hex, rgb(), hsl() and oklch() colors, transparency included.
// Usage: node check-contrast.mjs <text> <background> [--large | --ui]
//        node check-contrast.mjs --pairs pairs.json     [{ "name", "text", "on", "large", "ui" }]
// --large: text from 24px, or 18.66px bold. --ui: field borders, icons, focus rings. Both need 3:1.
// A pair that fails prints the nearest lightness that passes, with the same hue.
import { readFileSync } from "node:fs";

const clamp = (value) => Math.min(1, Math.max(0, value));
const toLinear = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const toGamma = (c) => (c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055);
const number = (text, percentOf = 1) => (text.endsWith("%") ? (parseFloat(text) / 100) * percentOf : parseFloat(text));

// Returns { rgb: [r, g, b] in 0..1 sRGB, alpha, clipped }.
export function parseColor(input) {
  const text = { white: "#fff", black: "#000" }[input.trim().toLowerCase()] ?? input.trim().toLowerCase();
  const hex = /^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/.exec(text)?.[1];
  if (hex) {
    const full = hex.length <= 4 ? [...hex].map((c) => c + c).join("") : hex;
    const [r, g, b, a = 255] = full.match(/../g).map((pair) => parseInt(pair, 16));
    return { rgb: [r / 255, g / 255, b / 255], alpha: a / 255, clipped: false };
  }
  const [, kind, body] = /^(rgba?|hsla?|oklch)\(([^)]+)\)$/.exec(text) ?? [];
  const parts = body?.split(/[\s,/]+/).filter(Boolean) ?? [];
  if (parts.length < 3 || parts.slice(0, 3).some((p) => Number.isNaN(parseFloat(p)))) {
    throw new Error(`Cannot read the color "${input}". Use hex, rgb(), hsl() or oklch().`);
  }
  const alpha = parts[3] === undefined ? 1 : clamp(number(parts[3]));
  if (kind.startsWith("hsl")) {
    const [h, s, l] = [parseFloat(parts[0]), clamp(parseFloat(parts[1]) / 100), clamp(parseFloat(parts[2]) / 100)];
    const channel = (n) => {
      const k = (((n + h / 30) % 12) + 12) % 12;
      return l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1));
    };
    return { rgb: [channel(0), channel(8), channel(4)], alpha, clipped: false };
  }
  if (kind !== "oklch") return { rgb: parts.slice(0, 3).map((p) => clamp(number(p, 255) / 255)), alpha, clipped: false };

  const L = number(parts[0]);
  const C = number(parts[1], 0.4);
  const hue = (parseFloat(parts[2]) * Math.PI) / 180;
  const a = C * Math.cos(hue);
  const b = C * Math.sin(hue);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const linear = [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
  const clipped = linear.some((c) => c < -0.001 || c > 1.001);
  return { rgb: linear.map((c) => toGamma(clamp(c))), alpha, clipped };
}

const luminance = (rgb) => {
  const [r, g, b] = rgb.map(toLinear);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

export function contrast(text, background) {
  const front = parseColor(text);
  const back = parseColor(background);
  if (back.alpha < 1) throw new Error(`The background "${background}" is transparent. Give the color that is really seen.`);
  const mixed = front.rgb.map((c, i) => c * front.alpha + back.rgb[i] * (1 - front.alpha));
  const [light, dark] = [luminance(mixed), luminance(back.rgb)].sort((x, y) => y - x);
  return { ratio: (light + 0.05) / (dark + 0.05), clipped: front.clipped || back.clipped };
}

// Keeps hue and chroma, and moves only the lightness, until the pair passes.
function nearestPass(text, on, needed) {
  const { rgb, alpha } = parseColor(text);
  if (alpha < 1) return null;
  const [r, g, b] = rgb.map(toLinear);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  const chroma = Math.hypot(A, B).toFixed(3);
  const hue = (((Math.atan2(B, A) * 180) / Math.PI + 360) % 360).toFixed(1);
  for (let step = 1; step <= 200; step++) {
    for (const next of [L - step * 0.005, L + step * 0.005]) {
      if (next < 0 || next > 1) continue;
      const color = `oklch(${next.toFixed(3)} ${chroma} ${hue})`;
      if (contrast(color, on).ratio >= needed) return color;
    }
  }
  return null;
}

function main(args) {
  const file = args.includes("--pairs") ? args[args.indexOf("--pairs") + 1] : null;
  const [text, on] = args.filter((a) => !a.startsWith("--"));
  if (!file && !on) throw new Error('Usage: check-contrast.mjs "<text>" "<background>" [--large | --ui] | --pairs <file.json>');
  const pairs = file ? JSON.parse(readFileSync(file, "utf8")) : [{ text, on, large: args.includes("--large"), ui: args.includes("--ui") }];

  let failed = 0;
  for (const pair of pairs) {
    const { ratio, clipped } = contrast(pair.text, pair.on);
    const needed = pair.large || pair.ui ? 3 : 4.5;
    const passes = ratio >= needed;
    if (!passes) failed++;
    // Cut, do not round: 4.499 must not read as 4.50.
    const shown = (Math.floor(ratio * 100) / 100).toFixed(2);
    const label = pair.name ?? `${pair.text} on ${pair.on}`;
    console.log(`${passes ? "PASS" : "FAIL"} ${shown}:1 (needs ${needed}) ${label}${clipped ? "  [outside sRGB, clipped]" : ""}`);
    if (!passes) {
      const nearest = nearestPass(pair.text, pair.on, needed);
      console.log(nearest ? `     nearest that passes: ${nearest}` : "     no lightness of this color passes here. Change the background.");
    }
  }
  return failed ? 1 : 0;
}

if (process.argv[1]?.endsWith("check-contrast.mjs")) {
  try {
    process.exitCode = main(process.argv.slice(2));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 2;
  }
}
