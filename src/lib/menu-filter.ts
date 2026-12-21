import { CATEGORY_SLUGS, DIETARY_TAGS } from "@/types/catalog";
import type { CategorySlug, DietaryTag, Product } from "@/types/catalog";
import { byPopularity, getCategory } from "./catalog";
import { formatPrice } from "./format";

export const SORT_OPTIONS = [
  { value: "popular", label: "Most popular" },
  { value: "rating", label: "Top rated" },
  { value: "price-asc", label: "Price, low to high" },
  { value: "price-desc", label: "Price, high to low" },
  { value: "name", label: "Name, A to Z" },
] as const;

export type SortKey = (typeof SORT_OPTIONS)[number]["value"];

export const DIETARY_LABELS: Record<DietaryTag, string> = {
  vegetarian: "Vegetarian",
  vegan: "Vegan",
  spicy: "Spicy",
  "gluten-free": "Gluten-free",
};

export type MenuCriteria = {
  query: string;
  categories: CategorySlug[];
  dietary: DietaryTag[];
  minPrice: number | null;
  maxPrice: number | null;
  sort: SortKey;
};

export const DEFAULT_CRITERIA: MenuCriteria = {
  query: "",
  categories: [],
  dietary: [],
  minPrice: null,
  maxPrice: null,
  sort: "popular",
};

/* ---------- matching ---------- */

const normalize = (text: string) =>
  text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

const searchText = (product: Product) =>
  normalize(
    [
      product.name,
      product.description,
      product.category,
      ...product.ingredients,
      ...product.dietary,
      ...product.badges,
    ].join(" "),
  );

/** Every word in the query has to appear somewhere in the product */
const matchesQuery = (product: Product, query: string) => {
  const words = normalize(query).split(/\s+/).filter(Boolean);
  if (words.length === 0) return true;
  const haystack = searchText(product);
  return words.every((word) => haystack.includes(word));
};

const matchesCriteria = (product: Product, criteria: MenuCriteria) =>
  (criteria.categories.length === 0 || criteria.categories.includes(product.category)) &&
  criteria.dietary.every((tag) => product.dietary.includes(tag)) &&
  (criteria.minPrice === null || product.price >= criteria.minPrice) &&
  (criteria.maxPrice === null || product.price <= criteria.maxPrice) &&
  matchesQuery(product, criteria.query);

const COMPARATORS: Record<SortKey, (a: Product, b: Product) => number> = {
  popular: byPopularity,
  rating: (a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount,
  "price-asc": (a, b) => a.price - b.price,
  "price-desc": (a, b) => b.price - a.price,
  name: (a, b) => a.name.localeCompare(b.name),
};

export const applyCriteria = (products: Product[], criteria: MenuCriteria): Product[] =>
  products.filter((product) => matchesCriteria(product, criteria)).sort(COMPARATORS[criteria.sort]);

/** How many products each category would show with every other filter applied */
export const countByCategory = (products: Product[], criteria: MenuCriteria) => {
  const withoutCategory = { ...criteria, categories: [] };
  const counts = Object.fromEntries(CATEGORY_SLUGS.map((slug) => [slug, 0])) as Record<CategorySlug, number>;
  for (const product of products) {
    if (matchesCriteria(product, withoutCategory)) counts[product.category] += 1;
  }
  return counts;
};

/* ---------- URL <-> criteria ---------- */

type ParamReader = { get: (key: string) => string | null };

const isSortKey = (value: string | null): value is SortKey =>
  SORT_OPTIONS.some((option) => option.value === value);

const readList = <T extends string>(value: string | null, allowed: readonly T[]): T[] =>
  (value ?? "")
    .split(",")
    .filter((item): item is T => (allowed as readonly string[]).includes(item));

const readPrice = (value: string | null) => {
  if (value === null || value === "") return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : null;
};

export const criteriaFromParams = (params: ParamReader): MenuCriteria => {
  const sort = params.get("sort");
  return {
    query: params.get("q") ?? "",
    categories: readList(params.get("category"), CATEGORY_SLUGS),
    dietary: readList(params.get("diet"), DIETARY_TAGS),
    minPrice: readPrice(params.get("min")),
    maxPrice: readPrice(params.get("max")),
    sort: isSortKey(sort) ? sort : DEFAULT_CRITERIA.sort,
  };
};

export const criteriaToQueryString = (criteria: MenuCriteria): string => {
  const params = new URLSearchParams();
  if (criteria.query.trim()) params.set("q", criteria.query.trim());
  if (criteria.categories.length) params.set("category", criteria.categories.join(","));
  if (criteria.dietary.length) params.set("diet", criteria.dietary.join(","));
  if (criteria.minPrice !== null) params.set("min", String(criteria.minPrice));
  if (criteria.maxPrice !== null) params.set("max", String(criteria.maxPrice));
  if (criteria.sort !== DEFAULT_CRITERIA.sort) params.set("sort", criteria.sort);
  const query = params.toString();
  return query ? `?${query}` : "";
};

/* ---------- active filter chips ---------- */

export type ActiveFilter = {
  id: string;
  label: string;
  remove: (criteria: MenuCriteria) => MenuCriteria;
};

export const getActiveFilters = (criteria: MenuCriteria): ActiveFilter[] => {
  const filters: ActiveFilter[] = [];
  if (criteria.query.trim()) {
    filters.push({ id: "query", label: `“${criteria.query.trim()}”`, remove: (c) => ({ ...c, query: "" }) });
  }
  for (const slug of criteria.categories) {
    filters.push({
      id: `category-${slug}`,
      label: getCategory(slug)?.name ?? slug,
      remove: (c) => ({ ...c, categories: c.categories.filter((s) => s !== slug) }),
    });
  }
  for (const tag of criteria.dietary) {
    filters.push({
      id: `diet-${tag}`,
      label: DIETARY_LABELS[tag],
      remove: (c) => ({ ...c, dietary: c.dietary.filter((t) => t !== tag) }),
    });
  }
  if (criteria.minPrice !== null || criteria.maxPrice !== null) {
    const label =
      criteria.minPrice !== null && criteria.maxPrice !== null
        ? `${formatPrice(criteria.minPrice)} to ${formatPrice(criteria.maxPrice)}`
        : criteria.minPrice !== null
          ? `From ${formatPrice(criteria.minPrice)}`
          : `Up to ${formatPrice(criteria.maxPrice ?? 0)}`;
    filters.push({ id: "price", label, remove: (c) => ({ ...c, minPrice: null, maxPrice: null }) });
  }
  return filters;
};

export const toggleItem = <T,>(list: T[], item: T): T[] =>
  list.includes(item) ? list.filter((entry) => entry !== item) : [...list, item];
