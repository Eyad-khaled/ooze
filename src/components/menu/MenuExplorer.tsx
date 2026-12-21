"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useId, useMemo, useRef, useState } from "react";
import { ProductCard } from "@/components/product/ProductCard";
import { CATEGORIES } from "@/data/categories";
import { pluralize } from "@/lib/format";
import { EASE, Flip, gsap, prefersReducedMotion, useGSAP } from "@/lib/gsap";
import {
  applyCriteria,
  countByCategory,
  criteriaFromParams,
  criteriaToQueryString,
  DEFAULT_CRITERIA,
  getActiveFilters,
  SORT_OPTIONS,
  type MenuCriteria,
  type SortKey,
} from "@/lib/menu-filter";
import type { CategorySlug, Product } from "@/types/catalog";
import { FilterPanel } from "./FilterPanel";
import styles from "./MenuExplorer.module.css";

type MenuExplorerProps = {
  products: Product[];
  /** When set, the explorer is locked to one category (category pages) */
  scope?: CategorySlug;
};

/**
 * Search, filter and sort over the catalogue. All the matching lives in
 * lib/menu-filter so the menu and category pages share one implementation.
 * State is mirrored into the URL, so a filtered view can be shared or reloaded.
 */
export const MenuExplorer = ({ products, scope }: MenuExplorerProps) => {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const [criteria, setCriteriaState] = useState<MenuCriteria>(() => {
    const fromUrl = criteriaFromParams(searchParams);
    return scope ? { ...fromUrl, categories: [] } : fromUrl;
  });
  const [sheetOpen, setSheetOpen] = useState(false);
  const gridRef = useRef<HTMLUListElement>(null);
  const flipState = useRef<Flip.FlipState | null>(null);
  const searchId = useId();

  const results = useMemo(() => applyCriteria(products, criteria), [products, criteria]);
  const categoryCounts = useMemo(() => countByCategory(products, criteria), [products, criteria]);
  const active = getActiveFilters(criteria);
  const resultKey = results.map((p) => p.slug).join(",");

  const setCriteria = (next: MenuCriteria, { animate = true } = {}) => {
    if (animate && gridRef.current && !prefersReducedMotion()) {
      flipState.current = Flip.getState(gridRef.current.querySelectorAll("[data-flip-id]"));
    }
    setCriteriaState(next);
    window.history.replaceState(null, "", `${pathname}${criteriaToQueryString(next)}`);
  };

  /* Cards glide to their new places; newcomers pop in */
  useGSAP(
    () => {
      const state = flipState.current;
      flipState.current = null;
      if (!state || !gridRef.current) return;
      Flip.from(state, {
        targets: gridRef.current.querySelectorAll("[data-flip-id]"),
        duration: 0.6,
        ease: EASE.inOut,
        stagger: 0.02,
        absolute: true,
        onEnter: (elements) =>
          gsap.fromTo(elements, { opacity: 0, scale: 0.85, y: 30 }, { opacity: 1, scale: 1, y: 0, duration: 0.5, stagger: 0.03, ease: EASE.out }),
      });
    },
    { dependencies: [resultKey] },
  );

  /* First paint: cards rise in a stagger */
  useGSAP(() => {
    if (!gridRef.current || prefersReducedMotion()) return;
    gsap.from(gridRef.current.children, { y: 60, opacity: 0, duration: 0.8, ease: EASE.out, stagger: { each: 0.04, from: "start" } });
  }, []);

  const selectedTab = criteria.categories.length === 1 ? criteria.categories[0] : criteria.categories.length === 0 ? "all" : null;

  return (
    <div className={styles.explorer}>
      <div className={styles.toolbar}>
        <div className={styles.search}>
          <label htmlFor={searchId} className="sr-only">
            Search the menu
          </label>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="10.5" cy="10.5" r="6.5" stroke="currentColor" strokeWidth="2.4" fill="none" />
            <path d="M15.5 15.5L21 21" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
          </svg>
          <input
            id={searchId}
            type="search"
            placeholder={scope ? "Search this section" : "Search burgers, sauces, pickles…"}
            value={criteria.query}
            onChange={(event) => setCriteria({ ...criteria, query: event.target.value }, { animate: false })}
            autoComplete="off"
          />
          {criteria.query && (
            <button type="button" className={styles.clearSearch} onClick={() => setCriteria({ ...criteria, query: "" })} aria-label="Clear search">
              <svg viewBox="0 0 20 20" aria-hidden="true">
                <path d="M5 5l10 10M15 5L5 15" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
              </svg>
            </button>
          )}
        </div>

        <label className={styles.sort}>
          <span>Sort</span>
          <select value={criteria.sort} onChange={(event) => setCriteria({ ...criteria, sort: event.target.value as SortKey })}>
            {SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>

        <button type="button" className={styles.filtersButton} onClick={() => setSheetOpen(true)} aria-haspopup="dialog">
          Filters
          {active.length > 0 && <span className="tabular">{active.length}</span>}
        </button>
      </div>

      {!scope && (
        <nav className={styles.tabs} aria-label="Categories">
          <button type="button" aria-pressed={selectedTab === "all"} onClick={() => setCriteria({ ...criteria, categories: [] })}>
            All <span className="tabular">{Object.values(categoryCounts).reduce((a, b) => a + b, 0)}</span>
          </button>
          {CATEGORIES.map((category) => (
            <button
              key={category.slug}
              type="button"
              aria-pressed={selectedTab === category.slug}
              onClick={() => setCriteria({ ...criteria, categories: selectedTab === category.slug ? [] : [category.slug] })}
            >
              {category.name} <span className="tabular">{categoryCounts[category.slug]}</span>
            </button>
          ))}
        </nav>
      )}

      <div className={styles.body}>
        <FilterPanel
          criteria={criteria}
          onChange={setCriteria}
          showCategories={!scope}
          categoryCounts={categoryCounts}
          open={sheetOpen}
          onClose={() => setSheetOpen(false)}
          resultCount={results.length}
        />

        <div className={styles.results}>
          <div className={styles.summary}>
            <p aria-live="polite" className="tabular">
              {active.length === 0
                ? `Showing all ${pluralize(results.length, "item")}`
                : `${pluralize(results.length, "match", "matches")}`}
            </p>
            {active.length > 0 && (
              <ul className={styles.chips} aria-label="Active filters">
                {active.map((filter) => (
                  <li key={filter.id}>
                    <button type="button" onClick={() => setCriteria(filter.remove(criteria))} aria-label={`Remove filter ${filter.label}`}>
                      {filter.label}
                      <svg viewBox="0 0 20 20" aria-hidden="true">
                        <path d="M6 6l8 8M14 6l-8 8" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
                      </svg>
                    </button>
                  </li>
                ))}
                <li>
                  <button type="button" className={styles.clearAll} onClick={() => setCriteria({ ...DEFAULT_CRITERIA, sort: criteria.sort })}>
                    Clear all
                  </button>
                </li>
              </ul>
            )}
          </div>

          {results.length > 0 ? (
            <ul ref={gridRef} className={styles.grid}>
              {results.map((product) => (
                <li key={product.slug} data-flip-id={product.slug}>
                  <ProductCard product={product} />
                </li>
              ))}
            </ul>
          ) : (
            <div className={styles.empty} role="status">
              <svg viewBox="0 0 120 80" aria-hidden="true">
                <path d="M14 60c0-30 20-46 46-46s46 16 46 46z" fill="#e8a04a" />
                <path d="M10 66h100c0 8-12 10-50 10S10 74 10 66z" fill="#e8a04a" />
                <circle cx="46" cy="40" r="4" fill="#2b1407" />
                <circle cx="74" cy="40" r="4" fill="#2b1407" />
                <path d="M48 54q12-8 24 0" stroke="#2b1407" strokeWidth="3" fill="none" strokeLinecap="round" />
              </svg>
              <h2>Nothing matches that.</h2>
              <p>
                {criteria.query
                  ? `No item mentions “${criteria.query.trim()}” with these filters. Try a different word or loosen a filter.`
                  : "No item fits every filter at once. Remove one to see more."}
              </p>
              <button type="button" className="btn" onClick={() => setCriteria({ ...DEFAULT_CRITERIA, sort: criteria.sort })}>
                Clear all filters
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

/** Static grid rendered on the server before the explorer takes over (and without JS) */
export const StaticProductGrid = ({ products }: { products: Product[] }) => (
  <div className={styles.explorer}>
    <ul className={styles.grid} style={{ marginTop: 24 }}>
      {applyCriteria(products, DEFAULT_CRITERIA).map((product) => (
        <li key={product.slug}>
          <ProductCard product={product} />
        </li>
      ))}
    </ul>
  </div>
);
