"use client";

import Link from "next/link";
import { useRef } from "react";
import { cartStore } from "@/lib/cart/store";
import { useCart } from "@/lib/cart/use-cart";
import { EASE, gsap, prefersReducedMotion, useGSAP } from "@/lib/gsap";
import { pluralize } from "@/lib/format";
import { CartLines, CartTotals } from "./CartLines";
import styles from "./CartDrawer.module.css";

/** Native <dialog> gives us focus trapping, Escape and an inert page for free */
export const CartDrawer = () => {
  const cart = useCart();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const dialog = dialogRef.current;
      const panel = panelRef.current;
      if (!dialog || !panel) return;
      const duration = prefersReducedMotion() ? 0.01 : 0.55;
      if (cart.isOpen && !dialog.open) {
        dialog.showModal();
        gsap.fromTo(panel, { xPercent: 105 }, { xPercent: 0, duration, ease: EASE.out });
        gsap.fromTo(dialog, { "--scrim": 0 }, { "--scrim": 1, duration: 0.3 });
        gsap.from(`.${styles.body} li`, { x: 40, opacity: 0, stagger: 0.05, duration: 0.5, delay: 0.15, ease: EASE.out });
      } else if (!cart.isOpen && dialog.open) {
        gsap.to(panel, { xPercent: 105, duration: duration * 0.7, ease: "power3.in" });
        gsap.to(dialog, { "--scrim": 0, duration: duration * 0.7, onComplete: () => dialog.close() });
      }
    },
    { dependencies: [cart.isOpen] },
  );

  return (
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      aria-labelledby="cart-title"
      onCancel={(event) => {
        event.preventDefault();
        cartStore.close();
      }}
      onClick={(event) => {
        if (event.target === dialogRef.current) cartStore.close();
      }}
    >
      <div ref={panelRef} className={styles.panel}>
        <header className={styles.head}>
          <h2 id="cart-title">Your bag</h2>
          <p className="tabular">{pluralize(cart.itemCount, "item")}</p>
          <button type="button" className={styles.close} onClick={cartStore.close} aria-label="Close bag">
            <svg viewBox="0 0 20 20" aria-hidden="true">
              <path d="M4 4l12 12M16 4L4 16" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
            </svg>
          </button>
        </header>

        <div className={styles.body}>
          {cart.lines.length === 0 ? (
            <div className={styles.empty}>
              <p className={styles.emptyTitle}>Nothing in here yet.</p>
              <p>Pick a burger and it&apos;ll wait for you here, even if you close the tab.</p>
              <Link href="/menu" className="btn" onClick={cartStore.close}>
                Browse the menu
              </Link>
            </div>
          ) : (
            <CartLines lines={cart.lines} onNavigate={cartStore.close} />
          )}
        </div>

        {cart.lines.length > 0 && (
          <footer className={styles.foot}>
            <CartTotals cart={cart} />
            <Link href="/cart" className="btn btn-lg" onClick={cartStore.close}>
              Review your order
            </Link>
          </footer>
        )}
      </div>
    </dialog>
  );
};
