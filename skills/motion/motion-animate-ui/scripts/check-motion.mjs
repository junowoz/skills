#!/usr/bin/env node
// Cheap static checks for motion code. No dependencies, no network.
// Usage: node check-motion.mjs <folder or file> [--json] [--max-ms 300]
// Exit 1 when an error is found, 2 when nothing was checked. Warnings do not fail.
import { existsSync, lstatSync, readdirSync, readFileSync } from "node:fs";
import { join, extname } from "node:path";

const args = process.argv.slice(2);
const asJson = args.includes("--json");
const maxAt = args.indexOf("--max-ms");
const maxMs = maxAt === -1 ? 300 : Number(args[maxAt + 1]);
const root = args.find((a, i) => !a.startsWith("--") && (maxAt === -1 || i !== maxAt + 1));
if (!root || !(maxMs > 0)) {
  console.error("Usage: node check-motion.mjs <folder or file> [--json] [--max-ms 300]");
  process.exit(2);
}
if (!existsSync(root)) {
  console.error(`Not found: ${root}`);
  process.exit(2);
}

const EXT = new Set([".css", ".scss", ".less", ".astro", ".ts", ".tsx", ".js", ".jsx", ".mjs", ".html", ".vue", ".svelte"]);
const SKIP = new Set(["node_modules", ".git", "dist", "build", ".next", ".turbo", "coverage"]);
// The whole name, so that border-left-color and stroke-width do not match.
const LAYOUT_PROPS = /^((min-|max-)?(width|height|inline-size|block-size)|top|left|right|bottom|inset(-[a-z-]+)?|margin(-[a-z-]+)?|padding(-[a-z-]+)?|(row-|column-)?gap|flex-basis|grid-template-(rows|columns))$/;

function* walk(dir) {
  for (const name of readdirSync(dir)) {
    if (SKIP.has(name) || name.startsWith(".")) continue; // hidden folders hold tools, not the product
    const p = join(dir, name);
    const s = lstatSync(p); // lstat: never follow symlinks, so loops cannot happen
    if (s.isSymbolicLink()) continue;
    if (s.isDirectory()) yield* walk(p);
    else if (EXT.has(extname(name))) yield p;
  }
}

const findings = [];
const add = (level, file, line, rule, msg) => findings.push({ level, file, line, rule, msg });

let checkedFiles = 0;
let animationFiles = 0;
let reducedMotionSeen = false;

// A transition is often written over several lines. Put it on its first line, so the line checks see all of it.
const joinDeclarations = (text) =>
  text.replace(/\b(?:transition|animation)(?:-property|-duration)?\s*:\s*[^;{}"'`]*?\n[^;{}"'`]*(?=[;}])/g, (m) => m.replace(/\s*\n\s*/g, " ") + "\n".repeat(m.split("\n").length - 1));

for (const file of lstatSync(root).isDirectory() ? walk(root) : [root]) {
  const text = joinDeclarations(readFileSync(file, "utf8"));
  const lines = text.split("\n");
  checkedFiles++;
  const usesMotion = /from ["'](motion|framer-motion)/.test(text);

  const animates =
    /@keyframes|\btransition\s*:|animation\s*:|from ["']motion|framer-motion|react-native-reanimated|withSpring|withTiming|\.animate\(/.test(text);
  if (animates) animationFiles++;
  if (/prefers-reduced-motion|motion-reduce:|motion-safe:|useReducedMotion|reducedMotion|isReduceMotionEnabled|ReduceMotion|accessibilityReduceMotion/.test(text)) {
    reducedMotionSeen = true;
  }

  const hasSoundGuard = /soundOn|soundEnabled|isMuted|\bmuted\b|sound(s)?Allowed|settings\.sound|enableSound/i.test(text);
  const hasMotionGuardForVibrate = /prefers-reduced-motion|motion-reduce:|motion-safe:|useReducedMotion|reducedMotion/.test(text);
  const makesSound = /new Audio\(|\bAudioContext\b/.test(text);

  lines.forEach((raw, i) => {
    const n = i + 1;
    const line = raw.trim();
    if (line.startsWith("//") || line.startsWith("*") || line.startsWith("/*")) return;

    // transition: all
    if (/transition\s*:\s*all\b/.test(line) || /transition-property\s*:\s*all\b/.test(line)) {
      add("error", file, n, "no-transition-all", "Use a list of properties, not 'all'.");
    }
    if (/\btransition-all\b/.test(line)) {
      add("error", file, n, "no-transition-all", "Tailwind 'transition-all' animates every property. Use transition-transform or transition-opacity.");
    }

    // transition on layout properties (CSS)
    const t = line.match(/transition(?:-property)?\s*:\s*([^;]+)/);
    if (t && !/transition\s*:\s*all/.test(line)) {
      const props = t[1].split(",").map((s) => s.trim().split(/\s+/)[0]);
      for (const p of props) {
        if (LAYOUT_PROPS.test(p)) {
          add("warn", file, n, "no-layout-transition", `Transition on '${p}' causes layout work each frame. Prefer transform, or a layout animation.`);
        }
      }
    }

    // Tailwind transition on layout properties
    if (/\btransition-(width|height|margin|spacing)\b/.test(line)) {
      add("warn", file, n, "no-layout-transition", "Tailwind layout property transition. Prefer transform or a layout animation.");
    }

    // Motion animate on layout props
    if (/\banimate\s*=\s*\{\{[^}]*\b(top|left|right|bottom)\s*:/.test(line)) {
      add("warn", file, n, "no-layout-animate", "Animating top/left/right/bottom. Use x and y.");
    }

    // a response that starts slow
    if (/(transition|animation)[^;]*\bease-in\b(?!-out)/.test(line)) {
      add("warn", file, n, "no-ease-in-response", "ease-in starts slow, so a response feels late. Use the enter curve.");
    }

    // growing from nothing
    if (/\bscale\(0\)|\bscale-0\b|\bscale\s*:\s*0\s*[,}]/.test(line)) {
      add("warn", file, n, "no-scale-from-zero", "Nothing real grows from a point. Start near 0.96 with a fade.");
    }

    // sound: new Audio() and AudioContext are errors without a guard.
    // A bare .play() is only a warning, because a muted decorative video also uses it.
    if (/new Audio\(|\bAudioContext\b/.test(line) && !hasSoundGuard) {
      add("error", file, n, "sound-needs-guard", "Sound with no off-by-default setting found in this file (soundOn, muted, enableSound...). Sound is off until the person turns it on.");
    } else if (/\.play\(\)/.test(line) && !hasSoundGuard) {
      add(makesSound ? "error" : "warn", file, n, "sound-needs-guard", makesSound ? "play() on audio with no off-by-default setting in this file." : "play() found. If this is audio, add an off-by-default setting. A muted decorative video is fine.");
    }
    if (/\bautoplay\b/i.test(line) && /<(audio|video)/i.test(line) && !/\bmuted\b/.test(line)) {
      add("error", file, n, "no-autoplay-sound", "Autoplay media without muted.");
    }

    // vibration
    if (/navigator\.vibrate\s*\(/.test(line)) {
      if (!/navigator\.vibrate\s*&&|if\s*\(\s*['"]vibrate['"]\s*in\s*navigator|\?\.\s*vibrate|typeof navigator\.vibrate/.test(text)) {
        add("warn", file, n, "vibrate-feature-detect", "Feature detect navigator.vibrate. It is not available in every browser.");
      }
      if (!hasMotionGuardForVibrate && !hasSoundGuard) {
        add("warn", file, n, "vibrate-needs-twin", "Vibration needs a visual twin and an opt out.");
      }
    }

    // pause/play for decoration
    if (/aria-label=["'](pause|play)( animation)?["']/i.test(line)) {
      add("warn", file, n, "no-pause-play", "Pause or play buttons on decorative animation are not used. Stop off screen and show a still frame under reduced motion.");
    }

    // durations over the interface ceiling
    const timeToken = /--[\w-]*(time|duration|motion|speed)[\w-]*\s*:/i.test(line);
    if ((timeToken || /\b(transition|animation)(-duration)?\s*:/.test(line)) && !/infinite/.test(line)) {
      for (const d of line.matchAll(/(?<![\w.])(\d*\.?\d+)(ms|s)\b/g)) {
        const ms = d[2] === "s" ? parseFloat(d[1]) * 1000 : parseFloat(d[1]);
        if (ms > maxMs) {
          add("warn", file, n, "long-duration", `${ms} ms is over the ${maxMs} ms ceiling for interface motion. Keep it only for a rare moment, and say why in a comment.`);
        }
      }
    }
    // The Motion library counts in seconds, Tailwind in milliseconds.
    if (!/repeat|infinite|animate-spin/.test(line)) {
      const seconds = usesMotion ? [...line.matchAll(/\bduration\s*:\s*(\d*\.?\d+)/g)].map((d) => parseFloat(d[1]) * 1000) : [];
      const classes = [...line.matchAll(/(?<![\w-])duration-\[?(\d+)(?:ms\])?(?![\w-])/g)].map((d) => Number(d[1]));
      for (const ms of [...seconds, ...classes]) {
        if (ms > maxMs) add("warn", file, n, "long-duration", `${ms} ms is over the ${maxMs} ms ceiling for interface motion. Keep it only for a rare moment, and say why in a comment.`);
      }
    }
  });
}

// "Passed" in 0 files would read as a pass.
if (!checkedFiles) {
  console.error(`No style or component file was found in ${root}.`);
  process.exit(2);
}

if (animationFiles > 0 && !reducedMotionSeen) {
  add("error", root, 0, "reduced-motion-missing", `${animationFiles} file(s) contain animation but no reduced motion handling was found anywhere in the folder.`);
}

const errors = findings.filter((f) => f.level === "error").length;
const warns = findings.length - errors;

if (asJson) {
  console.log(JSON.stringify({ errors, warnings: warns, animationFiles, reducedMotionSeen, findings }, null, 2));
} else {
  for (const f of findings) console.log(`${f.level.toUpperCase().padEnd(5)} ${f.file}${f.line ? ":" + f.line : ""} [${f.rule}] ${f.msg}`);
  console.log(`\n${animationFiles} file(s) with animation. ${errors} error(s), ${warns} warning(s).`);
  if (errors === 0) console.log("Static checks passed. Run the manual test in the reference file too.");
}
process.exit(errors > 0 ? 1 : 0);
