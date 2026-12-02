"use client";

import dynamic from "next/dynamic";

const Viewer = dynamic(() => import("./Viewer"), {
  ssr: false,
  loading: () => <div className="grid h-dvh place-items-center text-muted-foreground">Loading 3D viewer…</div>,
});

export default function ViewerLoader() {
  return <Viewer />;
}
