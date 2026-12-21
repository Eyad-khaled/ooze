export const CATEGORY_SLUGS = [
  "burgers",
  "chicken",
  "fries",
  "sides",
  "drinks",
  "desserts",
  "combos",
] as const;

export type CategorySlug = (typeof CATEGORY_SLUGS)[number];

export const DIETARY_TAGS = ["vegetarian", "vegan", "spicy", "gluten-free"] as const;
export type DietaryTag = (typeof DIETARY_TAGS)[number];

export type Badge = "bestseller" | "new" | "limited";

export type Nutrition = {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
};

export type Palette = {
  /** Card / stage background */
  bg: string;
  /** Text colour that reads on `bg` */
  fg: string;
};

/* ---------- Illustration specs ---------- */

export type BunStyle = "sesame" | "brioche" | "charcoal" | "potato";
export type PattyStyle = "beef" | "chicken" | "falafel" | "mushroom";
export type BurgerExtra =
  | "bacon"
  | "onion"
  | "pickles"
  | "jalapeno"
  | "egg"
  | "mushrooms"
  | "rings"
  | "tomato"
  | "lettuce"
  | "slaw";

export type BurgerArtSpec = {
  kind: "burger";
  bun: BunStyle;
  patties: PattyStyle[];
  /** Cheese colour, or null for no cheese */
  cheese: string | null;
  sauce: string;
  /** Layers between top bun and the first patty, listed top to bottom */
  toppings: BurgerExtra[];
};

export type FriesArtSpec = {
  kind: "fries";
  style: "crinkle" | "cheese" | "loaded" | "sweet" | "dukkah";
  carton: string;
};

export type SideArtSpec = {
  kind: "side";
  style: "rings" | "pickles" | "sticks" | "slaw" | "bites" | "tenders" | "wings";
};

export type DrinkArtSpec = {
  kind: "drink";
  style: "cup" | "shake" | "bottle" | "glass";
  liquid: string;
  accent: string;
};

export type DessertArtSpec = {
  kind: "dessert";
  style: "sundae" | "cookie" | "brownie" | "pie" | "cone";
  accent: string;
};

export type ComboArtSpec = {
  kind: "combo";
  burger: BurgerArtSpec;
  fries: FriesArtSpec;
  drink: DrinkArtSpec;
};

export type ArtSpec =
  | BurgerArtSpec
  | FriesArtSpec
  | SideArtSpec
  | DrinkArtSpec
  | DessertArtSpec
  | ComboArtSpec;

/* ---------- Customisation ---------- */

export type OptionGroupId =
  | "burger-extras"
  | "burger-hold"
  | "chicken-heat"
  | "fries-size"
  | "dips"
  | "drink-size"
  | "ice"
  | "shake-toppings"
  | "combo-fries"
  | "combo-drink";

export type Option = {
  id: string;
  label: string;
  /** Price added per unit, in EGP */
  price: number;
};

export type OptionGroup = {
  id: OptionGroupId;
  label: string;
  hint?: string;
  /** "single" always has exactly one choice; "multi" allows zero or more up to `max` */
  type: "single" | "multi";
  max?: number;
  options: Option[];
};

/** Selected option ids keyed by group */
export type Selections = Partial<Record<OptionGroupId, string[]>>;

/* ---------- Catalogue ---------- */

export type Product = {
  id: string;
  slug: string;
  name: string;
  category: CategorySlug;
  /** One line, shown on cards */
  description: string;
  /** A short paragraph for the product page */
  story: string;
  price: number;
  ingredients: string[];
  dietary: DietaryTag[];
  badges: Badge[];
  rating: number;
  reviewCount: number;
  /** Orders per week in this concept; drives "popular" sorting */
  popularity: number;
  nutrition?: Nutrition;
  optionGroups: OptionGroupId[];
  /** Slugs of products that go well with this one */
  pairsWith: string[];
  /** For combos: slugs of the items inside */
  includes?: string[];
  palette: Palette;
  art: ArtSpec;
};

export type Category = {
  slug: CategorySlug;
  name: string;
  /** Short headline used on tiles */
  tagline: string;
  description: string;
  palette: Palette;
  /** Product slug whose art represents the category */
  heroProduct: string;
};
