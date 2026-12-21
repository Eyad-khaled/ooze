"use client";

import { useRef } from "react";
import { gsap, prefersReducedMotion, ScrollTrigger, useGSAP } from "@/lib/gsap";
import styles from "./SmashSequence.module.css";

const STEPS = [
  {
    title: "Roll it loose",
    text: "90 g of chuck and brisket, ground that morning and rolled into a loose ball. Never packed, so the fat has somewhere to go.",
  },
  {
    title: "Smash it hard",
    text: "Onto a 230 °C griddle and straight under the press for ten seconds. As thin as it will go, with ragged edges.",
  },
  {
    title: "Let it crust",
    text: "Nobody touches it. The edges go dark and lacy, it flips once, and the cheddar goes on right away so it melts into the crust.",
  },
  {
    title: "Stack it fast",
    text: "Soft bun, sauce, patty, pickles. From the press to the counter in under four minutes.",
  },
];

/**
 * The stage is sticky (plain CSS), so it works the same on phones; GSAP only
 * scrubs one timeline against the section and marks the step in view.
 * With reduced motion the finished burger and every step are shown at once.
 */
export const SmashSequence = () => {
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;
      const q = gsap.utils.selector(section);
      const steps = q(`.${styles.step}`);

      const tl = gsap.timeline({ defaults: { ease: "power2.inOut" }, paused: true });
      tl.addLabel("smash", 1)
        .fromTo(q("[data-part=press]"), { y: -320 }, { y: 0, duration: 0.45 }, "smash")
        .to(q("[data-part=ball]"), { scaleX: 2.45, scaleY: 0.4, svgOrigin: "200 262", duration: 0.3, ease: "power3.in" }, "smash+=0.2")
        .to(q("[data-part=press]"), { y: -320, duration: 0.4, ease: "power2.in" }, "smash+=0.75")
        .addLabel("crust", 2)
        .to(q("[data-part=cooked]"), { opacity: 1, duration: 0.4 }, "crust")
        .to(q("[data-part=ball]"), { opacity: 0, duration: 0.4 }, "crust")
        .fromTo(q("[data-part=steam]"), { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.4 }, "crust")
        .fromTo(q("[data-part=cheese]"), { y: -260, opacity: 0 }, { y: 0, opacity: 1, duration: 0.45, ease: "power3.in" }, "crust+=0.4")
        .addLabel("stack", 3)
        .to(q("[data-part=griddle], [data-part=steam]"), { opacity: 0, duration: 0.3 }, "stack")
        .fromTo(q("[data-part=heel]"), { y: 60, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4 }, "stack")
        .fromTo(q("[data-part=crown]"), { y: -300 }, { y: 0, duration: 0.5, ease: "bounce.out" }, "stack+=0.3")
        .to({}, { duration: 0.4 });

      if (prefersReducedMotion()) {
        tl.progress(1);
        steps.forEach((step) => step.setAttribute("data-active", ""));
        return;
      }

      tl.progress(0);
      ScrollTrigger.create({
        trigger: section,
        start: "top 30%",
        end: "bottom 80%",
        scrub: 0.6,
        animation: tl,
      });
      steps.forEach((step) => {
        ScrollTrigger.create({
          trigger: step,
          start: "top 60%",
          end: "bottom 60%",
          onToggle: ({ isActive }) => step.toggleAttribute("data-active", isActive),
        });
      });
    },
    { scope: sectionRef },
  );

  return (
    <section ref={sectionRef} className={styles.section} aria-labelledby="smash-title">
      <div className={styles.stageWrap}>
        <svg className={styles.stage} viewBox="0 0 400 340" role="img" aria-label="A ball of beef pressed flat on the griddle, crusted, topped with cheese and stacked in a bun">
          <defs>
            <linearGradient id="smash-raw" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#d4626a" />
              <stop offset="1" stopColor="#9c3a40" />
            </linearGradient>
            <linearGradient id="smash-cooked" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#6b3415" />
              <stop offset="1" stopColor="#3a1a08" />
            </linearGradient>
            <radialGradient id="smash-bun" cx=".4" cy=".25" r=".9">
              <stop offset="0" stopColor="#f6c06b" />
              <stop offset=".6" stopColor="#e8a04a" />
              <stop offset="1" stopColor="#b8692a" />
            </radialGradient>
          </defs>

          <g data-part="griddle">
            <rect x="30" y="262" width="340" height="26" rx="8" fill="#2b1407" />
            <rect x="30" y="288" width="340" height="10" rx="4" fill="#5a3a22" />
          </g>

          <g data-part="heel" opacity="0">
            <path d="M70 262h260q8 0 6 10q-10 32-50 32h-122q-40 0-50-32q-2-10 6-10z" fill="url(#smash-bun)" />
          </g>

          <g data-part="ball">
            <ellipse cx="200" cy="218" rx="48" ry="44" fill="url(#smash-raw)" />
            <g fill="#f3c2c0" opacity=".8">
              <circle cx="182" cy="200" r="5" />
              <circle cx="214" cy="190" r="4" />
              <circle cx="222" cy="226" r="5" />
              <circle cx="190" cy="236" r="3.5" />
              <circle cx="168" cy="222" r="3" />
            </g>
          </g>

          <g data-part="cooked" opacity="0">
            <path
              d="M76 246q-6-12 8-18q4-8 16-6q6-8 18-4q10-6 20-1q10-5 22 0q10-6 22-1q12-5 22 1q12-4 22 2q12-4 20 3q12-2 18 6q12 0 14 10q10 6 4 16q4 10-8 14h-196q-12-4-8-14q-10-4-6-12z"
              fill="url(#smash-cooked)"
            />
            <path d="M96 238q50-8 104-6t106 6" stroke="#8a4a22" strokeWidth="3" fill="none" strokeLinecap="round" opacity=".7" />
          </g>

          <g data-part="cheese" opacity="0">
            <path
              d="M92 222h216l-6 12q-6 4-10 0l-8 22q-5 6-10 0l-6-18h-60l-8 26q-5 7-10 0l-6-26h-50l-6 14q-5 5-10 0z"
              fill="#ffc21a"
            />
            <path d="M92 222h216" stroke="#f5a90f" strokeWidth="4" strokeLinecap="round" />
          </g>

          <g data-part="steam" stroke="#e8d6b6" strokeWidth="5" strokeLinecap="round" fill="none" opacity="0">
            <path d="M140 190q-12-18 0-34t0-32" />
            <path d="M200 180q-12-18 0-34t0-32" />
            <path d="M260 190q-12-18 0-34t0-32" />
          </g>

          <g data-part="crown" style={{ transform: "translateY(-300px)" }}>
            <path d="M70 216c0-80 58-118 130-118s130 38 130 118q0 8-9 8h-242q-9 0-9-8z" fill="url(#smash-bun)" />
            <g fill="#fff3d6">
              <ellipse cx="160" cy="146" rx="6" ry="3" transform="rotate(-20 160 146)" />
              <ellipse cx="205" cy="130" rx="6" ry="3" />
              <ellipse cx="250" cy="146" rx="6" ry="3" transform="rotate(20 250 146)" />
              <ellipse cx="180" cy="178" rx="6" ry="3" transform="rotate(-10 180 178)" />
              <ellipse cx="232" cy="176" rx="6" ry="3" transform="rotate(12 232 176)" />
            </g>
          </g>

          <g data-part="press" style={{ transform: "translateY(-320px)" }}>
            <rect x="188" y="120" width="24" height="70" rx="10" fill="#5a3a22" />
            <rect x="196" y="186" width="8" height="24" fill="#9a9a9a" />
            <rect x="80" y="208" width="240" height="16" rx="4" fill="#c9c9c9" />
            <rect x="80" y="208" width="240" height="5" rx="2" fill="#efefef" />
          </g>
        </svg>
      </div>

      <div className={styles.copy}>
        <h2 id="smash-title" className={styles.title}>
          How a smash happens
        </h2>
        <ol className={styles.steps}>
          {STEPS.map((step, index) => (
            <li key={step.title} className={styles.step}>
              <span className={styles.number} aria-hidden="true">
                {index + 1}
              </span>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
};
