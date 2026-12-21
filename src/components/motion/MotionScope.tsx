"use client";

import { useRef, type ReactNode } from "react";
import { EASE, gsap, prefersReducedMotion, ScrollTrigger, useGSAP } from "@/lib/gsap";

/** Path of the last page that mounted; a different one means a client-side navigation.
 *  (A boolean would misfire under Strict Mode's double-mount in development.) */
let lastMountedPath: string | null = null;

const START = "top 85%";

const playCurtain = () => {
  const curtain = document.createElement("div");
  curtain.setAttribute("aria-hidden", "true");
  curtain.className = "page-curtain";
  curtain.innerHTML = "<span>OOZE</span>";
  document.body.appendChild(curtain);
  gsap
    .timeline({ onComplete: () => curtain.remove() })
    .fromTo(curtain, { clipPath: "inset(0% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 100% 0%)", duration: 0.75, ease: EASE.inOut, delay: 0.05 })
    .fromTo(curtain.firstElementChild, { yPercent: 0 }, { yPercent: -80, opacity: 0, duration: 0.5, ease: "power2.in" }, 0);
  return curtain;
};

/**
 * One place that turns declarative `data-reveal` attributes into GSAP animations,
 * so the page and section components can stay Server Components.
 *
 *   split     masked words rise in (pair with <SplitWords>)
 *   rise      fade and lift
 *   stagger   direct children rise one after another
 *   clip      wipes up from the bottom; the child image settles from a zoom
 *   fill      words go from faint to solid as you scroll (`.fill-word` spans)
 *   parallax  drifts at `data-speed` (−1…1) relative to scroll
 *   zoom      scales up from small while scrolling into view
 *   spin      rotates with scroll
 *   circle    opens as a growing circle while scrolling in
 *
 * Each page wraps its content in one MotionScope (not a shared template), so the
 * effect runs only after that same content has hydrated: GSAP never touches DOM
 * that React is still reconciling. Everything is created inside a gsap.context
 * via useGSAP, so leaving the page reverts every tween and kills every
 * ScrollTrigger it made.
 */
export const MotionScope = ({ children }: { children: ReactNode }) => {
  const scopeRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const scope = scopeRef.current;
      if (!scope) return;
      const path = window.location.pathname;
      const isNavigation = lastMountedPath !== null && lastMountedPath !== path;
      lastMountedPath = path;

      const elements = gsap.utils.toArray<HTMLElement>("[data-reveal]", scope);
      elements.forEach((el) => el.setAttribute("data-live", ""));
      if (prefersReducedMotion()) return;

      const curtain = isNavigation ? playCurtain() : null;

      for (const el of elements) {
        const type = el.dataset.reveal;
        const trigger = { trigger: el, start: el.dataset.start ?? START };
        switch (type) {
          case "split":
            gsap.from(el.querySelectorAll(".split-word > span"), {
              yPercent: 110,
              rotate: 4,
              duration: 1,
              ease: EASE.out,
              stagger: 0.06,
              scrollTrigger: trigger,
            });
            break;
          case "rise":
            gsap.from(el, { y: 48, opacity: 0, duration: 1, ease: EASE.out, scrollTrigger: trigger });
            break;
          case "stagger":
            gsap.from(el.children, { y: 56, opacity: 0, duration: 0.9, ease: EASE.out, stagger: 0.08, scrollTrigger: trigger });
            break;
          case "clip": {
            gsap.fromTo(
              el,
              { clipPath: "inset(100% 0% 0% 0%)" },
              { clipPath: "inset(0% 0% 0% 0%)", duration: 1.2, ease: EASE.inOut, scrollTrigger: trigger },
            );
            if (el.firstElementChild) {
              gsap.from(el.firstElementChild, { scale: 1.25, duration: 1.6, ease: EASE.out, scrollTrigger: trigger });
            }
            break;
          }
          case "fill":
            gsap.fromTo(
              el.querySelectorAll(".fill-word"),
              { opacity: 0.14 },
              { opacity: 1, stagger: 0.1, ease: "none", scrollTrigger: { trigger: el, start: "top 75%", end: "bottom 60%", scrub: true } },
            );
            break;
          case "parallax": {
            const speed = Number(el.dataset.speed ?? 0.2);
            gsap.fromTo(
              el,
              { yPercent: -speed * 50 },
              { yPercent: speed * 50, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } },
            );
            break;
          }
          case "zoom":
            gsap.fromTo(
              el,
              { scale: 0.35, rotate: -8 },
              { scale: 1, rotate: 0, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "center center", scrub: true } },
            );
            break;
          case "circle":
            gsap.fromTo(
              el,
              { clipPath: "circle(12% at 50% 50%)" },
              { clipPath: "circle(75% at 50% 50%)", ease: "none", scrollTrigger: { trigger: el, start: "top 90%", end: "top 15%", scrub: 0.6 } },
            );
            break;
          case "spin":
            gsap.to(el, { rotate: 360, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: 0.5 } });
            break;
        }
      }

      // Web fonts change line breaks; measure again once they're in
      document.fonts?.ready.then(() => ScrollTrigger.refresh());

      // If the page unmounts mid-wipe, the reverted timeline never completes
      return () => curtain?.remove();
    },
    { scope: scopeRef },
  );

  return <div ref={scopeRef}>{children}</div>;
};
