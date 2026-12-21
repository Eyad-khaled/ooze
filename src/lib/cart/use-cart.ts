"use client";

import { useMemo, useSyncExternalStore } from "react";
import { getProduct } from "@/lib/catalog";
import { describeSelections, unitPrice } from "@/lib/pricing";
import type { Product } from "@/types/catalog";
import { cartStore, type CartLine } from "./store";

export type PricedLine = CartLine & {
  product: Product;
  unitPrice: number;
  lineTotal: number;
  details: string[];
};

const DELIVERY_FEE = 35;
const FREE_DELIVERY_FROM = 600;

export const useCartState = () =>
  useSyncExternalStore(cartStore.subscribe, cartStore.getSnapshot, cartStore.getServerSnapshot);

/** Prices are always derived from the catalogue, never trusted from storage */
export const useCart = () => {
  const { lines, isOpen } = useCartState();

  return useMemo(() => {
    const priced: PricedLine[] = [];
    for (const line of lines) {
      const product = getProduct(line.slug);
      if (!product) continue;
      const price = unitPrice(product, line.selections);
      priced.push({
        ...line,
        product,
        unitPrice: price,
        lineTotal: price * line.quantity,
        details: describeSelections(product, line.selections),
      });
    }
    const subtotal = priced.reduce((sum, line) => sum + line.lineTotal, 0);
    const itemCount = priced.reduce((sum, line) => sum + line.quantity, 0);
    const delivery = subtotal === 0 || subtotal >= FREE_DELIVERY_FROM ? 0 : DELIVERY_FEE;
    return {
      lines: priced,
      isOpen,
      itemCount,
      subtotal,
      delivery,
      total: subtotal + delivery,
      freeDeliveryGap: Math.max(0, FREE_DELIVERY_FROM - subtotal),
    };
  }, [lines, isOpen]);
};
