"use client";

import { useCart } from "@/lib/cart/use-cart";
import { cartStore } from "@/lib/cart/store";
import styles from "./CartButton.module.css";

export const CartButton = ({ className }: { className?: string }) => {
  const { itemCount } = useCart();
  return (
    <button
      type="button"
      className={`${styles.button} ${className ?? ""}`}
      onClick={cartStore.open}
      data-cart-target
      aria-label={`Open your bag, ${itemCount} ${itemCount === 1 ? "item" : "items"}`}
    >
      <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
        <path d="M5 8h14l-1.2 12H6.2z" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" />
        <path d="M9 8V6a3 3 0 0 1 6 0v2" fill="none" stroke="currentColor" strokeWidth="2.2" />
      </svg>
      <span className={styles.label}>Bag</span>
      <span className={styles.count} data-cart-count data-empty={itemCount === 0 || undefined}>
        {itemCount}
      </span>
    </button>
  );
};
