"use client";

import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";

/**
 * Lenis smooths wheel and keyboard scrolling and is driven by GSAP's ticker, so
 * scrubbed and pinned ScrollTriggers read the same position Lenis just wrote.
 *
 * - Touch keeps native scrolling (syncTouch is off) and so does reduced motion.
 * - Anything inside a <dialog> (cart, filter sheet) scrolls natively.
 * - The page stops while the cart, filter sheet or mobile menu is open.
 * - In-page #anchors glide too, honouring each target's scroll-margin.
 */
export const SmoothScroll = () => {
  const lenisRef = useRef<Lenis | null>(null);
  const pathname = usePathname();

  useEffect(() => {
    const lenis = new Lenis({
      lerp: 0.1,
      wheelMultiplier: 0.9,
      anchors: true,
      allowNestedScroll: true,
      stopInertiaOnNavigate: true,
      prevent: (node) => node.nodeName === "DIALOG" || node.hasAttribute("data-lenis-prevent"),
    });

    lenisRef.current = lenis;
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    const root = document.documentElement;
    const syncLock = () => {
      const locked = root.hasAttribute("data-menu-open") || document.querySelector("dialog[open]") !== null;
      if (locked) lenis.stop();
      else lenis.start();
    };
    const observer = new MutationObserver(syncLock);
    observer.observe(root, { subtree: true, attributes: true, attributeFilter: ["open", "data-menu-open"] });

    if (process.env.NODE_ENV === "development") Object.assign(window, { __lenis: lenis });

    return () => {
      observer.disconnect();
      gsap.ticker.remove(tick);
      gsap.ticker.lagSmoothing(500, 33);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  // The router moves the page itself on navigation (to the top, or to a #hash);
  // adopt that position, or the next wheel tick would glide from the old page's.
  useEffect(() => {
    const lenis = lenisRef.current;
    if (!lenis) return;
    const adopt = () => lenis.scrollTo(window.scrollY, { immediate: true, force: true });
    adopt();
    const frame = requestAnimationFrame(adopt);
    return () => cancelAnimationFrame(frame);
  }, [pathname]);

  return null;
};
