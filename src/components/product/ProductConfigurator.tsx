"use client";

import { useState } from "react";
import { QuantityStepper } from "@/components/ui/QuantityStepper";
import { getOptionGroups, getProduct } from "@/lib/catalog";
import { formatPrice } from "@/lib/format";
import { defaultSelections, unitPrice } from "@/lib/pricing";
import { MAX_LINE_QUANTITY } from "@/lib/cart/store";
import type { OptionGroup, Selections } from "@/types/catalog";
import { AddButton } from "./AddButton";
import styles from "./ProductConfigurator.module.css";

const toggle = (group: OptionGroup, current: string[], optionId: string): string[] => {
  if (group.type === "single") return [optionId];
  if (current.includes(optionId)) return current.filter((id) => id !== optionId);
  if (group.max && current.length >= group.max) return current;
  return [...current, optionId];
};

/** Options, quantity and a live total. Takes a slug so the server passes plain data. */
export const ProductConfigurator = ({ slug }: { slug: string }) => {
  const product = getProduct(slug);
  const [selections, setSelections] = useState<Selections>(() => (product ? defaultSelections(product) : {}));
  const [quantity, setQuantity] = useState(1);
  if (!product) return null;

  const groups = getOptionGroups(product);
  const each = unitPrice(product, selections);
  const total = each * quantity;
  const accent = product.palette.bg === "#2b1407" || product.palette.bg === "#fff8e7" ? "#ffc21a" : product.palette.bg;

  return (
    <div className={styles.configurator}>
      {groups.map((group) => {
        const chosen = selections[group.id] ?? [];
        const atMax = group.type === "multi" && group.max !== undefined && chosen.length >= group.max;
        return (
          <fieldset key={group.id} className={styles.group}>
            <legend>
              {group.label}
              {group.hint && <span>{group.hint}</span>}
            </legend>
            <div className={styles.options}>
              {group.options.map((option) => {
                const checked = chosen.includes(option.id);
                return (
                  <label key={option.id} className={styles.option} data-checked={checked || undefined}>
                    <input
                      type={group.type === "single" ? "radio" : "checkbox"}
                      name={`${product.slug}-${group.id}`}
                      checked={checked}
                      disabled={!checked && atMax}
                      onChange={() => setSelections({ ...selections, [group.id]: toggle(group, chosen, option.id) })}
                    />
                    <span>{option.label}</span>
                    {option.price > 0 && <span className={`${styles.optionPrice} tabular`}>+{formatPrice(option.price)}</span>}
                  </label>
                );
              })}
            </div>
          </fieldset>
        );
      })}

      <div className={styles.buy}>
        <QuantityStepper value={quantity} onChange={setQuantity} min={1} max={MAX_LINE_QUANTITY} label="Quantity" size="lg" />
        <AddButton
          slug={product.slug}
          selections={selections}
          quantity={quantity}
          color={accent}
          className={`btn btn-lg ${styles.add}`}
          label={`Add ${quantity} ${product.name} to your bag for ${formatPrice(total)}`}
          addedChildren={<>Added to your bag</>}
          onAdded={() => setQuantity(1)}
        >
          <span>Add to bag</span>
          <span className="tabular">{formatPrice(total)}</span>
        </AddButton>
      </div>
      {quantity > 1 && <p className={`${styles.each} tabular`}>{formatPrice(each)} each</p>}
    </div>
  );
};
