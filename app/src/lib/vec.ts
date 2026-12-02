export type V3 = [number, number, number];

export const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const scale = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k];
export const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a: V3, b: V3): V3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
export const len = (a: V3) => Math.hypot(a[0], a[1], a[2]);
export const norm = (a: V3): V3 => {
  const l = len(a);
  return l < 1e-9 ? [0, 0, 0] : scale(a, 1 / l);
};
export const angle = (a: V3, b: V3) => {
  const d = len(a) * len(b);
  if (d < 1e-9) return 0;
  return Math.acos(Math.max(-1, Math.min(1, dot(a, b) / d)));
};
/** projection of a onto b */
export const proj = (a: V3, b: V3): V3 => {
  const bb = dot(b, b);
  return bb < 1e-9 ? [0, 0, 0] : scale(b, dot(a, b) / bb);
};
export const det3 = (a: V3, b: V3, c: V3) => dot(a, cross(b, c));
export const lerp = (a: V3, b: V3, t: number): V3 => add(scale(a, 1 - t), scale(b, t));
export const round = (a: V3, step: number): V3 => [
  Math.round(a[0] / step) * step,
  Math.round(a[1] / step) * step,
  Math.round(a[2] / step) * step,
];
export const comb = (vs: V3[], cs: number[]): V3 =>
  vs.reduce<V3>((acc, v, i) => add(acc, scale(v, cs[i] ?? 0)), [0, 0, 0]);

export const fmt = (n: number, d = 2) => {
  const s = (Math.abs(n) < 5e-3 ? 0 : n).toFixed(d);
  return s === "-0.00" ? "0.00" : s;
};
export const fmtV = (v: V3, d = 2) => `(${v.map((x) => fmt(x, d)).join(", ")})`;

/** Columns -> M·x */
export const apply = (cols: V3[], x: V3): V3 => comb(cols, x);

/**
 * Coefficients c such that sum c_i vs_i is the closest point to t.
 * 3 vectors: exact (Cramer). 2 vectors: least squares. Returns null if dependent.
 */
export function solveCombo(vs: V3[], t: V3): number[] | null {
  if (vs.length === 3) {
    const [a, b, c] = vs;
    const d = det3(a, b, c);
    if (Math.abs(d) < 1e-6) return null;
    return [det3(t, b, c) / d, det3(a, t, c) / d, det3(a, b, t) / d];
  }
  const [a, b] = vs;
  const aa = dot(a, a), ab = dot(a, b), bb = dot(b, b);
  const d = aa * bb - ab * ab;
  if (Math.abs(d) < 1e-6) return null;
  const ra = dot(a, t), rb = dot(b, t);
  return [(ra * bb - rb * ab) / d, (aa * rb - ab * ra) / d];
}

export const rankOf = (vs: V3[]): number => {
  if (vs.length === 3 && Math.abs(det3(vs[0], vs[1], vs[2])) > 1e-6) return 3;
  for (let i = 0; i < vs.length; i++)
    for (let j = i + 1; j < vs.length; j++)
      if (len(cross(vs[i], vs[j])) > 1e-6) return 2;
  return vs.some((v) => len(v) > 1e-6) ? 1 : 0;
};
