"use client";
import { useState, useRef, useEffect, Component, type ReactNode } from "react";
import dynamic from "next/dynamic";
import type { Product, Market } from "@/lib/schema";
const Three = dynamic(() => import("./three"), { ssr: false });
type Props = {
  kind: "product" | "hero" | "cane" | "ship" | "earth";
  product?: Product;
  progress?: number;
  market?: Market;
};
class Boundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}
export function Stage(props: Props) {
  let ref = useRef<HTMLDivElement>(null),
    [on, show] = useState(false);
  const fallback = (
    <img
      className="fallback"
      src={
        props.product?.images[0] ||
        {
          cane: "/cane.webp",
          earth: "/ship.webp",
          ship: "/ship.webp",
          hero: "/plates.webp",
          product: "/plate.webp",
        }[props.kind]
      }
      alt=""
    />
  );
  useEffect(() => {
    let el = ref.current!,
      manual = props.kind === "product";
    if (
      !manual &&
      matchMedia("(prefers-reduced-motion: reduce), (max-width: 700px)").matches
    )
      return;
    if (!document.createElement("canvas").getContext("webgl2")) return;
    let observer = new IntersectionObserver(([entry]) =>
      show(entry.isIntersecting),
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [props.kind]);
  return (
    <div
      ref={ref}
      className={"stage " + (props.kind === "hero" ? "floating" : props.kind)}
    >
      <Boundary fallback={fallback}>
        {!on ? (
          fallback
        ) : props.kind === "earth" ? (
          <Earth market={props.market} />
        ) : (
          <Three {...props} />
        )}
      </Boundary>
    </div>
  );
}
function Earth({ market }: { market?: Market }) {
  const ref = useRef<HTMLCanvasElement>(null),
    angle = useRef(0),
    drag = useRef<number | null>(null);
  useEffect(() => {
    let active = true,
      frame = 0,
      remove = () => {};
    import("cobe").then(({ default: create }) => {
      if (!active) return;
      let canvas = ref.current!,
        width = canvas.clientWidth * 1.5,
        from: [number, number] = [19, 73],
        to: [number, number] = [market?.lat || 25, market?.lng || 55];
      angle.current = -Math.PI / 2 - (((to[1] + 73) / 2) * Math.PI) / 180;
      const globe = create(canvas, {
        width,
        height: width,
        devicePixelRatio: 1.5,
        phi: angle.current,
        theta: 0.24,
        dark: 1,
        diffuse: 1.4,
        mapSamples: 24000,
        mapBrightness: 4,
        baseColor: [0.17, 0.38, 0.29],
        glowColor: [0.15, 0.35, 0.25],
        markerColor: [1, 0.84, 0.51],
        arcColor: [1, 0.8, 0.47],
        arcHeight: 0.25,
        arcWidth: 1.6,
        markers: [
          { location: from, size: 0.048 },
          { location: to, size: 0.065 },
        ],
      });
      remove = () => globe.destroy();
      function loop(ms: number) {
        if (!active) return;
        if (drag.current === null) angle.current += 0.0012;
        globe.update({
          phi: angle.current,
          arcs: market
            ? [{ from, to, progress: Math.min(1, (ms % 4400) / 2800) }]
            : [],
        });
        frame = requestAnimationFrame(loop);
      }
      frame = requestAnimationFrame(loop);
    });
    return () => {
      active = false;
      cancelAnimationFrame(frame);
      remove();
    };
  }, [market]);
  return (
    <canvas
      aria-label="Interactive globe with an illustrative route"
      ref={ref}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        drag.current = e.clientX;
      }}
      onPointerMove={(e) => {
        if (drag.current !== null) {
          angle.current += (e.clientX - drag.current) * 0.012;
          drag.current = e.clientX;
        }
      }}
      onLostPointerCapture={() => (drag.current = null)}
    />
  );
}
