"use client";

import { createContext, useContext, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { useThree, type ThreeEvent } from "@react-three/fiber";
import { Line } from "@react-three/drei";
import { add, len, round, type V3 } from "@/lib/vec";

export type ThemeName = "dark" | "light";

export const PALETTES = {
  dark: {
    bg: "#0F1426", gridMajor: "#3a4160", gridMinor: "#252b44", labelBg: "#0F1426",
    axis: ["#ff8787", "#69db7c", "#74c0fc"],
    vec: { u: "#ff6b6b", v: "#4dabf7", w: "#51cf66", result: "#ffd43b", aux: "#b197fc", muted: "#8b93a7", ink: "#f8f9fa" },
  },
  light: {
    bg: "#F2F4F8", gridMajor: "#aeb4c9", gridMinor: "#dde0ec", labelBg: "#F2F4F8",
    axis: ["#f03e3e", "#37b24d", "#1c7ed6"],
    vec: { u: "#e03131", v: "#1971c2", w: "#2f9e44", result: "#d9780b", aux: "#7048e8", muted: "#6b7186", ink: "#1a1d2e" },
  },
} as const;

/** Shared vector colors. Mutated by applyPalette() at the top of each Viewer render, before any consumer renders. */
export const COLORS: { [K in keyof (typeof PALETTES)["dark"]["vec"]]: string } = { ...PALETTES.dark.vec };
export function applyPalette(t: ThemeName) {
  Object.assign(COLORS, PALETTES[t].vec);
}

export const ThemeCtx = createContext<ThemeName>("dark");
export const useTheme = () => useContext(ThemeCtx);

const Y = new THREE.Vector3(0, 1, 0);

const texCache = new Map<string, { tex: THREE.CanvasTexture; aspect: number }>();
const LABEL_PX = 17; // on-screen label height in CSS pixels

function labelTexture(text: string, color: string, outline: string) {
  const key = `${text}|${color}|${outline}`;
  const hit = texCache.get(key);
  if (hit) return hit;
  const H = 56;
  const c = document.createElement("canvas");
  const ctx = c.getContext("2d")!;
  const font = `600 34px ui-monospace, Menlo, Consolas, monospace`;
  ctx.font = font;
  const W = Math.ceil(ctx.measureText(text).width) + 20;
  c.width = W;
  c.height = H;
  ctx.font = font;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.lineJoin = "round";
  ctx.lineWidth = 8;
  ctx.strokeStyle = outline;
  ctx.strokeText(text, W / 2, H / 2 + 2);
  ctx.fillStyle = color;
  ctx.fillText(text, W / 2, H / 2 + 2);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  const out = { tex, aspect: W / H };
  texCache.set(key, out);
  return out;
}

/** Screen-constant-size text label, drawn as a sprite (no DOM, so no React-root issues). */
export function Label({ position, text, color }: { position: V3; text: string; color?: string }) {
  const theme = useTheme();
  const size = useThree((s) => s.size);
  const fov = useThree((s) => (s.camera as THREE.PerspectiveCamera).fov ?? 45);
  const { tex, aspect } = labelTexture(text, color ?? PALETTES[theme].vec.ink, PALETTES[theme].labelBg);
  const h = (LABEL_PX / size.height) * 2 * Math.tan((fov * Math.PI) / 360);
  return (
    <sprite position={position} scale={[h * aspect, h, 1]} renderOrder={20}>
      <spriteMaterial map={tex} sizeAttenuation={false} depthTest={false} transparent toneMapped={false} />
    </sprite>
  );
}

export function Arrow({
  from = [0, 0, 0],
  to,
  color,
  width = 0.035,
  opacity = 1,
  head = 1,
}: {
  from?: V3;
  to: V3;
  color: string;
  width?: number;
  opacity?: number;
  head?: number;
}) {
  const d = useMemo(() => new THREE.Vector3(to[0] - from[0], to[1] - from[1], to[2] - from[2]), [to, from]);
  const L = d.length();
  const quat = useMemo(() => {
    const q = new THREE.Quaternion();
    if (L > 1e-6) q.setFromUnitVectors(Y, d.clone().normalize());
    return q;
  }, [d, L]);
  if (L < 1e-4) return null;
  const h = Math.min(0.28 * head, L * 0.45);
  const shaft = L - h;
  const transparent = opacity < 1;
  return (
    <group position={from} quaternion={quat}>
      <mesh position={[0, shaft / 2, 0]}>
        <cylinderGeometry args={[width, width, shaft, 12]} />
        <meshBasicMaterial color={color} transparent={transparent} opacity={opacity} />
      </mesh>
      <mesh position={[0, shaft + h / 2, 0]}>
        <coneGeometry args={[width * 3, h, 16]} />
        <meshBasicMaterial color={color} transparent={transparent} opacity={opacity} />
      </mesh>
    </group>
  );
}

export function Seg({
  a,
  b,
  color,
  dashed = false,
  opacity = 0.9,
  width = 1.4,
}: {
  a: V3;
  b: V3;
  color?: string;
  dashed?: boolean;
  opacity?: number;
  width?: number;
}) {
  if (len([a[0] - b[0], a[1] - b[1], a[2] - b[2]]) < 1e-4) return null;
  return (
    <Line
      points={[a, b]}
      color={color ?? COLORS.muted}
      lineWidth={width}
      dashed={dashed}
      dashSize={0.12}
      gapSize={0.09}
      transparent
      opacity={opacity}
    />
  );
}

export function Dot({ position, color, size = 0.06 }: { position: V3; color: string; size?: number }) {
  return (
    <mesh position={position}>
      <sphereGeometry args={[size, 12, 12]} />
      <meshBasicMaterial color={color} />
    </mesh>
  );
}

/** Draggable sphere. Drags in the plane facing the camera. */
export function Handle({
  position,
  onChange,
  color,
  snap,
}: {
  position: V3;
  onChange: (p: V3) => void;
  color: string;
  snap: boolean;
}) {
  const camera = useThree((s) => s.camera);
  const controls = useThree((s) => s.controls) as unknown as { enabled: boolean } | null;
  const drag = useRef<{ plane: THREE.Plane; offset: THREE.Vector3 } | null>(null);
  const [hover, setHover] = useState(false);

  const down = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    (e.target as unknown as Element).setPointerCapture?.(e.pointerId);
    const normal = camera.getWorldDirection(new THREE.Vector3());
    const p = new THREE.Vector3(...position);
    const plane = new THREE.Plane().setFromNormalAndCoplanarPoint(normal, p);
    const hit = e.ray.intersectPlane(plane, new THREE.Vector3());
    drag.current = { plane, offset: hit ? p.clone().sub(hit) : new THREE.Vector3() };
    if (controls) controls.enabled = false;
  };
  const move = (e: ThreeEvent<PointerEvent>) => {
    if (!drag.current) return;
    const hit = e.ray.intersectPlane(drag.current.plane, new THREE.Vector3());
    if (!hit) return;
    hit.add(drag.current.offset);
    const next: V3 = [hit.x, hit.y, hit.z];
    onChange(snap ? round(next, 0.5) : (next.map((x) => Math.round(x * 100) / 100) as V3));
  };
  const up = (e: ThreeEvent<PointerEvent>) => {
    (e.target as unknown as Element).releasePointerCapture?.(e.pointerId);
    drag.current = null;
    if (controls) controls.enabled = true;
  };

  return (
    <mesh
      position={position}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerOver={() => {
        setHover(true);
        document.body.style.cursor = "grab";
      }}
      onPointerOut={() => {
        setHover(false);
        document.body.style.cursor = "";
      }}
    >
      <sphereGeometry args={[hover ? 0.17 : 0.13, 16, 16]} />
      <meshBasicMaterial color={color} transparent opacity={hover ? 0.95 : 0.65} depthTest={false} />
    </mesh>
  );
}

/** Translucent quad through 4 points (in order). */
export function Quad({ pts, color, opacity = 0.2 }: { pts: [V3, V3, V3, V3]; color: string; opacity?: number }) {
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setFromPoints(pts.map((p) => new THREE.Vector3(...p)));
    g.setIndex([0, 1, 2, 0, 2, 3]);
    return g;
  }, [pts]);
  return (
    <mesh geometry={geo}>
      <meshBasicMaterial color={color} transparent opacity={opacity} side={THREE.DoubleSide} depthWrite={false} />
    </mesh>
  );
}

/** Parallelepiped spanned by a,b,c from origin (faces + edges). */
export function Parallelepiped({
  a,
  b,
  c,
  color,
  opacity = 0.14,
  edgeColor,
}: {
  a: V3;
  b: V3;
  c: V3;
  color: string;
  opacity?: number;
  edgeColor?: string;
}) {
  const o: V3 = [0, 0, 0];
  const ab = add(a, b), ac = add(a, c), bc = add(b, c), abc = add(ab, c);
  const P = [o, a, ab, b, c, ac, abc, bc];
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setFromPoints(P.map((p) => new THREE.Vector3(...p)));
    g.setIndex([
      0, 1, 2, 0, 2, 3, // bottom
      4, 5, 6, 4, 6, 7, // top
      0, 1, 5, 0, 5, 4,
      1, 2, 6, 1, 6, 5,
      2, 3, 7, 2, 7, 6,
      3, 0, 4, 3, 4, 7,
    ]);
    return g;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [a, b, c]);
  const edges: [number, number][] = [
    [0, 1], [1, 2], [2, 3], [3, 0],
    [4, 5], [5, 6], [6, 7], [7, 4],
    [0, 4], [1, 5], [2, 6], [3, 7],
  ];
  return (
    <group>
      <mesh geometry={geo}>
        <meshBasicMaterial color={color} transparent opacity={opacity} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
      {edges.map(([i, j], k) => (
        <Seg key={k} a={P[i]} b={P[j]} color={edgeColor ?? color} opacity={0.7} width={1} />
      ))}
    </group>
  );
}

/** Large translucent plane through origin with the given normal. */
export function SpanPlane({ normal, color, size = 24 }: { normal: V3; color: string; size?: number }) {
  const quat = useMemo(() => {
    const q = new THREE.Quaternion();
    q.setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(...normal).normalize());
    return q;
  }, [normal]);
  return (
    <mesh quaternion={quat}>
      <planeGeometry args={[size, size]} />
      <meshBasicMaterial color={color} transparent opacity={0.1} side={THREE.DoubleSide} depthWrite={false} />
    </mesh>
  );
}

/** Infinite-ish line through origin along d. */
export function SpanLine({ dir, color }: { dir: V3; color: string }) {
  const n = len(dir);
  if (n < 1e-6) return null;
  const k = 14 / n;
  return <Seg a={[-dir[0] * k, -dir[1] * k, -dir[2] * k]} b={[dir[0] * k, dir[1] * k, dir[2] * k]} color={color} opacity={0.5} />;
}

/** Arc from direction a to direction b, radius r, around the origin. */
export function AngleArc({ a, b, r = 0.8, color }: { a: V3; b: V3; r?: number; color: string }) {
  const pts = useMemo(() => {
    const A = new THREE.Vector3(...a).normalize();
    const B = new THREE.Vector3(...b).normalize();
    if (A.lengthSq() < 0.5 || B.lengthSq() < 0.5) return null;
    const ang = A.angleTo(B);
    if (ang < 1e-3) return null;
    const axis = new THREE.Vector3().crossVectors(A, B);
    if (axis.lengthSq() < 1e-8) axis.set(0, 0, 1).cross(A);
    axis.normalize();
    const out: V3[] = [];
    for (let i = 0; i <= 32; i++) {
      const v = A.clone().applyAxisAngle(axis, (ang * i) / 32).multiplyScalar(r);
      out.push([v.x, v.y, v.z]);
    }
    return out;
  }, [a, b, r]);
  if (!pts) return null;
  return <Line points={pts} color={color} lineWidth={2} />;
}

export function Axes({ grid, numbers, plane = "xy", extent = 6 }: { grid: boolean; numbers: boolean; plane?: "xy" | "xz" | "yz"; extent?: number }) {
  const theme = useTheme();
  const pal = PALETTES[theme];
  const names = ["x", "y", "z"];
  const dirs: V3[] = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
  return (
    <group>
      {grid && <gridHelper args={[extent * 2, extent * 2, pal.gridMajor, pal.gridMinor]} rotation={plane === "xy" ? [Math.PI / 2, 0, 0] : plane === "yz" ? [0, 0, Math.PI / 2] : [0, 0, 0]} />}
      {dirs.map((d, i) => {
        const c = pal.axis[i];
        return (
          <group key={i}>
            <Seg a={[-d[0] * extent, -d[1] * extent, -d[2] * extent]} b={[0, 0, 0]} color={c} opacity={0.3} width={1} />
            <Seg a={[0, 0, 0]} b={[d[0] * extent, d[1] * extent, d[2] * extent]} color={c} opacity={0.9} width={1.5} />
            <Label position={[d[0] * (extent + 0.45), d[1] * (extent + 0.45), d[2] * (extent + 0.45)]} text={names[i]} color={c} />
            {[-5, -4, -3, -2, -1, 1, 2, 3, 4, 5].map((k) => (
              <group key={k}>
                <Dot position={[d[0] * k, d[1] * k, d[2] * k]} color={c} size={0.035} />
                {numbers && (
                  <Label
                    position={[d[0] * k + (i === 2 ? -0.28 : 0), d[1] * k + (i === 2 ? 0 : -0.28), d[2] * k + (i === 2 ? 0 : -0.0)]}
                    text={String(k)}
                    color={c}
                  />
                )}
              </group>
            ))}
          </group>
        );
      })}
    </group>
  );
}
