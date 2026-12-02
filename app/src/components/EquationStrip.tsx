"use client";

import type { ReactNode } from "react";
import { COLORS } from "./primitives";
import type { S } from "./state";
import {
  add, angle, apply, comb, cross, det3, dot, fmt, fmtV, len, lerp, proj, scale, type V3,
} from "@/lib/vec";

const T = ({ c, children }: { c: string; children: ReactNode }) => (
  <span className="math" style={{ color: c }}>{children}</span>
);
const Op = ({ children }: { children: ReactNode }) => <span className="mx-1.5 text-muted-foreground">{children}</span>;
const Num = ({ children }: { children: ReactNode }) => <span className="tabular-nums">{children}</span>;
const sgn = (x: number) => (x < 0 ? "−" : "+");

/** The live equation over the canvas: symbolic line on top, numbers beneath. */
export default function EquationStrip({ s }: { s: S }) {
  let symbolic: ReactNode = null;
  let numeric: ReactNode = null;

  if (s.mode === "add") {
    const v = s.subtract ? scale(s.v, -1) : s.v;
    const r = add(s.u, v);
    symbolic = (
      <>
        <T c={COLORS.u}>u</T>
        <Op>{s.subtract ? "−" : "+"}</Op>
        <T c={COLORS.v}>v</T>
        <Op>=</Op>
        <T c={COLORS.result}>r</T>
      </>
    );
    numeric = <Num>{fmtV(s.u)} {s.subtract ? "−" : "+"} {fmtV(s.v)} = {fmtV(r)}</Num>;
  }

  if (s.mode === "lincomb") {
    const vs: V3[] = s.useW ? [s.u, s.v, s.w] : [s.u, s.v];
    const cs = s.useW ? [s.a, s.b, s.c] : [s.a, s.b];
    const names = ["u", "v", "w"];
    const cols = [COLORS.u, COLORS.v, COLORS.w];
    const r = comb(vs, cs);
    symbolic = (
      <>
        {vs.map((_, i) => (
          <span key={i}>
            {i === 0 ? (cs[i] < 0 ? "−" : "") : <Op>{sgn(cs[i])}</Op>}
            <Num>{fmt(Math.abs(cs[i]), 1)}</Num>
            <T c={cols[i]}>{names[i]}</T>
          </span>
        ))}
        <Op>=</Op>
        <T c={COLORS.result}>r</T>
      </>
    );
    numeric = <Num>r = {fmtV(r)}</Num>;
  }

  if (s.mode === "dot") {
    const d = dot(s.u, s.v);
    const th = angle(s.u, s.v);
    symbolic = (
      <>
        <T c={COLORS.u}>u</T>
        <Op>·</Op>
        <T c={COLORS.v}>v</T>
        <Op>=</Op>
        <span className="text-[1.15em]" style={{ color: COLORS.result }}><Num>{fmt(d)}</Num></span>
      </>
    );
    numeric = (
      <Num>
        {fmt(len(s.u))} × {fmt(len(s.v))} × cos {fmt((th * 180) / Math.PI, 1)}° = {fmt(d)}
      </Num>
    );
  }

  if (s.mode === "cross") {
    const n = cross(s.u, s.v);
    symbolic = (
      <>
        <T c={COLORS.u}>u</T>
        <Op>×</Op>
        <T c={COLORS.v}>v</T>
        <Op>=</Op>
        <T c={COLORS.result}>n</T>
      </>
    );
    numeric = <Num>n = {fmtV(n)}, area = {fmt(len(n))}</Num>;
  }

  if (s.mode === "matrix") {
    const I: V3[] = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
    const cols = s.cols.map((c, i) => lerp(I[i], c, s.blend));
    const ax = apply(cols, s.x);
    const d = det3(cols[0], cols[1], cols[2]);
    symbolic = (
      <>
        <span className="math">A</span>
        <T c={COLORS.ink}>x</T>
        <Op>=</Op>
        <T c={COLORS.result}>Ax</T>
      </>
    );
    numeric = <Num>Ax = {fmtV(ax)}, det A = {fmt(d)}</Num>;
  }

  return (
    <div
      aria-live="polite"
      className="pointer-events-none absolute bottom-5 left-1/2 max-w-[calc(100%-2rem)] -translate-x-1/2 rounded-xl border border-border bg-card/90 px-5 py-3 text-center shadow-sm backdrop-blur"
    >
      <div className="whitespace-nowrap text-2xl leading-tight">{symbolic}</div>
      <div className="mt-0.5 whitespace-nowrap text-sm text-muted-foreground">{numeric}</div>
    </div>
  );
}
void proj;
