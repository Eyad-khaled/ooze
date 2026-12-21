"use client";

import Link from "next/link";
import { ProductArt } from "@/components/art/ProductArt";
import { QuantityStepper } from "@/components/ui/QuantityStepper";
import { cartStore, MAX_LINE_QUANTITY } from "@/lib/cart/store";
import type { useCart } from "@/lib/cart/use-cart";
import { formatPrice } from "@/lib/format";
import styles from "./CartLines.module.css";

type Cart = ReturnType<typeof useCart>;

export const CartLines = ({ lines, onNavigate }: { lines: Cart["lines"]; onNavigate?: () => void }) => (
  <ul className={styles.lines}>
    {lines.map((line) => (
      <li key={line.key} className={styles.line}>
        <div className={styles.thumb} style={{ background: line.product.palette.bg }}>
          <ProductArt art={line.product.art} />
        </div>
        <div className={styles.info}>
          <Link href={`/product/${line.product.slug}`} className={styles.name} onClick={onNavigate}>
            {line.product.name}
          </Link>
          {line.details.length > 0 && <p className={styles.details}>{line.details.join(", ")}</p>}
          <p className={styles.unit}>{formatPrice(line.unitPrice)} each</p>
          <div className={styles.controls}>
            <QuantityStepper
              value={line.quantity}
              min={0}
              max={MAX_LINE_QUANTITY}
              label={line.product.name}
              onChange={(quantity) => cartStore.setQuantity(line.key, quantity)}
            />
            <button type="button" className={styles.remove} onClick={() => cartStore.remove(line.key)}>
              Remove
            </button>
          </div>
        </div>
        <p className={`${styles.total} tabular`}>{formatPrice(line.lineTotal)}</p>
      </li>
    ))}
  </ul>
);

export const CartTotals = ({ cart }: { cart: Cart }) => (
  <dl className={styles.totals}>
    <div>
      <dt>Subtotal</dt>
      <dd className="tabular">{formatPrice(cart.subtotal)}</dd>
    </div>
    <div>
      <dt>Delivery</dt>
      <dd className="tabular">{cart.delivery === 0 ? "Free" : formatPrice(cart.delivery)}</dd>
    </div>
    <div className={styles.grand}>
      <dt>Total</dt>
      <dd className="tabular">{formatPrice(cart.total)}</dd>
    </div>
    {cart.freeDeliveryGap > 0 && (
      <div className={styles.gap}>
        <dt className="sr-only">Free delivery</dt>
        <dd>
          <span className={styles.meter} aria-hidden="true">
            <span style={{ transform: `scaleX(${cart.subtotal / (cart.subtotal + cart.freeDeliveryGap)})` }} />
          </span>
          Add {formatPrice(cart.freeDeliveryGap)} more for free delivery.
        </dd>
      </div>
    )}
  </dl>
);
