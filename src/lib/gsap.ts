"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { Flip } from "gsap/Flip";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, Flip, useGSAP);
  // Development only: lets automated checks step the ticker in a background tab
  if (process.env.NODE_ENV === "development") {
    Object.assign(window, { __ooze: { gsap, ScrollTrigger } });
  }
}

export { Flip, gsap, ScrollTrigger, useGSAP };

export const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";
export const FINE_POINTER = "(hover: hover) and (pointer: fine)";

export const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia(REDUCED_MOTION).matches;

export const hasFinePointer = () =>
  typeof window !== "undefined" && window.matchMedia(FINE_POINTER).matches;

export const EASE = {
  out: "expo.out",
  inOut: "power3.inOut",
  spring: "back.out(1.6)",
} as const;
