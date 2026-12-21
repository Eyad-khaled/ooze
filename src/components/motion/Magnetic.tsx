"use client";

import { useRef, type ReactNode } from "react";
import { FINE_POINTER, gsap, REDUCED_MOTION, useGSAP } from "@/lib/gsap";

/** Pulls its child toward the pointer while hovered, then springs back */
export const Magnetic = ({ children, strength = 0.35 }: { children: ReactNode; strength?: number }) => {
  const ref = useRef<HTMLSpanElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el || !window.matchMedia(FINE_POINTER).matches || window.matchMedia(REDUCED_MOTION).matches) return;
      const x = gsap.quickTo(el, "x", { duration: 0.4, ease: "power3.out" });
      const y = gsap.quickTo(el, "y", { duration: 0.4, ease: "power3.out" });
      const onMove = (event: PointerEvent) => {
        const rect = el.getBoundingClientRect();
        x((event.clientX - rect.left - rect.width / 2) * strength);
        y((event.clientY - rect.top - rect.height / 2) * strength);
      };
      const onLeave = () => {
        gsap.to(el, { x: 0, y: 0, duration: 0.8, ease: "elastic.out(1, 0.4)", overwrite: true });
      };
      el.addEventListener("pointermove", onMove);
      el.addEventListener("pointerleave", onLeave);
      return () => {
        el.removeEventListener("pointermove", onMove);
        el.removeEventListener("pointerleave", onLeave);
      };
    },
    { scope: ref },
  );

  return (
    <span ref={ref} style={{ display: "inline-block" }}>
      {children}
    </span>
  );
};
