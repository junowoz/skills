#!/usr/bin/env node
// Paywall math helper. Node 18+, no dependencies, no network.
// Usage:
//   node paywall-math.mjs sample-size --baseline 0.05 --lift 0.10 [--alpha 0.05] [--power 0.8] [--one-sided]
//   node paywall-math.mjs sample-size-mean --sd 4.2 --delta 0.25 [--alpha 0.05] [--power 0.8]
//   node paywall-math.mjs savings --monthly 9.99 --annual 59.99
//   node paywall-math.mjs r0 --nm 30 --pm 9.99 --na 20 --pa 59.99 --installs 1000
//   node paywall-math.mjs decompose --installs 1000 --trials 100 --paid 50
//   node paywall-math.mjs compare --installs-a 1000 --trials-a 100 --paid-a 50 --installs-b 1000 --trials-b 150 --paid-b 45
//   node paywall-math.mjs mde --baseline 0.05 --installs-per-arm 1000 [--alpha 0.05] [--power 0.8]
//   node paywall-math.mjs duration --baseline 0.05 --lift 0.2 --daily-installs 65 [--trial-days 7] [--payment-window-days 7]
//   node paywall-math.mjs selftest

import { pathToFileURL } from "node:url";

// Inverse standard normal CDF (Acklam approximation, relative error < 1.2e-9).
export function zInv(p) {
  if (!(p > 0 && p < 1)) throw new Error("p must be in (0,1)");
  const a = [-3.969683028665376e1, 2.209460984245205e2, -2.759285104469687e2, 1.38357751867269e2, -3.066479806614716e1, 2.506628277459239];
  const b = [-5.447609879822406e1, 1.615858368580409e2, -1.556989798598866e2, 6.680131188771972e1, -1.328068155288572e1];
  const c = [-7.784894002430293e-3, -3.223964580411365e-1, -2.400758277161838, -2.549732539343734, 4.374664141464968, 2.938163982698783];
  const d = [7.784695709041462e-3, 3.224671290700398e-1, 2.445134137142996, 3.754408661907416];
  const pl = 0.02425;
  let q, r;
  if (p < pl) {
    q = Math.sqrt(-2 * Math.log(p));
    return (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
  }
  if (p > 1 - pl) return -zInv(1 - p);
  q = p - 0.5; r = q * q;
  return ((((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q) / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1);
}

// Two-proportion test, equal arms. Returns installs needed PER ARM.
export function sampleSizeProportion({ baseline, lift, alpha = 0.05, power = 0.8, oneSided = false }) {
  const p1 = baseline, p2 = baseline * (1 + lift);
  if (p2 >= 1 || p1 <= 0) throw new Error("baseline and lift give an impossible rate");
  const za = zInv(1 - (oneSided ? alpha : alpha / 2));
  const zb = zInv(power);
  const pbar = (p1 + p2) / 2;
  const num = za * Math.sqrt(2 * pbar * (1 - pbar)) + zb * Math.sqrt(p1 * (1 - p1) + p2 * (1 - p2));
  return { p1, p2, perArm: Math.ceil((num * num) / ((p2 - p1) ** 2)) };
}

// Difference in means (e.g. revenue per install). sd comes from your own data; revenue per install is skewed with many zeros.
export function sampleSizeMean({ sd, delta, alpha = 0.05, power = 0.8 }) {
  if (!(sd > 0) || !(delta > 0)) throw new Error("--sd and --delta must be above 0");
  const za = zInv(1 - alpha / 2), zb = zInv(power);
  return { perArm: Math.ceil((2 * (za + zb) ** 2 * sd ** 2) / delta ** 2) };
}

// Smallest relative lift detectable with n installs per arm (bisection on the sample-size function).
export function mde({ baseline, installsPerArm, alpha = 0.05, power = 0.8 }) {
  if (!(baseline > 0 && baseline < 1)) throw new Error("--baseline must be between 0 and 1");
  if (!(installsPerArm > 0)) throw new Error("--installs-per-arm must be above 0");
  let lo = 1e-4, hi = Math.min(50, (1 - 1e-6) / baseline - 1);
  if (sampleSizeProportion({ baseline, lift: hi, alpha, power }).perArm > installsPerArm) return { lift: null };
  for (let i = 0; i < 80; i++) {
    const mid = (lo + hi) / 2;
    if (sampleSizeProportion({ baseline, lift: mid, alpha, power }).perArm > installsPerArm) lo = mid; else hi = mid;
  }
  return { lift: hi };
}

// Calendar days for a test: fill both arms, then wait for the trial and the payment window.
export function duration({ baseline, lift, dailyInstalls, trialDays = 7, paymentWindowDays = 7, alpha = 0.05, power = 0.8 }) {
  if (!(dailyInstalls > 0)) throw new Error("--daily-installs must be above 0");
  const n = sampleSizeProportion({ baseline, lift, alpha, power }).perArm;
  const fillDays = Math.ceil((2 * n) / dailyInstalls);
  return { perArm: n, fillDays, totalDays: fillDays + trialDays + paymentWindowDays };
}

export function savings(monthly, annual) {
  if (!(monthly > 0) || !(annual > 0)) throw new Error("prices must be above 0");
  return 1 - annual / (12 * monthly);
}
export function r0({ nm, pm, na, pa, installs }) {
  if (!(installs > 0)) throw new Error("--installs must be above 0");
  return (nm * pm + na * pa) / installs;
}
export function decompose({ installs, trials, paid }) {
  if (!(installs > 0)) throw new Error("installs must be above 0");
  if (!(trials > 0)) throw new Error("trials must be above 0 (trial-to-paid is undefined with no trials)");
  if (paid > trials) console.warn("Warning: paid is above trials. If direct purchases are included, count them separately.");
  return { trialRate: trials / installs, trialToPaid: paid / trials, installToPaid: paid / installs };
}

function args(argv) {
  const o = {};
  for (let i = 0; i < argv.length; i++) {
    if (!argv[i].startsWith("--")) continue;
    const k = argv[i].slice(2);
    const v = argv[i + 1] && !argv[i + 1].startsWith("--") ? argv[++i] : true;
    o[k] = v;
  }
  return o;
}
const num = (o, k, def) => {
  const v = o[k] === undefined ? def : Number(o[k]);
  if (v === undefined || Number.isNaN(v)) throw new Error(`missing or invalid --${k}`);
  return v;
};
const pct = (x) => (x * 100).toFixed(2) + "%";

function main() {
  const [cmd, ...rest] = process.argv.slice(2);
  const o = args(rest);
  switch (cmd) {
    case "sample-size": {
      const r = sampleSizeProportion({ baseline: num(o, "baseline"), lift: num(o, "lift"), alpha: num(o, "alpha", 0.05), power: num(o, "power", 0.8), oneSided: !!o["one-sided"] });
      console.log(`Rate A ${pct(r.p1)} -> B ${pct(r.p2)}. Assigned installs needed per arm: ${r.perArm}. Total: ${r.perArm * 2}.`);
      console.log("Count installs assigned before first exposure, not paywall views. Add time for the full trial and payment window.");
      break;
    }
    case "sample-size-mean": {
      const r = sampleSizeMean({ sd: num(o, "sd"), delta: num(o, "delta"), alpha: num(o, "alpha", 0.05), power: num(o, "power", 0.8) });
      console.log(`Assigned installs needed per arm: ${r.perArm}. Use the sd of revenue per assigned install from your own past cohort (many zeros, long tail).`);
      break;
    }
    case "mde": {
      const b = num(o, "baseline"), n = num(o, "installs-per-arm");
      const r = mde({ baseline: b, installsPerArm: n, alpha: num(o, "alpha", 0.05), power: num(o, "power", 0.8) });
      console.log(r.lift === null ? `With ${n} installs per arm, even a huge lift is not detectable at baseline ${pct(b)}.` : `With ${n} installs per arm and baseline ${pct(b)}, the smallest detectable relative lift is about +${(r.lift * 100).toFixed(1)}% (${pct(b)} to ${pct(b * (1 + r.lift))}). Smaller real effects will usually look like noise.`);
      break;
    }
    case "duration": {
      const d = duration({ baseline: num(o, "baseline"), lift: num(o, "lift"), dailyInstalls: num(o, "daily-installs"), trialDays: num(o, "trial-days", 7), paymentWindowDays: num(o, "payment-window-days", 7), alpha: num(o, "alpha", 0.05), power: num(o, "power", 0.8) });
      console.log(`Per arm ${d.perArm}. Days to fill both arms: ${d.fillDays}. Plus trial and payment window: about ${d.totalDays} days (${(d.totalDays / 30).toFixed(1)} months).${d.totalDays > 90 ? " Over 3 months: see the low-traffic rule in metrics-experiments.md." : ""}`);
      break;
    }
    case "savings": {
      const s = savings(num(o, "monthly"), num(o, "annual"));
      console.log(`Savings vs 12 monthly payments: ${pct(s)}. Display floor rounded down: ${Math.floor(s * 100)}%. ${s < 0.1 ? "Under 10%: hide the badge." : "Show only if plans are comparable and the monthly price is real."}`);
      break;
    }
    case "r0": {
      console.log(`R0 (upfront gross revenue per install) = ${r0({ nm: num(o, "nm"), pm: num(o, "pm"), na: num(o, "na"), pa: num(o, "pa"), installs: num(o, "installs") }).toFixed(4)}. Excludes renewals, refunds, fees and taxes.`);
      break;
    }
    case "decompose": {
      const d = decompose({ installs: num(o, "installs"), trials: num(o, "trials"), paid: num(o, "paid") });
      console.log(`Trial start ${pct(d.trialRate)} x trial-to-paid ${pct(d.trialToPaid)} = install-to-paid ${pct(d.installToPaid)}`);
      break;
    }
    case "compare": {
      const a = decompose({ installs: num(o, "installs-a"), trials: num(o, "trials-a"), paid: num(o, "paid-a") });
      const b = decompose({ installs: num(o, "installs-b"), trials: num(o, "trials-b"), paid: num(o, "paid-b") });
      const rel = (x, y) => ((y / x - 1) * 100).toFixed(1) + "%";
      console.log(`A: trial ${pct(a.trialRate)}, trial-to-paid ${pct(a.trialToPaid)}, install-to-paid ${pct(a.installToPaid)}`);
      console.log(`B: trial ${pct(b.trialRate)}, trial-to-paid ${pct(b.trialToPaid)}, install-to-paid ${pct(b.installToPaid)}`);
      console.log(`Change B vs A: trial rate ${rel(a.trialRate, b.trialRate)}, trial-to-paid ${rel(a.trialToPaid, b.trialToPaid)}, install-to-paid ${rel(a.installToPaid, b.installToPaid)}`);
      if (b.trialRate > a.trialRate && b.installToPaid < a.installToPaid) console.log("FALSE WIN: trial starts up, paid per install down.");
      break;
    }
    case "selftest": {
      const eq = (x, y, t, m) => { if (Math.abs(x - y) > t) { console.error("FAIL " + m, x, y); process.exit(1); } };
      eq(zInv(0.975), 1.959964, 1e-5, "z .975");
      eq(zInv(0.8), 0.841621, 1e-5, "z .8");
      eq(savings(9.99, 59.99), 0.4995, 1e-3, "savings paper example");
      eq(decompose({ installs: 1000, trials: 100, paid: 50 }).installToPaid, 0.05, 1e-12, "table A");
      eq(decompose({ installs: 1000, trials: 150, paid: 45 }).installToPaid, 0.045, 1e-12, "table B");
      eq(sampleSizeProportion({ baseline: 0.1, lift: 0.2 }).perArm, 3841, 5, "n 10% to 12%");
      eq(sampleSizeProportion({ baseline: 0.05, lift: 0.2 }).perArm, 8158, 5, "n 5% to 6%");
      eq(sampleSizeMean({ sd: 4, delta: 0.5 }).perArm, 1005, 3, "mean n");
      eq(r0({ nm: 30, pm: 10, na: 20, pa: 60, installs: 1000 }), 1.5, 1e-12, "r0");
      const m = mde({ baseline: 0.05, installsPerArm: 8158 }).lift;
      eq(m, 0.2, 0.002, "mde inverts sample size");
      const du = duration({ baseline: 0.05, lift: 0.2, dailyInstalls: 65 });
      eq(du.fillDays, 252, 1, "duration fill days");
      const thrown = (f) => { try { f(); return false; } catch { return true; } };
      if (!thrown(() => decompose({ installs: 1000, trials: 0, paid: 0 }))) { console.error("FAIL zero-trial guard"); process.exit(1); }
      if (!thrown(() => r0({ nm: 1, pm: 1, na: 1, pa: 1, installs: 0 }))) { console.error("FAIL zero-install guard"); process.exit(1); }
      const cmp = decompose({ installs: 1000, trials: 150, paid: 45 }), base = decompose({ installs: 1000, trials: 100, paid: 50 });
      if (!(cmp.trialRate > base.trialRate && cmp.installToPaid < base.installToPaid)) { console.error("FAIL false-win case"); process.exit(1); }
      console.log("selftest ok");
      break;
    }
    default:
      console.log("Commands: sample-size, mde, duration, sample-size-mean, savings, r0, decompose, compare, selftest. See header of this file.");
      process.exitCode = 2;
  }
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try { main(); } catch (e) { console.error("Error: " + e.message); process.exit(1); }
}
