"use client";

import { useEffect, useRef } from "react";
import { FINE_POINTER, REDUCED_MOTION } from "@/lib/gsap";
import { TRAIL_PIECES } from "./trail-pieces";
import styles from "./IngredientTrail.module.css";

type Point = { x: number; y: number; vx: number; vy: number; rotation: number };

const SPACING = 34;
const IDLE_AFTER_MS = 520;
/** Piece box height in px for a given width (viewBox is 64 × 40) */
const heightFor = (width: number) => (width * 40) / 64;

/** Frame-rate independent easing factor */
const ease = (factor: number, dt: number) => 1 - Math.pow(1 - factor, dt);

/** Smooth curve through points (Catmull-Rom converted to cubic Béziers) */
const curveThrough = (points: { x: number; y: number }[]) => {
  if (points.length < 2) return "";
  let d = `M${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] ?? points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] ?? p2;
    const c1x = p1.x + (p2.x - p0.x) / 6;
    const c1y = p1.y + (p2.y - p0.y) / 6;
    const c2x = p2.x - (p3.x - p1.x) / 6;
    const c2y = p2.y - (p3.y - p1.y) / 6;
    d += ` C${c1x.toFixed(1)} ${c1y.toFixed(1)} ${c2x.toFixed(1)} ${c2y.toFixed(1)} ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }
  return d;
};

/**
 * Burger ingredients that follow the pointer as a sprung chain, linked by a thin line.
 * When the pointer rests they stack into a tiny burger beside it. Active only inside
 * elements marked `data-trail`, only for a mouse, and never with reduced motion.
 * Everything runs in one rAF loop that writes transforms directly: no React renders.
 */
export const IngredientTrail = () => {
  const layerRef = useRef<HTMLDivElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const pieceRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const layer = layerRef.current;
    const path = pathRef.current;
    if (!layer || !path) return;
    if (!window.matchMedia(FINE_POINTER).matches || window.matchMedia(REDUCED_MOTION).matches) return;

    const pieces = pieceRefs.current.filter((el): el is HTMLDivElement => el !== null);
    const points: Point[] = pieces.map(() => ({ x: 0, y: 0, vx: 0, vy: 0, rotation: 0 }));
    const pointer = { x: 0, y: 0 };
    let active = false;
    let visibility = 0;
    let settle = 0; // 0 = trailing line, 1 = stacked burger
    let lastMove = 0;
    let lastFrame = 0;
    let frame = 0;
    let frameCount = 0;

    const zoneAt = (target: EventTarget | Element | null) =>
      target instanceof Element ? target.closest("[data-trail]") !== null : false;

    const snapToPointer = () => {
      points.forEach((point, i) => {
        point.x = pointer.x - i * 4;
        point.y = pointer.y + i * 4;
        point.vx = point.vy = point.rotation = 0;
      });
    };

    const tick = (time: number) => {
      const dt = lastFrame ? Math.min(3, (time - lastFrame) / 16.667) : 1;
      lastFrame = time;
      frameCount += 1;

      // Scrolling can move a zone out from under a still pointer
      if (active && frameCount % 12 === 0) {
        active = zoneAt(document.elementFromPoint(pointer.x, pointer.y));
      }

      const idle = performance.now() - lastMove > IDLE_AFTER_MS;
      settle += ((idle ? 1 : 0) - settle) * ease(0.08, dt);
      visibility += ((active ? 1 : 0) - visibility) * ease(active ? 0.14 : 0.1, dt);

      const stiffness = idle ? 0.09 : 0.2;
      const damping = Math.pow(idle ? 0.7 : 0.66, dt);

      points.forEach((point, i) => {
        let tx: number;
        let ty: number;
        if (idle) {
          tx = pointer.x + 44;
          ty = pointer.y + 18 + TRAIL_PIECES[i].stackY;
        } else if (i === 0) {
          tx = pointer.x;
          ty = pointer.y;
        } else {
          const prev = points[i - 1];
          const dx = point.x - prev.x;
          const dy = point.y - prev.y;
          const distance = Math.hypot(dx, dy) || 1;
          tx = prev.x + (dx / distance) * SPACING;
          ty = prev.y + (dy / distance) * SPACING;
        }
        const k = stiffness * (idle ? 1 : 1 - i * 0.012);
        point.vx = (point.vx + (tx - point.x) * k * dt) * damping;
        point.vy = (point.vy + (ty - point.y) * k * dt) * damping;
        point.x += point.vx * dt;
        point.y += point.vy * dt;

        const targetRotation = idle ? 0 : Math.max(-38, Math.min(38, point.vx * 2.2 + (i % 2 ? -8 : 8)));
        point.rotation += (targetRotation - point.rotation) * ease(0.15, dt);

        const width = TRAIL_PIECES[i].width;
        const scale = 0.45 + 0.55 * visibility;
        pieces[i].style.transform = `translate3d(${(point.x - width / 2).toFixed(1)}px, ${(point.y - heightFor(width) / 2).toFixed(1)}px, 0) rotate(${point.rotation.toFixed(1)}deg) scale(${scale.toFixed(3)})`;
        pieces[i].style.opacity = visibility.toFixed(3);
      });

      path.setAttribute("d", curveThrough([pointer, ...points]));
      path.style.opacity = (visibility * (1 - settle) * 0.55).toFixed(3);

      if (!active && visibility < 0.01) {
        layer.dataset.state = "off";
        frame = 0;
        lastFrame = 0;
        return;
      }
      frame = requestAnimationFrame(tick);
    };

    const start = () => {
      if (frame) return;
      layer.dataset.state = "on";
      frame = requestAnimationFrame(tick);
    };

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      lastMove = performance.now();
      const inZone = zoneAt(event.target);
      if (inZone && !active && visibility < 0.05) snapToPointer();
      active = inZone;
      if (active) start();
    };

    const onLeave = () => {
      active = false;
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    window.addEventListener("blur", onLeave);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("blur", onLeave);
    };
  }, []);

  return (
    <div ref={layerRef} className={styles.layer} aria-hidden="true" data-state="off">
      <svg className={styles.line}>
        <path ref={pathRef} />
      </svg>
      {TRAIL_PIECES.map((piece, i) => (
        <div
          key={piece.name}
          ref={(el) => {
            pieceRefs.current[i] = el;
          }}
          className={styles.piece}
          style={{ width: piece.width, height: heightFor(piece.width) }}
        >
          <svg viewBox="0 0 64 40">{piece.svg}</svg>
        </div>
      ))}
    </div>
  );
};
