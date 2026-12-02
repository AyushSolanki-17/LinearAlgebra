"use client";

import {
  AngleArc, Arrow, COLORS, Dot, Handle, Label, Parallelepiped, Quad, Seg, SpanLine, SpanPlane,
} from "./primitives";
import type { S, SetS } from "./state";
import {
  add, apply, comb, cross, dot, len, lerp, norm, proj, rankOf, scale, sub, type V3,
} from "@/lib/vec";

type P = { s: S; set: SetS };

const O: V3 = [0, 0, 0];

/** Normal of the plane spanned by a rank-2 set of vectors. */
function planeNormal(vs: V3[]): V3 {
  let best: V3 = [0, 0, 1];
  let bl = 0;
  for (let i = 0; i < vs.length; i++)
    for (let j = i + 1; j < vs.length; j++) {
      const n = cross(vs[i], vs[j]);
      if (len(n) > bl) { bl = len(n); best = n; }
    }
  return best;
}
const off = (p: V3, d = 0.35): V3 => add(p, [d, d, d]);

/* ---------------- Vector addition ---------------- */
export function AddScene({ s, set }: P) {
  const v = s.subtract ? scale(s.v, -1) : s.v;
  const r = add(s.u, v);
  return (
    <>
      <Arrow to={s.u} color={COLORS.u} />
      <Arrow to={s.v} color={COLORS.v} opacity={s.subtract ? 0.35 : 1} />
      {s.subtract && <Arrow to={v} color={COLORS.v} />}
      <Arrow to={r} color={COLORS.result} width={0.045} />
      {s.tipToTail && <Arrow from={s.u} to={r} color={COLORS.v} opacity={0.5} width={0.025} />}
      {s.parallelogram && (
        <>
          <Seg a={v} b={r} color={COLORS.u} dashed />
          {!s.tipToTail && <Seg a={s.u} b={r} color={COLORS.v} dashed />}
          <Quad pts={[O, s.u, r, v]} color={COLORS.result} opacity={0.1} />
        </>
      )}
      <Label position={off(s.u, 0.2)} text="u" color={COLORS.u} />
      <Label position={off(s.v, 0.2)} text="v" color={COLORS.v} />
      <Label position={off(r, 0.25)} text={s.subtract ? "u − v" : "u + v"} color={COLORS.result} />
      <Handle position={s.u} color={COLORS.u} snap={s.snap} onChange={(p) => set({ u: p })} />
      <Handle position={s.v} color={COLORS.v} snap={s.snap} onChange={(p) => set({ v: p })} />
    </>
  );
}

/* ---------------- Linear combinations ---------------- */
export function LinCombScene({ s, set }: P) {
  const vs: V3[] = s.useW ? [s.u, s.v, s.w] : [s.u, s.v];
  const cs = s.useW ? [s.a, s.b, s.c] : [s.a, s.b];
  const cols = [COLORS.u, COLORS.v, COLORS.w];
  const names = ["u", "v", "w"];
  const scaled = vs.map((v, i) => scale(v, cs[i]));
  const r = comb(vs, cs);
  const rank = rankOf(vs);

  // partial sums for tip-to-tail
  const starts: V3[] = [];
  let acc: V3 = O;
  scaled.forEach((sv) => {
    starts.push(acc);
    acc = add(acc, sv);
  });

  const lattice: V3[] = [];
  if (s.showLattice && rank >= 2) {
    const R = [-4, -3, -2, -1, 0, 1, 2, 3, 4];
    for (const i of R)
      for (const j of R) {
        if (s.useW && rank === 3) {
          for (const k of [-2, -1, 0, 1, 2]) lattice.push(comb(vs, [i, j, k]));
        } else if (!s.useW || rank < 3) {
          lattice.push(comb(vs.slice(0, 2), [i, j]));
        }
      }
  }

  return (
    <>
      {s.showSpan && rank === 1 && <SpanLine dir={vs.find((v) => len(v) > 1e-6) ?? [1, 0, 0]} color={COLORS.result} />}
      {s.showSpan && rank === 2 && <SpanPlane normal={planeNormal(vs)} color={COLORS.result} />}
      {lattice.map((p, i) => (
        <Dot key={i} position={p} color={COLORS.result} size={0.04} />
      ))}

      {vs.map((v, i) => (
        <Arrow key={`b${i}`} to={v} color={cols[i]} opacity={0.3} width={0.02} />
      ))}
      {s.showSteps ? (
        scaled.map((sv, i) => (
          <Arrow key={i} from={starts[i]} to={add(starts[i], sv)} color={cols[i]} width={0.04} />
        ))
      ) : (
        scaled.map((sv, i) => <Arrow key={i} to={sv} color={cols[i]} width={0.04} />)
      )}
      <Arrow to={r} color={COLORS.result} width={0.05} />
      <Label position={off(r, 0.25)} text="r" color={COLORS.result} />
      {vs.map((v, i) => (
        <Label key={i} position={off(v, 0.2)} text={names[i]} color={cols[i]} />
      ))}

      {s.showTarget && (
        <>
          <Dot position={s.target} color={COLORS.ink} size={0.1} />
          <Label position={off(s.target, 0.3)} text="target t" color={COLORS.ink} />
          <Seg a={r} b={s.target} color={COLORS.ink} dashed opacity={0.6} />
          <Handle position={s.target} color={COLORS.ink} snap={s.snap} onChange={(p) => set({ target: p })} />
        </>
      )}

      {vs.map((v, i) => (
        <Handle
          key={`h${i}`}
          position={v}
          color={cols[i]}
          snap={s.snap}
          onChange={(p) => set(i === 0 ? { u: p } : i === 1 ? { v: p } : { w: p })}
        />
      ))}
    </>
  );
}

/* ---------------- Dot product ---------------- */
export function DotScene({ s, set }: P) {
  const [from, onto] = s.showProjOnU ? [s.v, s.u] : [s.u, s.v];
  const p = proj(from, onto);
  const perp = Math.abs(dot(s.u, s.v)) < 0.05;
  const ontoColor = s.showProjOnU ? COLORS.u : COLORS.v;

  // right-angle marker at the foot of the projection
  const e1 = norm(onto);
  const e2 = norm(sub(from, p));
  const m = 0.25;
  const sgn = dot(from, onto) >= 0 ? 1 : -1;
  const showRA = len(sub(from, p)) > 0.05 && len(p) > 0.05;

  return (
    <>
      <Arrow to={s.u} color={COLORS.u} />
      <Arrow to={s.v} color={COLORS.v} />
      <SpanLine dir={onto} color={ontoColor} />
      <Seg a={from} b={p} color={COLORS.ink} dashed />
      <Arrow to={p} color={COLORS.result} width={0.05} />
      {showRA && (
        <>
          <Seg a={add(p, scale(e1, -m * sgn))} b={add(add(p, scale(e1, -m * sgn)), scale(e2, m))} color={COLORS.ink} opacity={0.7} width={1} />
          <Seg a={add(p, scale(e2, m))} b={add(add(p, scale(e1, -m * sgn)), scale(e2, m))} color={COLORS.ink} opacity={0.7} width={1} />
        </>
      )}
      <AngleArc a={s.u} b={s.v} r={0.9} color={perp ? "#69db7c" : COLORS.aux} />
      <Label position={off(s.u, 0.2)} text="u" color={COLORS.u} />
      <Label position={off(s.v, 0.2)} text="v" color={COLORS.v} />
      <Label position={add(p, [0.1, 0.1, 0.4])} text={s.showProjOnU ? "proj_u v" : "proj_v u"} color={COLORS.result} />
      <Dot position={p} color={COLORS.result} size={0.07} />
      <Handle position={s.u} color={COLORS.u} snap={s.snap} onChange={(q) => set({ u: q })} />
      <Handle position={s.v} color={COLORS.v} snap={s.snap} onChange={(q) => set({ v: q })} />
    </>
  );
}

/* ---------------- Cross product ---------------- */
export function CrossScene({ s, set }: P) {
  const n = cross(s.u, s.v);
  const vol = dot(s.w, n);
  return (
    <>
      <Arrow to={s.u} color={COLORS.u} />
      <Arrow to={s.v} color={COLORS.v} />
      <Quad pts={[O, s.u, add(s.u, s.v), s.v]} color={COLORS.aux} opacity={0.25} />
      <Seg a={s.v} b={add(s.u, s.v)} color={COLORS.u} dashed />
      <Seg a={s.u} b={add(s.u, s.v)} color={COLORS.v} dashed />
      <Arrow to={n} color={COLORS.result} width={0.05} />
      <Seg a={O} b={scale(n, -1)} color={COLORS.result} dashed opacity={0.25} />
      <AngleArc a={s.u} b={s.v} r={0.7} color={COLORS.aux} />
      <Label position={off(s.u, 0.2)} text="u" color={COLORS.u} />
      <Label position={off(s.v, 0.2)} text="v" color={COLORS.v} />
      <Label position={add(n, [0.2, 0.2, 0.4])} text="u × v" color={COLORS.result} />
      <Handle position={s.u} color={COLORS.u} snap={s.snap} onChange={(q) => set({ u: q })} />
      <Handle position={s.v} color={COLORS.v} snap={s.snap} onChange={(q) => set({ v: q })} />
      {s.showTriple && (
        <>
          <Arrow to={s.w} color={COLORS.w} />
          <Label position={off(s.w, 0.2)} text="w" color={COLORS.w} />
          <Parallelepiped a={s.u} b={s.v} c={s.w} color={vol >= 0 ? COLORS.w : "#ff922b"} opacity={0.1} />
          <Handle position={s.w} color={COLORS.w} snap={s.snap} onChange={(q) => set({ w: q })} />
        </>
      )}
    </>
  );
}

/* ---------------- Matrix transformation ---------------- */
export function MatrixScene({ s, set }: P) {
  const I: V3[] = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
  const cols = s.cols.map((c, i) => lerp(I[i], c, s.blend)) as [V3, V3, V3];
  const ax = apply(cols, s.x);
  const d = dot(cols[0], cross(cols[1], cols[2]));
  const col = d < -1e-6 ? "#ff922b" : COLORS.aux;
  return (
    <>
      <Parallelepiped a={I[0]} b={I[1]} c={I[2]} color="#8b93a7" opacity={0.06} />
      <Parallelepiped a={cols[0]} b={cols[1]} c={cols[2]} color={col} opacity={0.16} />
      <Arrow to={cols[0]} color={COLORS.u} width={0.035} />
      <Arrow to={cols[1]} color={COLORS.v} width={0.035} />
      <Arrow to={cols[2]} color={COLORS.w} width={0.035} />
      <Label position={off(cols[0], 0.2)} text="Ai" color={COLORS.u} />
      <Label position={off(cols[1], 0.2)} text="Aj" color={COLORS.v} />
      <Label position={off(cols[2], 0.2)} text="Ak" color={COLORS.w} />
      <Arrow to={s.x} color={COLORS.ink} opacity={0.45} width={0.02} />
      <Arrow to={ax} color={COLORS.result} width={0.045} />
      <Seg a={s.x} b={ax} color={COLORS.result} dashed opacity={0.4} />
      <Label position={off(s.x, 0.2)} text="x" color={COLORS.ink} />
      <Label position={off(ax, 0.25)} text="Ax" color={COLORS.result} />
      <Handle position={s.x} color={COLORS.ink} snap={s.snap} onChange={(p) => set({ x: p })} />
    </>
  );
}
