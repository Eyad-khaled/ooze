"use client";

import { useEffect } from "react";
import { CART_ADD_EVENT, type CartAddDetail } from "@/lib/cart/events";
import { gsap, prefersReducedMotion } from "@/lib/gsap";

/** The visible bag button (desktop and mobile layouts render it in different places) */
const findTarget = () =>
  [...document.querySelectorAll<HTMLElement>("[data-cart-target]")].find((el) => el.offsetParent !== null) ?? null;

const bump = (target: HTMLElement) => {
  const count = target.querySelector("[data-cart-count]");
  gsap.fromTo(target, { scale: 1 }, { scale: 1.12, duration: 0.14, yoyo: true, repeat: 1, ease: "power2.out" });
  if (count) gsap.fromTo(count, { rotate: -20 }, { rotate: 0, duration: 0.6, ease: "elastic.out(1, 0.4)" });
};

/**
 * Add-to-cart feedback: a chip arcs from the button that was pressed into the bag,
 * then the bag bumps. Purely decorative, so it listens to a DOM event instead of state.
 */
export const CartFlight = () => {
  useEffect(() => {
    const onAdd = (event: Event) => {
      const { from, quantity, color } = (event as CustomEvent<CartAddDetail>).detail;
      const target = findTarget();
      if (!target) return;
      if (!from || prefersReducedMotion()) {
        bump(target);
        return;
      }
      const to = target.getBoundingClientRect();
      const chip = document.createElement("div");
      chip.setAttribute("aria-hidden", "true");
      chip.textContent = `+${quantity}`;
      Object.assign(chip.style, {
        position: "fixed",
        left: "0",
        top: "0",
        zIndex: "200",
        width: "48px",
        height: "48px",
        borderRadius: "50%",
        display: "grid",
        placeItems: "center",
        font: "400 16px var(--font-display)",
        background: color,
        color: "#2b1407",
        boxShadow: "0 0 0 3px #2b1407",
        pointerEvents: "none",
      });
      document.body.appendChild(chip);

      const startX = from.left + from.width / 2 - 24;
      const startY = from.top + from.height / 2 - 24;
      const endX = to.left + to.width - 30;
      const endY = to.top + to.height / 2 - 24;
      const lift = Math.min(160, Math.abs(endY - startY) * 0.4 + 80);

      gsap.set(chip, { x: startX, y: startY, scale: 0.4 });
      gsap
        .timeline({ onComplete: () => { chip.remove(); bump(target); } })
        .to(chip, { scale: 1, duration: 0.2, ease: "back.out(2)" })
        .to(chip, { x: endX, duration: 0.7, ease: "power2.inOut" }, 0.1)
        .to(chip, { y: Math.min(startY, endY) - lift, duration: 0.35, ease: "power2.out" }, 0.1)
        .to(chip, { y: endY, duration: 0.35, ease: "power2.in" }, 0.45)
        .to(chip, { scale: 0.3, opacity: 0, duration: 0.15 }, 0.7);
    };
    window.addEventListener(CART_ADD_EVENT, onAdd);
    return () => window.removeEventListener(CART_ADD_EVENT, onAdd);
  }, []);

  return null;
};
