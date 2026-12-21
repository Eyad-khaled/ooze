import { OPTION_GROUPS } from "@/data/options";
import type { OptionGroupId, Product, Selections } from "@/types/catalog";

/** Every single-choice group starts on its first option; multi groups start empty */
export const defaultSelections = (product: Product): Selections => {
  const selections: Selections = {};
  for (const id of product.optionGroups) {
    const group = OPTION_GROUPS[id];
    selections[id] = group.type === "single" ? [group.options[0].id] : [];
  }
  return selections;
};

/** Drops unknown groups/options and enforces single/max rules, so stale cart data can't break pricing */
export const sanitizeSelections = (product: Product, selections: Selections): Selections => {
  const clean = defaultSelections(product);
  for (const id of product.optionGroups) {
    const group = OPTION_GROUPS[id];
    const valid = (selections[id] ?? []).filter((optionId) =>
      group.options.some((option) => option.id === optionId),
    );
    if (group.type === "single") {
      if (valid.length > 0) clean[id] = [valid[0]];
    } else {
      clean[id] = valid.slice(0, group.max ?? group.options.length);
    }
  }
  return clean;
};

export const unitPrice = (product: Product, selections: Selections): number => {
  let total = product.price;
  for (const id of product.optionGroups) {
    const chosen = selections[id] ?? [];
    for (const option of OPTION_GROUPS[id].options) {
      if (chosen.includes(option.id)) total += option.price;
    }
  }
  return total;
};

/** Human-readable list of non-default choices, for cart lines */
export const describeSelections = (product: Product, selections: Selections): string[] => {
  const defaults = defaultSelections(product);
  const lines: string[] = [];
  for (const id of product.optionGroups) {
    const group = OPTION_GROUPS[id];
    const chosen = selections[id] ?? [];
    if (group.type === "single" && chosen[0] === defaults[id]?.[0]) continue;
    for (const option of group.options) {
      if (chosen.includes(option.id)) lines.push(option.label);
    }
  }
  return lines;
};

/** Stable identity for "same product with the same choices" */
export const lineKey = (slug: string, selections: Selections): string => {
  const parts = (Object.keys(selections) as OptionGroupId[])
    .sort()
    .map((id) => `${id}:${[...(selections[id] ?? [])].sort().join(",")}`);
  return [slug, ...parts].join("|");
};
