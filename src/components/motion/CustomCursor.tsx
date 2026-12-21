"use client";

import { useRef } from "react";
import { FINE_POINTER, gsap, useGSAP } from "@/lib/gsap";
import styles from "./CustomCursor.module.css";

const INTERACTIVE = "a, button, [data-cursor], label, select, summary";

/**
 * A ketchup dot that trails the real cursor (which stays visible) and swells over
 * anything clickable. `data-cursor="View"` shows a word inside it.
 */
export const CustomCursor = () => {
  const dotRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);

  useGSAP(() => {
    const dot = dotRef.current;
    const label = labelRef.current;
    if (!dot || !label || !window.matchMedia(FINE_POINTER).matches) return;

    const moveX = gsap.quickTo(dot, "x", { duration: 0.22, ease: "power3.out" });
    const moveY = gsap.quickTo(dot, "y", { duration: 0.22, ease: "power3.out" });

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      dot.dataset.visible = "";
      moveX(event.clientX);
      moveY(event.clientY);
    };
    const onOver = (event: PointerEvent) => {
      const target = event.target instanceof Element ? event.target.closest<HTMLElement>(INTERACTIVE) : null;
      const text = target?.dataset.cursor ?? "";
      dot.dataset.mode = target ? (text ? "label" : "hover") : "";
      label.textContent = text;
    };
    const onLeave = () => delete dot.dataset.visible;

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerover", onOver, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerover", onOver);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  });

  return (
    <div ref={dotRef} className={styles.cursor} aria-hidden="true">
      <span ref={labelRef} />
    </div>
  );
};
