"use client";

import { useRef } from "react";
import { gsap, prefersReducedMotion, ScrollTrigger, useGSAP } from "@/lib/gsap";
import styles from "./Marquee.module.css";

const WORDS = ["Smashed thin", "Cheese before the flip", "Lacy edges", "Sauce on everything", "Open till 2 am"];

/**
 * Two tilted bands of slogans. They drift on their own and speed up with scroll
 * velocity, reversing when you scroll back up. The ticker only runs while visible.
 */
export const Marquee = () => {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const root = ref.current;
      if (!root || prefersReducedMotion()) return;
      const tracks = gsap.utils.toArray<HTMLElement>(`.${styles.track}`, root);
      const state = tracks.map((track) => ({ track, dir: Number(track.dataset.dir), x: Number(track.dataset.dir) < 0 ? 0 : -50 }));
      let boost = 0;
      let visible = false;

      const tick = () => {
        boost *= 0.92;
        const direction = boost < 0 ? -1 : 1;
        for (const s of state) {
          s.x += s.dir * (0.035 + Math.abs(boost) * 0.08) * direction;
          if (s.x <= -50) s.x += 25;
          if (s.x > 0) s.x -= 25;
          s.track.style.transform = `translate3d(${s.x}%,0,0)`;
        }
      };

      ScrollTrigger.create({
        trigger: root,
        start: "top bottom",
        end: "bottom top",
        onToggle: (self) => {
          visible = self.isActive;
          if (visible) gsap.ticker.add(tick);
          else gsap.ticker.remove(tick);
        },
        onUpdate: (self) => {
          boost = gsap.utils.clamp(-8, 8, self.getVelocity() / 300);
        },
      });
      return () => gsap.ticker.remove(tick);
    },
    { scope: ref },
  );

  const line = WORDS.map((word) => <span key={word}>{word}</span>);
  return (
    <div ref={ref} className={styles.wrap} aria-hidden="true">
      <div className={styles.band}>
        <div className={styles.track} data-dir="-1">
          {line}
          {line}
          {line}
          {line}
        </div>
      </div>
      <div className={`${styles.band} ${styles.dark}`}>
        <div className={styles.track} data-dir="1">
          {line}
          {line}
          {line}
          {line}
        </div>
      </div>
    </div>
  );
};
