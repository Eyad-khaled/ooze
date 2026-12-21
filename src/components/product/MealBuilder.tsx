"use client";

import { useRef, useState } from "react";
import { ProductArt } from "@/components/art/ProductArt";
import { announceCartAdd } from "@/lib/cart/events";
import { cartStore } from "@/lib/cart/store";
import { getProducts } from "@/lib/catalog";
import { formatPrice } from "@/lib/format";
import { defaultSelections } from "@/lib/pricing";
import styles from "./MealBuilder.module.css";

/**
 * "Goes well with": the product plus its pairings, each one toggleable,
 * with a running total and a single button that adds the lot.
 */
export const MealBuilder = ({ slugs }: { slugs: string[] }) => {
  const products = getProducts(slugs);
  const [included, setIncluded] = useState<string[]>(() => products.map((p) => p.slug));
  const [added, setAdded] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const chosen = products.filter((p) => included.includes(p.slug));
  const total = chosen.reduce((sum, p) => sum + p.price, 0);

  const addAll = () => {
    for (const product of chosen) cartStore.add(product.slug, defaultSelections(product));
    announceCartAdd({ from: buttonRef.current?.getBoundingClientRect() ?? null, quantity: chosen.length, color: "#ffc21a" });
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1800);
  };

  return (
    <div className={styles.builder}>
      <ul className={styles.items}>
        {products.map((product, i) => {
          const on = included.includes(product.slug);
          return (
            <li key={product.slug} className={styles.item}>
              {i > 0 && (
                <span className={styles.plus} aria-hidden="true">
                  +
                </span>
              )}
              <label className={styles.card} data-on={on || undefined} style={{ "--bg": product.palette.bg, "--fg": product.palette.fg } as React.CSSProperties}>
                <input
                  type="checkbox"
                  checked={on}
                  disabled={i === 0}
                  onChange={() => setIncluded(on ? included.filter((s) => s !== product.slug) : [...included, product.slug])}
                />
                <ProductArt art={product.art} />
                <span className={styles.name}>{i === 0 ? `This ${product.name}` : product.name}</span>
                <span className="tabular">{formatPrice(product.price)}</span>
              </label>
            </li>
          );
        })}
      </ul>
      <div className={styles.total}>
        <p>
          {chosen.length} {chosen.length === 1 ? "item" : "items"}, <strong className="tabular">{formatPrice(total)}</strong>
        </p>
        <button ref={buttonRef} type="button" className="btn btn-lg" onClick={addAll} data-added={added || undefined}>
          {added ? "Added to your bag" : chosen.length === 1 ? "Add to bag" : `Add all ${chosen.length}`}
        </button>
      </div>
    </div>
  );
};
