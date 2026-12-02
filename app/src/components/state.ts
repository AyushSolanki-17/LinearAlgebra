import type { V3 } from "@/lib/vec";

export type Theme = "dark" | "light";
export type View = "3d" | "xy" | "xz" | "yz";
export type Mode = "add" | "lincomb" | "dot" | "cross" | "matrix";

export interface S {
  mode: Mode;
  u: V3;
  v: V3;
  w: V3;
  // vector addition
  subtract: boolean;
  tipToTail: boolean;
  parallelogram: boolean;
  // linear combinations
  a: number;
  b: number;
  c: number;
  useW: boolean;
  showSpan: boolean;
  showLattice: boolean;
  showSteps: boolean;
  showTarget: boolean;
  target: V3;
  // dot
  showProjOnU: boolean;
  // cross
  showTriple: boolean;
  // matrix (columns = images of i, j, k)
  cols: [V3, V3, V3];
  blend: number;
  x: V3;
  // view
  snap: boolean;
  grid: boolean;
  axisNumbers: boolean;
  theme: Theme;
  view: View;
  viewNonce: number;
}

export const initialState: S = {
  mode: "add",
  u: [3, 1, 0],
  v: [1, 3, 1],
  w: [0, 1, 3],
  subtract: false,
  tipToTail: true,
  parallelogram: true,
  a: 1.5,
  b: -1,
  c: 0.5,
  useW: false,
  showSpan: true,
  showLattice: true,
  showSteps: true,
  showTarget: false,
  target: [2, 3, 1],
  showProjOnU: false,
  showTriple: false,
  cols: [
    [1, 0, 0],
    [0, 1, 0],
    [0, 0, 1],
  ],
  blend: 1,
  x: [1, 1, 1],
  snap: false,
  grid: true,
  axisNumbers: true,
  theme: "dark",
  view: "3d",
  viewNonce: 0,
};

export type SetS = (patch: Partial<S>) => void;
