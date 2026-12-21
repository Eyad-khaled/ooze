import { CATEGORIES } from "@/data/categories";
import { OPTION_GROUPS } from "@/data/options";
import { PRODUCTS } from "@/data/products";
import type { Category, CategorySlug, OptionGroup, Product } from "@/types/catalog";

const productsBySlug = new Map(PRODUCTS.map((product) => [product.slug, product]));
const categoriesBySlug = new Map(CATEGORIES.map((category) => [category.slug, category]));

export const getAllProducts = (): Product[] => PRODUCTS;

export const getProduct = (slug: string): Product | undefined => productsBySlug.get(slug);

export const getProducts = (slugs: string[]): Product[] =>
  slugs.map((slug) => productsBySlug.get(slug)).filter((p): p is Product => Boolean(p));

export const getAllCategories = (): Category[] => CATEGORIES;

export const getCategory = (slug: string): Category | undefined =>
  categoriesBySlug.get(slug as CategorySlug);

export const getCategoryProducts = (slug: CategorySlug): Product[] =>
  PRODUCTS.filter((product) => product.category === slug);

export const getOptionGroups = (product: Product): OptionGroup[] =>
  product.optionGroups.map((id) => OPTION_GROUPS[id]);

export const byPopularity = (a: Product, b: Product) => b.popularity - a.popularity;

export const getBestSellers = (limit: number): Product[] =>
  [...PRODUCTS].sort(byPopularity).slice(0, limit);

export const getFeaturedBurgers = (): Product[] =>
  getProducts(["the-ooze", "hot-honey-smash", "mushroom-swiss", "pickle-party", "green-smash", "bacon-jam"]);

/** Same category first, ranked by shared dietary tags and popularity */
export const getRelatedProducts = (product: Product, limit: number): Product[] => {
  const shared = (other: Product) =>
    other.dietary.filter((tag) => product.dietary.includes(tag)).length;
  return PRODUCTS.filter((other) => other.category === product.category && other.slug !== product.slug)
    .sort((a, b) => shared(b) - shared(a) || byPopularity(a, b))
    .slice(0, limit);
};

export const PRICE_BOUNDS = {
  min: Math.min(...PRODUCTS.map((p) => p.price)),
  max: Math.max(...PRODUCTS.map((p) => p.price)),
};
