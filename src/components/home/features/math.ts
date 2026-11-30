/** Clamp a value to the unit interval. */
export const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

/** Smoothstep: ease a unit-interval progress in and out. */
export const smooth = (p: number) => p * p * (3 - 2 * p);

/** Linear interpolation between `a` and `b` by `t`. */
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Smoothstep a raw progress after clamping it to the unit interval. */
export const clampEase = (value: number) => smooth(clamp01(value));