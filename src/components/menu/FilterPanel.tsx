"use client";

import { useRef } from "react";
import { CATEGORIES } from "@/data/categories";
import { PRICE_BOUNDS } from "@/lib/catalog";
import { formatPrice, pluralize } from "@/lib/format";
import { EASE, gsap, prefersReducedMotion, useGSAP } from "@/lib/gsap";
import { DIETARY_LABELS, toggleItem, type MenuCriteria } from "@/lib/menu-filter";
import { DIETARY_TAGS, type CategorySlug } from "@/types/catalog";
import styles from "./FilterPanel.module.css";

type FilterPanelProps = {
  criteria: MenuCriteria;
  onChange: (next: MenuCriteria) => void;
  showCategories: boolean;
  categoryCounts: Record<CategorySlug, number>;
  /** Mobile sheet state; on wide screens the panel is always visible as a sidebar */
  open: boolean;
  onClose: () => void;
  resultCount: number;
};

const STEP = 5;

export const FilterPanel = ({ criteria, onChange, showCategories, categoryCounts, open, onClose, resultCount }: FilterPanelProps) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const min = criteria.minPrice ?? PRICE_BOUNDS.min;
  const max = criteria.maxPrice ?? PRICE_BOUNDS.max;

  /* Mobile: slide the sheet up from the bottom */
  useGSAP(
    () => {
      const dialog = dialogRef.current;
      if (!dialog) return;
      const sheet = dialog.firstElementChild;
      const duration = prefersReducedMotion() ? 0.01 : 0.5;
      if (open && !dialog.open) {
        dialog.showModal();
        gsap.fromTo(sheet, { yPercent: 100 }, { yPercent: 0, duration, ease: EASE.out });
      } else if (!open && dialog.open) {
        gsap.to(sheet, { yPercent: 100, duration: duration * 0.6, ease: "power3.in", onComplete: () => dialog.close() });
      }
    },
    { dependencies: [open] },
  );

  const setPrice = (nextMin: number, nextMax: number) => {
    onChange({
      ...criteria,
      minPrice: nextMin <= PRICE_BOUNDS.min ? null : nextMin,
      maxPrice: nextMax >= PRICE_BOUNDS.max ? null : nextMax,
    });
  };

  const span = PRICE_BOUNDS.max - PRICE_BOUNDS.min;
  const fill = {
    left: `${((min - PRICE_BOUNDS.min) / span) * 100}%`,
    right: `${100 - ((max - PRICE_BOUNDS.min) / span) * 100}%`,
  };

  const content = (
    <>
      {showCategories && (
        <fieldset className={styles.group}>
          <legend>Category</legend>
          {CATEGORIES.map((category) => (
            <label key={category.slug} className={styles.check}>
              <input
                type="checkbox"
                checked={criteria.categories.includes(category.slug)}
                onChange={() => onChange({ ...criteria, categories: toggleItem(criteria.categories, category.slug) })}
              />
              <span>{category.name}</span>
              <span className={`${styles.count} tabular`}>{categoryCounts[category.slug]}</span>
            </label>
          ))}
        </fieldset>
      )}

      <fieldset className={styles.group}>
        <legend>Dietary</legend>
        {DIETARY_TAGS.map((tag) => (
          <label key={tag} className={styles.check}>
            <input
              type="checkbox"
              checked={criteria.dietary.includes(tag)}
              onChange={() => onChange({ ...criteria, dietary: toggleItem(criteria.dietary, tag) })}
            />
            <span>{DIETARY_LABELS[tag]}</span>
          </label>
        ))}
      </fieldset>

      <fieldset className={styles.group}>
        <legend>Price</legend>
        <p className={`${styles.priceValue} tabular`}>
          {formatPrice(min)} to {formatPrice(max)}
        </p>
        <div className={styles.range}>
          <span className={styles.track} aria-hidden="true">
            <span style={fill} />
          </span>
          <input
            type="range"
            aria-label="Minimum price"
            min={PRICE_BOUNDS.min}
            max={PRICE_BOUNDS.max}
            step={STEP}
            value={min}
            onChange={(event) => setPrice(Math.min(Number(event.target.value), max - STEP), max)}
          />
          <input
            type="range"
            aria-label="Maximum price"
            min={PRICE_BOUNDS.min}
            max={PRICE_BOUNDS.max}
            step={STEP}
            value={max}
            onChange={(event) => setPrice(min, Math.max(Number(event.target.value), min + STEP))}
          />
        </div>
        <div className={styles.presets}>
          {[
            { label: "Under 100", min: PRICE_BOUNDS.min, max: 100 },
            { label: "100 to 300", min: 100, max: 300 },
            { label: "300 and up", min: 300, max: PRICE_BOUNDS.max },
          ].map((preset) => (
            <button
              key={preset.label}
              type="button"
              aria-pressed={min === preset.min && max === preset.max}
              onClick={() => setPrice(preset.min, preset.max)}
            >
              {preset.label}
            </button>
          ))}
        </div>
      </fieldset>
    </>
  );

  return (
    <>
      <aside className={styles.sidebar} aria-label="Filters">
        {content}
      </aside>

      <dialog
        ref={dialogRef}
        className={styles.dialog}
        aria-label="Filters"
        onCancel={(event) => {
          event.preventDefault();
          onClose();
        }}
        onClick={(event) => {
          if (event.target === dialogRef.current) onClose();
        }}
      >
        <div className={styles.sheet}>
          <div className={styles.sheetHead}>
            <h2>Filters</h2>
            <button type="button" onClick={onClose} aria-label="Close filters" className={styles.close}>
              <svg viewBox="0 0 20 20" aria-hidden="true">
                <path d="M4 4l12 12M16 4L4 16" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
              </svg>
            </button>
          </div>
          <div className={styles.sheetBody}>{content}</div>
          <div className={styles.sheetFoot}>
            <button type="button" className="btn btn-lg" onClick={onClose}>
              Show {pluralize(resultCount, "result")}
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
};
