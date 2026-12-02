"use client";

import { useEffect, useRef, useState } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { OrbitControls, GizmoHelper, GizmoViewport } from "@react-three/drei";
import { Moon, RotateCcw, Sun } from "lucide-react";
import { Axes, PALETTES, ThemeCtx, applyPalette } from "./primitives";
import { AddScene, CrossScene, DotScene, LinCombScene, MatrixScene } from "./scenes";
import { MODES, Panel } from "./panels";
import EquationStrip from "./EquationStrip";
import { initialState, type S, type View } from "./state";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

const VIEWS: { id: View; label: string; pos: [number, number, number]; up: [number, number, number]; title: string }[] = [
  { id: "3d", label: "3D", pos: [7, -9, 6], up: [0, 0, 1], title: "Free 3D orbit" },
  { id: "xy", label: "XY", pos: [0, 0, 16], up: [0, 1, 0], title: "Top view: x right, y up" },
  { id: "xz", label: "XZ", pos: [0, -16, 0], up: [0, 0, 1], title: "Front view: x right, z up" },
  { id: "yz", label: "YZ", pos: [16, 0, 0], up: [0, 0, 1], title: "Side view: y right, z up" },
];

/** Positions the camera whenever the view or reset counter changes, then (re)creates the orbit controls. */
function Controls({ view, nonce }: { view: View; nonce: number }) {
  const camera = useThree((s) => s.camera);
  const key = `${view}-${nonce}`;
  const applied = useRef("");
  if (applied.current !== key) {
    const cfg = VIEWS.find((x) => x.id === view)!;
    camera.up.set(...cfg.up);
    camera.position.set(...cfg.pos);
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
    applied.current = key;
  }
  // key remounts the controls so they pick up the new camera.up
  return <OrbitControls key={key} makeDefault enableDamping enableRotate={view === "3d"} target={[0, 0, 0]} />;
}

export default function Viewer() {
  const [s, setS] = useState<S>(initialState);
  const set = (patch: Partial<S>) => setS((p) => ({ ...p, ...patch }));

  // shadcn tokens switch on the .dark class on <html>
  useEffect(() => {
    document.documentElement.classList.toggle("dark", s.theme === "dark");
  }, [s.theme]);

  applyPalette(s.theme); // before children render so shared COLORS match the theme
  const pal = PALETTES[s.theme];
  const scene = { s, set };

  return (
    <div className="grid h-dvh grid-cols-1 grid-rows-[auto_minmax(0,1fr)_42dvh] bg-background text-foreground lg:grid-cols-[15rem_minmax(0,1fr)_21.5rem] lg:grid-rows-1">
      {/* Mode rail */}
      <nav aria-label="Topics" className="flex flex-row items-center gap-1 overflow-x-auto border-b border-border bg-card px-3 py-2 lg:flex-col lg:items-stretch lg:gap-0 lg:overflow-visible lg:border-b-0 lg:border-r lg:p-0">
        <div className="hidden px-5 pb-5 pt-6 lg:block">
          <h1 className="text-lg font-semibold tracking-tight">Vector Lab</h1>
          <p className="mt-1 text-[13px] leading-snug text-muted-foreground">Move the vectors. Watch the algebra follow.</p>
        </div>
        {MODES.map((m) => (
          <button
            key={m.id}
            onClick={() => set({ mode: m.id })}
            aria-current={s.mode === m.id ? "page" : undefined}
            className={cn(
              "group relative shrink-0 rounded-md px-3 py-2 text-left outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring lg:rounded-none lg:px-5 lg:py-3",
              s.mode === m.id ? "bg-accent text-foreground" : "text-muted-foreground hover:bg-accent/60 hover:text-foreground",
            )}
          >
            <span
              className={cn(
                "absolute inset-y-2 left-0 hidden w-[3px] rounded-full bg-primary transition-opacity lg:block",
                s.mode === m.id ? "opacity-100" : "opacity-0",
              )}
            />
            <span className="block text-sm font-medium">{m.label}</span>
            <span className="math hidden text-[15px] lg:block">{m.hint}</span>
          </button>
        ))}
        <div className="ml-auto flex items-center gap-2 px-2 lg:mt-auto lg:ml-0 lg:px-5 lg:py-4">
          <Sun className="size-4 text-muted-foreground" aria-hidden />
          <Switch
            aria-label="Dark mode"
            checked={s.theme === "dark"}
            onCheckedChange={(d) => set({ theme: d ? "dark" : "light" })}
          />
          <Moon className="size-4 text-muted-foreground" aria-hidden />
        </div>
      </nav>

      {/* Canvas */}
      <main className="relative min-h-0 min-w-0">
        <div className="absolute left-3 top-3 z-10 flex items-center gap-1.5 rounded-lg border border-border bg-card/90 p-1 shadow-sm backdrop-blur">
          <ToggleGroup
            value={[s.view]}
            onValueChange={(v) => v[0] && set({ view: v[0] as View, viewNonce: s.viewNonce + 1 })}
            aria-label="Camera view"
            spacing={1}
          >
            {VIEWS.map((x) => (
              <Tooltip key={x.id}>
                <TooltipTrigger render={<ToggleGroupItem value={x.id} size="sm" aria-label={x.title} className="px-2.5 font-medium" />}>
                  {x.label}
                </TooltipTrigger>
                <TooltipContent>{x.title}</TooltipContent>
              </Tooltip>
            ))}
          </ToggleGroup>
          <Tooltip>
            <TooltipTrigger
              render={
                <Button variant="ghost" size="icon-sm" aria-label="Reset camera" onClick={() => set({ viewNonce: s.viewNonce + 1 })} />
              }
            >
              <RotateCcw />
            </TooltipTrigger>
            <TooltipContent>Reset camera</TooltipContent>
          </Tooltip>
        </div>

        <Canvas camera={{ position: [7, -9, 6], up: [0, 0, 1], fov: 45 }} dpr={[1, 2]}>
          <ThemeCtx.Provider value={s.theme}>
            <color attach="background" args={[pal.bg]} />
            <Axes grid={s.grid} numbers={s.axisNumbers} plane={s.view === "3d" ? "xy" : s.view} />
            {s.mode === "add" && <AddScene {...scene} />}
            {s.mode === "lincomb" && <LinCombScene {...scene} />}
            {s.mode === "dot" && <DotScene {...scene} />}
            {s.mode === "cross" && <CrossScene {...scene} />}
            {s.mode === "matrix" && <MatrixScene {...scene} />}
            <Controls view={s.view} nonce={s.viewNonce} />
            <GizmoHelper alignment="bottom-right" margin={[70, 70]}>
              <GizmoViewport axisColors={[...pal.axis] as [string, string, string]} labelColor={pal.bg} />
            </GizmoHelper>
          </ThemeCtx.Provider>
        </Canvas>
        <EquationStrip s={s} />
      </main>

      {/* Inspector */}
      <aside aria-label="Controls" className="min-h-0 border-t border-border bg-card lg:border-l lg:border-t-0">
        <ScrollArea className="h-full">
          <Panel s={s} set={set} />
        </ScrollArea>
      </aside>
    </div>
  );
}
