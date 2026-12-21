"use client";

import { useRef, type ReactNode } from "react";
import { gsap, prefersReducedMotion, useGSAP } from "@/lib/gsap";
import styles from "./HorizontalRail.module.css";

type HorizontalRailProps = {
  header: ReactNode;
  children: ReactNode;
  className?: string;
  label: string;
};

/**
 * On wide screens the section pins and vertical scroll slides the rail sideways,
 * with each card tilting slightly as it travels. On narrow screens or with reduced
 * motion it's a native, swipeable scroll-snap row instead.
 */
export const HorizontalRail = ({ header, children, className, label }: HorizontalRailProps) => {
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section || prefersReducedMotion()) return;
      const rail = section.querySelector<HTMLElement>(`.${styles.rail}`);
      if (!rail) return;
      const mm = gsap.matchMedia();
      mm.add("(min-width: 761px)", () => {
        const distance = () => Math.max(0, rail.scrollWidth - window.innerWidth);
        const tween = gsap.to(rail, {
          x: () => -distance(),
          ease: "none",
          scrollTrigger: {
            trigger: section,
            start: "top top",
            end: () => `+=${distance()}`,
            pin: true,
            scrub: 0.8,
            invalidateOnRefresh: true,
          },
        });
        gsap.utils.toArray<HTMLElement>(rail.children).forEach((card) => {
          gsap.fromTo(
            card,
            { rotate: 3, y: 30 },
            {
              rotate: -2,
              y: -10,
              ease: "none",
              scrollTrigger: { trigger: card, containerAnimation: tween, start: "left right", end: "right left", scrub: true },
            },
          );
        });
      });
      return () => mm.revert();
    },
    { scope: sectionRef },
  );

  return (
    <section ref={sectionRef} className={`${styles.section} ${className ?? ""}`} aria-label={label}>
      {header}
      <div className={styles.viewport}>
        <div className={styles.rail}>{children}</div>
      </div>
    </section>
  );
};
