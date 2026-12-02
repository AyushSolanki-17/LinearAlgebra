"use client";

import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import type { S, SetS, Mode } from "./state";
import { initialState } from "./state";
import { COLORS } from "./primitives";
import {
  add, angle, apply, comb, cross, det3, dot, fmt, fmtV, len, lerp, proj, rankOf, scale, solveCombo, sub, type V3,
} from "@/lib/vec";

/* ---------- small UI pieces (shadcn/ui underneath) ---------- */
function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="border-t border-border px-5 py-4 first:border-t-0">
      <h3 className="mb-3 text-sm font-semibold tracking-tight">{title}</h3>
      {children}
    </section>
  );
}

function VecInput({ label, color, value, onChange }: { label: string; color: string; value: V3; onChange: (v: V3) => void }) {
  return (
    <div className="mb-1.5 grid grid-cols-[1.4rem_repeat(3,minmax(0,1fr))] items-center gap-1.5">
      <span className="math text-lg leading-none" style={{ color }}>{label}</span>
      {value.map((x, i) => (
        <Input
          key={i}
          type="number"
          step={0.5}
          aria-label={`${label} ${"xyz"[i]}`}
          className="h-8 px-2 text-sm tabular-nums"
          value={Number.isFinite(x) ? Math.round(x * 100) / 100 : 0}
          onChange={(e) => {
            const n = [...value] as V3;
            n[i] = parseFloat(e.target.value) || 0;
            onChange(n);
          }}
        />
      ))}
    </div>
  );
}

function Coef({ label, color, value, min, max, step = 0.1, onChange }: {
  label: string; color?: string; value: number; min: number; max: number; step?: number; onChange: (v: number) => void;
}) {
  return (
    <div className="mb-2 grid grid-cols-[1.4rem_1fr_3rem] items-center gap-3">
      <span className="math text-lg leading-none" style={{ color }}>{label}</span>
      <Slider
        aria-label={label}
        min={min}
        max={max}
        step={step}
        value={[value]}
        onValueChange={(v) => onChange(Array.isArray(v) ? v[0] : (v as number))}
      />
      <span className="text-right text-sm tabular-nums">{fmt(value, 2)}</span>
    </div>
  );
}

function Check({ label, checked, onChange }: { label: string; checked: boolean; onChange: (b: boolean) => void }) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-3 py-1.5 text-sm">
      <span>{label}</span>
      <Switch size="sm" checked={checked} onCheckedChange={(b) => onChange(Boolean(b))} />
    </label>
  );
}

function Btns({ children }: { children: ReactNode }) {
  return <div className="my-2 flex flex-wrap gap-1.5">{children}</div>;
}
function Chip({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return (
    <Button type="button" variant="outline" size="sm" onClick={onClick}>
      {children}
    </Button>
  );
}

function Row({ k, v, color }: { k: string; v: string; color?: string }) {
  return (
    <div className="flex items-baseline justify-between gap-4 py-1 text-sm">
      <span className="text-muted-foreground">{k}</span>
      <span className="text-right tabular-nums" style={{ color }}>{v}</span>
    </div>
  );
}

function Note({ children }: { children: ReactNode }) {
  return <p className="px-5 pb-4 pt-1 text-[13px] leading-relaxed text-muted-foreground">{children}</p>;
}

/* ---------- mode panels ---------- */
type P = { s: S; set: SetS };

function AddPanel({ s, set }: P) {
  const v = s.subtract ? scale(s.v, -1) : s.v;
  const r = add(s.u, v);
  return (
    <>
      <Section title="Vectors">
        <VecInput label="u" color={COLORS.u} value={s.u} onChange={(u) => set({ u })} />
        <VecInput label="v" color={COLORS.v} value={s.v} onChange={(v) => set({ v })} />
        <Check label="Subtract (u − v)" checked={s.subtract} onChange={(subtract) => set({ subtract })} />
        <Check label="Tip-to-tail copy" checked={s.tipToTail} onChange={(tipToTail) => set({ tipToTail })} />
        <Check label="Parallelogram" checked={s.parallelogram} onChange={(parallelogram) => set({ parallelogram })} />
      </Section>
      <Section title="Result">
        <Row k={s.subtract ? "u − v" : "u + v"} v={fmtV(r)} color={COLORS.result} />
        <Row k="|u|" v={fmt(len(s.u))} />
        <Row k="|v|" v={fmt(len(s.v))} />
        <Row k="|result|" v={fmt(len(r))} />
        <Row k="triangle ineq." v={`${fmt(len(r))} ≤ ${fmt(len(s.u) + len(s.v))}`} />
      </Section>
      <Note>Add by components, or by placing v at the tip of u. Both give the diagonal of the parallelogram. Drag the spheres.</Note>
    </>
  );
}

function LinCombPanel({ s, set }: P) {
  const vs: V3[] = s.useW ? [s.u, s.v, s.w] : [s.u, s.v];
  const cs = s.useW ? [s.a, s.b, s.c] : [s.a, s.b];
  const r = comb(vs, cs);
  const rank = rankOf(vs);
  const sol = solveCombo(vs, s.target);
  const resid = len(sub(s.target, comb(vs, sol ?? cs)));
  const spanText = rank === 3 ? "all of ℝ³" : rank === 2 ? "a plane through 0" : rank === 1 ? "a line through 0" : "just {0}";
  return (
    <>
      <Section title="Vectors">
        <VecInput label="u" color={COLORS.u} value={s.u} onChange={(u) => set({ u })} />
        <VecInput label="v" color={COLORS.v} value={s.v} onChange={(v) => set({ v })} />
        {s.useW && <VecInput label="w" color={COLORS.w} value={s.w} onChange={(w) => set({ w })} />}
        <Check label="Use a third vector w" checked={s.useW} onChange={(useW) => set({ useW })} />
      </Section>
      <Section title="Coefficients">
        <Coef label="a" color={COLORS.u} value={s.a} min={-4} max={4} onChange={(a) => set({ a })} />
        <Coef label="b" color={COLORS.v} value={s.b} min={-4} max={4} onChange={(b) => set({ b })} />
        {s.useW && <Coef label="c" color={COLORS.w} value={s.c} min={-4} max={4} onChange={(c) => set({ c })} />}
        <Btns>
          <Chip onClick={() => set({ a: 1, b: 0, c: 0 })}>1,0,0</Chip>
          <Chip onClick={() => set({ a: 0, b: 1, c: 0 })}>0,1,0</Chip>
          <Chip onClick={() => set({ a: 1, b: 1, c: 1 })}>1,1,1</Chip>
          <Chip onClick={() => set({ a: 0, b: 0, c: 0 })}>zero</Chip>
        </Btns>
      </Section>
      <Section title="Show">
        <Check label="Steps (tip-to-tail)" checked={s.showSteps} onChange={(showSteps) => set({ showSteps })} />
        <Check label="Span" checked={s.showSpan} onChange={(showSpan) => set({ showSpan })} />
        <Check label="Integer lattice a·u + b·v" checked={s.showLattice} onChange={(showLattice) => set({ showLattice })} />
        <Check label="Target vector t" checked={s.showTarget} onChange={(showTarget) => set({ showTarget })} />
      </Section>
      {s.showTarget && (
        <Section title="Can we reach t?">
          <VecInput label="t" color={COLORS.ink} value={s.target} onChange={(target) => set({ target })} />
          <Button
            className="mb-2 w-full"
            disabled={!sol}
            onClick={() => sol && set({ a: sol[0], b: sol[1], c: sol[2] ?? s.c })}
          >
            Solve for coefficients
          </Button>
          <Row k="solution" v={sol ? `(${sol.map((x) => fmt(x)).join(", ")})` : "none (dependent)"} />
          <Row
            k="distance to t"
            v={fmt(resid, 3)}
            color={resid < 1e-6 ? "#69db7c" : "#ff922b"}
          />
          <Note>
            {sol && resid < 1e-6
              ? "t is in the span: Solve → r lands exactly on t."
              : "t is not in the span. The solver gives the closest point (a projection onto the span)."}
          </Note>
        </Section>
      )}
      <Section title="Result">
        <Row
          k="r"
          v={`${fmt(s.a)}u ${s.b < 0 ? "−" : "+"} ${fmt(Math.abs(s.b))}v${s.useW ? ` ${s.c < 0 ? "−" : "+"} ${fmt(Math.abs(s.c))}w` : ""}`}
        />
        <Row k="= " v={fmtV(r)} color={COLORS.result} />
        <Row k="rank" v={String(rank)} />
        <Row k="span" v={spanText} />
        {s.useW && <Row k="det[u v w]" v={fmt(det3(s.u, s.v, s.w))} />}
        <Row k="independent?" v={rank === vs.length ? "yes" : "no"} color={rank === vs.length ? "#69db7c" : "#ff922b"} />
      </Section>
      <Note>Make w a combination of u and v (e.g. w = u + v) to see the span collapse from ℝ³ to a plane.</Note>
    </>
  );
}

function DotPanel({ s, set }: P) {
  const d = dot(s.u, s.v);
  const th = angle(s.u, s.v);
  const [from, onto] = s.showProjOnU ? [s.v, s.u] : [s.u, s.v];
  const p = proj(from, onto);
  const kind = Math.abs(d) < 0.05 ? "orthogonal (90°)" : d > 0 ? "acute (same side)" : "obtuse (opposite side)";
  return (
    <>
      <Section title="Vectors">
        <VecInput label="u" color={COLORS.u} value={s.u} onChange={(u) => set({ u })} />
        <VecInput label="v" color={COLORS.v} value={s.v} onChange={(v) => set({ v })} />
        <Btns>
          <Chip onClick={() => set({ v: [-s.u[1], s.u[0], 0] })}>make v ⟂ u</Chip>
          <Chip onClick={() => set({ v: [...s.u] as V3 })}>v = u</Chip>
          <Chip onClick={() => set({ v: scale(s.u, -1) })}>v = −u</Chip>
        </Btns>
        <Check label="Project v onto u (instead of u onto v)" checked={s.showProjOnU} onChange={(showProjOnU) => set({ showProjOnU })} />
      </Section>
      <Section title="Dot product">
        <Row k="u · v" v={fmt(d)} color={COLORS.result} />
        <Row k="|u||v|cos θ" v={`${fmt(len(s.u))} · ${fmt(len(s.v))} · ${fmt(Math.cos(th), 3)}`} />
        <Row k="θ" v={`${fmt((th * 180) / Math.PI, 1)}°`} />
        <Row k="type" v={kind} />
      </Section>
      <Section title="Projection">
        <Row k={s.showProjOnU ? "proj_u v" : "proj_v u"} v={fmtV(p)} color={COLORS.result} />
        <Row k="signed length" v={fmt(len(onto) < 1e-9 ? 0 : dot(from, onto) / len(onto))} />
        <Row k="residual ⟂" v={fmtV(sub(from, p))} />
      </Section>
      <Note>The dot product is |u|·(length of v's shadow on u). Its sign tells you whether the vectors point the same way; zero means perpendicular.</Note>
    </>
  );
}

function CrossPanel({ s, set }: P) {
  const n = cross(s.u, s.v);
  const th = angle(s.u, s.v);
  return (
    <>
      <Section title="Vectors">
        <VecInput label="u" color={COLORS.u} value={s.u} onChange={(u) => set({ u })} />
        <VecInput label="v" color={COLORS.v} value={s.v} onChange={(v) => set({ v })} />
        <Check label="Triple product with w (volume)" checked={s.showTriple} onChange={(showTriple) => set({ showTriple })} />
        {s.showTriple && <VecInput label="w" color={COLORS.w} value={s.w} onChange={(w) => set({ w })} />}
      </Section>
      <Section title="Cross product">
        <Row k="u × v" v={fmtV(n)} color={COLORS.result} />
        <Row k="|u × v| = area" v={fmt(len(n))} />
        <Row k="|u||v| sin θ" v={fmt(len(s.u) * len(s.v) * Math.sin(th))} />
        <Row k="n · u" v={fmt(dot(n, s.u))} />
        <Row k="n · v" v={fmt(dot(n, s.v))} />
        <Row k="v × u" v={fmtV(scale(n, -1))} />
      </Section>
      {s.showTriple && (
        <Section title="Triple product">
          <Row k="w · (u × v)" v={fmt(dot(s.w, n))} color={COLORS.result} />
          <Row k="volume" v={fmt(Math.abs(dot(s.w, n)))} />
          <Row k="orientation" v={dot(s.w, n) >= 0 ? "right-handed" : "left-handed"} />
        </Section>
      )}
      <Note>u × v is perpendicular to both. Its length is the parallelogram's area, and its direction follows the right-hand rule. Swap the vectors and it flips.</Note>
    </>
  );
}

const PRESETS: { name: string; cols: [V3, V3, V3] }[] = [
  { name: "Identity", cols: [[1, 0, 0], [0, 1, 0], [0, 0, 1]] },
  { name: "Rotate z 45°", cols: [[Math.SQRT1_2, Math.SQRT1_2, 0], [-Math.SQRT1_2, Math.SQRT1_2, 0], [0, 0, 1]] },
  { name: "Rotate x 90°", cols: [[1, 0, 0], [0, 0, 1], [0, -1, 0]] },
  { name: "Scale", cols: [[2, 0, 0], [0, 0.5, 0], [0, 0, 1.5]] },
  { name: "Shear", cols: [[1, 0, 0], [1, 1, 0], [0, 0, 1]] },
  { name: "Reflect z", cols: [[1, 0, 0], [0, 1, 0], [0, 0, -1]] },
  { name: "Project onto xy", cols: [[1, 0, 0], [0, 1, 0], [0, 0, 0]] },
  { name: "Singular (rank 2)", cols: [[1, 0, 1], [0, 1, 1], [1, 1, 2]] },
];

function MatrixPanel({ s, set }: P) {
  const I: V3[] = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
  const cols = s.cols.map((c, i) => lerp(I[i], c, s.blend)) as [V3, V3, V3];
  const d = det3(cols[0], cols[1], cols[2]);
  const rank = rankOf(cols);
  const setCol = (i: number, j: number, val: number) => {
    const next = s.cols.map((c) => [...c]) as [V3, V3, V3];
    next[j][i] = val;
    set({ cols: next });
  };
  return (
    <>
      <Section title="Matrix A">
        <p className="-mt-1 mb-2 text-[13px] text-muted-foreground">Each column is where <span className="math">i</span>, <span className="math">j</span>, <span className="math">k</span> land.</p>
        <div className="grid grid-cols-3 gap-1.5">
          {[0, 1, 2].map((r) =>
            [0, 1, 2].map((c) => (
              <Input
                key={`${r}${c}`}
                type="number"
                step={0.25}
                aria-label={`A row ${r + 1} column ${c + 1}`}
                className="h-8 px-2 text-center text-sm tabular-nums"
                style={{ boxShadow: `inset 0 -2px 0 ${[COLORS.u, COLORS.v, COLORS.w][c]}` }}
                value={Math.round(s.cols[c][r] * 1000) / 1000}
                onChange={(e) => setCol(r, c, parseFloat(e.target.value) || 0)}
              />
            )),
          )}
        </div>
        <Btns>
          {PRESETS.map((p) => (
            <Chip key={p.name} onClick={() => set({ cols: p.cols })}>{p.name}</Chip>
          ))}
        </Btns>
      </Section>
      <Section title="Blend from identity to A">
        <Coef label="t" value={s.blend} min={0} max={1} step={0.01} onChange={(blend) => set({ blend })} />
      </Section>
      <Section title="Test vector">
        <VecInput label="x" color={COLORS.ink} value={s.x} onChange={(x) => set({ x })} />
        <Row k="Ax" v={fmtV(apply(cols, s.x))} color={COLORS.result} />
        <Row k="Ax = x₁·col₁ + x₂·col₂ + x₃·col₃" v="" />
      </Section>
      <Section title="Properties">
        <Row k="det A" v={fmt(d)} color={d < 0 ? "#ff922b" : COLORS.result} />
        <Row k="rank" v={String(rank)} />
        <Row k="invertible?" v={Math.abs(d) > 1e-6 ? "yes" : "no (space collapses)"} color={Math.abs(d) > 1e-6 ? "#69db7c" : "#ff922b"} />
        <Row k="orientation" v={Math.abs(d) < 1e-6 ? "—" : d > 0 ? "preserved" : "flipped (orange)"} />
      </Section>
      <Note>The faint cube is the unit cube. The colored box is its image; its volume is |det A|. Each column is a linear combination target: Ax is a combination of the columns.</Note>
    </>
  );
}

const MODES: { id: Mode; label: string; hint: string }[] = [
  { id: "add", label: "Addition", hint: "u + v" },
  { id: "lincomb", label: "Linear combos", hint: "au + bv + cw" },
  { id: "dot", label: "Dot product", hint: "u · v" },
  { id: "cross", label: "Cross product", hint: "u × v" },
  { id: "matrix", label: "Matrix map", hint: "Ax" },
];
export { MODES };

export function Panel({ s, set }: P) {
  return (
    <div className="pb-8">
      {s.mode === "add" && <AddPanel s={s} set={set} />}
      {s.mode === "lincomb" && <LinCombPanel s={s} set={set} />}
      {s.mode === "dot" && <DotPanel s={s} set={set} />}
      {s.mode === "cross" && <CrossPanel s={s} set={set} />}
      {s.mode === "matrix" && <MatrixPanel s={s} set={set} />}
      <Section title="Display">
        <Check label="Grid" checked={s.grid} onChange={(grid) => set({ grid })} />
        <Check label="Axis numbers" checked={s.axisNumbers} onChange={(axisNumbers) => set({ axisNumbers })} />
        <Check label="Snap dragging to 0.5" checked={s.snap} onChange={(snap) => set({ snap })} />
        <Btns>
          <Chip onClick={() => set({ ...initialState, mode: s.mode, theme: s.theme })}>Reset everything</Chip>
        </Btns>
      </Section>
    </div>
  );
}
