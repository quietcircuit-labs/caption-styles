// Easing curves, and `tween` to use them. An .ass file can only animate in straight lines,
// so a curve is written as a few short straight steps.

import { mix } from './ass.js';

const { PI, sin, cos, exp } = Math;

export const ease = {
  linear: t => t,
  in: t => t ** 3,
  out: t => 1 - (1 - t) ** 3,
  inOut: t => t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2,
  /** Overshoots a little, then settles. */
  back: t => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2,
  /** Overshoots and rings like a spring. */
  spring: t => t >= 1 ? 1 : 1 - exp(-6 * t) * cos(PI * 3.2 * t),
  /** Lands and bounces like a ball. */
  bounce: t => {
    const n = 7.5625, d = 2.75;
    if (t < 1 / d) return n * t * t;
    if (t < 2 / d) return n * (t -= 1.5 / d) * t + 0.75;
    if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + 0.9375;
    return n * (t -= 2.625 / d) * t + 0.984375;
  },
};

/** Value part-way between a and b. Numbers, hex colours and arrays of numbers all work. */
export const between = (a, b, t) =>
  typeof a === 'string' ? mix(a, b, t)
    : Array.isArray(a) ? a.map((v, i) => v + (b[i] - v) * t)
      : a + (b - a) * t;

/**
 * Animate properties from one state to another.
 *   c.text(word, { ...tween({ scale: 0.4 }, { scale: 1 }, { ms: 240, curve: ease.back }) })
 * Spread the result into c.text or c.shape. Join several with `chain`.
 */
export function tween(from, to, { ms = 200, delay = 0, curve = ease.linear } = {}) {
  const steps = curve === ease.linear ? 1 : Math.max(2, Math.round(ms / 33));
  const anim = [];
  for (let i = 1; i <= steps; i++) {
    const at = {};
    for (const key of Object.keys(to)) at[key] = between(from[key], to[key], curve(i / steps));
    anim.push([delay + ms * (i - 1) / steps, delay + ms * i / steps, at]);
  }
  return { ...from, anim };
}

/** Merge tweens. The first one sets the starting look, later ones only add motion. */
export function chain(...tweens) {
  const [first, ...rest] = tweens;
  return { ...first, anim: [...first.anim, ...rest.flatMap(t => t.anim)] };
}

export { sin, cos, PI };
