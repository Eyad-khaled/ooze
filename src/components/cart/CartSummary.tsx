"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { BRANCHES } from "@/data/site";
import { cartStore } from "@/lib/cart/store";
import { useCart } from "@/lib/cart/use-cart";
import { formatPrice, pluralize } from "@/lib/format";
import { CartLines, CartTotals } from "./CartLines";
import styles from "./CartSummary.module.css";

type Cart = ReturnType<typeof useCart>;

const noopSubscribe = () => () => {};
/** False during SSR and hydration, so a saved bag never flashes "empty" first */
const useHydrated = () =>
  useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );

const orderText = (cart: Cart) =>
  [
    "OOZE order",
    "",
    ...cart.lines.map((line) => {
      const extras = line.details.length ? ` (${line.details.join(", ")})` : "";
      return `${line.quantity} × ${line.product.name}${extras}: ${formatPrice(line.lineTotal)}`;
    }),
    "",
    `Subtotal: ${formatPrice(cart.subtotal)}`,
    `Delivery: ${cart.delivery === 0 ? "Free" : formatPrice(cart.delivery)}`,
    `Total: ${formatPrice(cart.total)}`,
  ].join("\n");

const telHref = (phone: string) => `tel:${phone.replace(/\s+/g, "")}`;

export const CartSummary = () => {
  const hydrated = useHydrated();
  const cart = useCart();
  const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">("idle");
  const [confirmClear, setConfirmClear] = useState(false);

  if (!hydrated) return <div className={styles.loading} aria-busy="true" aria-label="Loading your bag" />;

  if (cart.lines.length === 0) {
    return (
      <div className={styles.empty}>
        <p className={styles.emptyTitle}>Your bag is empty.</p>
        <p>Anything you add stays here, even if you close the tab.</p>
        <Link href="/menu" className="btn btn-lg">
          Browse the menu
        </Link>
      </div>
    );
  }

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(orderText(cart));
      setCopyState("copied");
    } catch {
      setCopyState("failed");
    }
  };

  return (
    <div className={styles.layout}>
      <div className={styles.lines}>
        <div className={styles.linesHead}>
          <p className="tabular">{pluralize(cart.itemCount, "item")}</p>
          {confirmClear ? (
            <div className={styles.confirm} role="group" aria-label="Confirm clearing the bag">
              <span>Remove everything?</span>
              <button type="button" onClick={() => cartStore.clear()}>
                Yes, clear it
              </button>
              <button type="button" onClick={() => setConfirmClear(false)}>
                Keep it
              </button>
            </div>
          ) : (
            <button type="button" className={styles.clear} onClick={() => setConfirmClear(true)}>
              Clear bag
            </button>
          )}
        </div>
        <CartLines lines={cart.lines} />
      </div>

      <aside className={styles.summary} aria-label="Order total">
        <CartTotals cart={cart} />
        <div className={styles.notice}>
          <p className={styles.noticeTitle}>Online ordering opens soon</p>
          <p>
            You can&apos;t pay on this site yet. Copy your order and call the nearest shop, or paste it into a message
            to them.
          </p>
        </div>
        <button type="button" className="btn btn-lg" onClick={copy}>
          {copyState === "copied" ? "Order copied" : "Copy order summary"}
        </button>
        <p className={styles.copyStatus} role="status">
          {copyState === "copied" && "Copied to your clipboard."}
          {copyState === "failed" && "Your browser blocked copying. Select the items above and copy them instead."}
        </p>
        <ul className={styles.call}>
          {BRANCHES.map((branch) => (
            <li key={branch.slug}>
              <a href={telHref(branch.phone)}>
                <span>Call {branch.name}</span>
                <small className="tabular">{branch.phone}</small>
              </a>
            </li>
          ))}
        </ul>
      </aside>
    </div>
  );
};
