"use client";

import { useRef, type ReactNode } from "react";
import { EASE, FINE_POINTER, gsap, prefersReducedMotion, useGSAP } from "@/lib/gsap";
import styles from "./TiltStage.module.css";

/** The product drops onto its plate, then leans toward the pointer in 3D */
export const TiltStage = ({ children, background }: { children: ReactNode; background: string }) => {
  const stageRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const stage = stageRef.current;
      const art = stage?.querySelector<HTMLElement>(`.${styles.art}`);
      if (!stage || !art || prefersReducedMotion()) return;
      gsap.from(art, { y: -120, rotate: -18, scale: 0.7, opacity: 0, duration: 1.2, ease: EASE.spring, delay: 0.15 });
      gsap.from(stage.querySelector(`.${styles.plate}`), { scale: 0.4, opacity: 0, duration: 0.9, ease: EASE.out, delay: 0.3 });

      if (!window.matchMedia(FINE_POINTER).matches) return;
      const rotateX = gsap.quickTo(art, "rotationX", { duration: 0.7, ease: "power3.out" });
      const rotateY = gsap.quickTo(art, "rotationY", { duration: 0.7, ease: "power3.out" });
      const shift = gsap.quickTo(art, "x", { duration: 0.9, ease: "power3.out" });
      const onMove = (event: PointerEvent) => {
        const rect = stage.getBoundingClientRect();
        const nx = (event.clientX - rect.left) / rect.width - 0.5;
        const ny = (event.clientY - rect.top) / rect.height - 0.5;
        rotateY(nx * 22);
        rotateX(-ny * 16);
        shift(nx * 18);
      };
      const onLeave = () => {
        rotateX(0);
        rotateY(0);
        shift(0);
      };
      stage.addEventListener("pointermove", onMove);
      stage.addEventListener("pointerleave", onLeave);
      return () => {
        stage.removeEventListener("pointermove", onMove);
        stage.removeEventListener("pointerleave", onLeave);
      };
    },
    { scope: stageRef },
  );

  return (
    <div ref={stageRef} className={styles.stage} style={{ background }} data-trail>
      <div className={styles.plate} aria-hidden="true" />
      <div className={styles.art}>{children}</div>
    </div>
  );
};
