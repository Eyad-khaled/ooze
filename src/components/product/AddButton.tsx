"use client";

import { useRef, useState, type ReactNode } from "react";
import { announceCartAdd } from "@/lib/cart/events";
import { cartStore } from "@/lib/cart/store";
import type { Selections } from "@/types/catalog";

type AddButtonProps = {
  slug: string;
  selections: Selections;
  quantity?: number;
  color: string;
  className?: string;
  label: string;
  children: ReactNode;
  addedChildren?: ReactNode;
  onAdded?: () => void;
};

/** Adds to the bag, launches the fly-to-bag chip and briefly confirms in place */
export const AddButton = ({
  slug,
  selections,
  quantity = 1,
  color,
  className,
  label,
  children,
  addedChildren,
  onAdded,
}: AddButtonProps) => {
  const ref = useRef<HTMLButtonElement>(null);
  const [added, setAdded] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  const handleClick = () => {
    cartStore.add(slug, selections, quantity);
    announceCartAdd({ from: ref.current?.getBoundingClientRect() ?? null, quantity, color });
    setAdded(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setAdded(false), 1600);
    onAdded?.();
  };

  return (
    <button ref={ref} type="button" className={className} onClick={handleClick} aria-label={label} data-added={added || undefined}>
      {added && addedChildren ? addedChildren : children}
      <span className="sr-only" aria-live="polite">
        {added ? "Added to your bag" : ""}
      </span>
    </button>
  );
};
