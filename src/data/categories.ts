import type { Category } from "@/types/catalog";

export const CATEGORIES: Category[] = [
  {
    slug: "burgers",
    name: "Burgers",
    tagline: "Smashed thin, stacked high",
    description:
      "Every burger starts as a ball of beef ground that morning, pressed hard into a 260° plate until the edges go lacy. Cheese goes on before the flip. Most of them are doubles, because one patty is a warm-up.",
    palette: { bg: "#ffc21a", fg: "#2b1407" },
    heroProduct: "the-ooze",
  },
  {
    slug: "chicken",
    name: "Chicken",
    tagline: "Brined overnight, fried twice",
    description:
      "Thigh meat only. It sits in buttermilk and pickle brine overnight, gets dredged twice and fried until it shatters. Pick your heat; we won't judge, but the kitchen will.",
    palette: { bg: "#e3261b", fg: "#fff8e7" },
    heroProduct: "hot-honey-chicken",
  },
  {
    slug: "fries",
    name: "Fries",
    tagline: "Crinkle cut, salted hot",
    description:
      "Crinkle cut because the ridges hold more salt and more sauce. Fried in clean oil, salted the second they come out, and buried under cheese if you ask nicely.",
    palette: { bg: "#f28c28", fg: "#2b1407" },
    heroProduct: "loaded-ooze-fries",
  },
  {
    slug: "sides",
    name: "Sides",
    tagline: "The supporting cast",
    description:
      "Onion rings with a beer-free batter, pickles that crunch twice, mozzarella that stretches across the table. Small plates for the people who can't choose.",
    palette: { bg: "#6b9a2e", fg: "#fff8e7" },
    heroProduct: "onion-rings",
  },
  {
    slug: "drinks",
    name: "Drinks",
    tagline: "Cold, sweet, thick",
    description:
      "House hibiscus brewed every morning, mint lemonade blended to order and shakes so thick the straw stands up on its own.",
    palette: { bg: "#9e1b3c", fg: "#fff8e7" },
    heroProduct: "lotus-shake",
  },
  {
    slug: "desserts",
    name: "Desserts",
    tagline: "You have room",
    description:
      "Soft serve, warm cookies and a brownie with a crackled top. Small enough to finish, big enough that you'll want to share and then won't.",
    palette: { bg: "#fff8e7", fg: "#2b1407" },
    heroProduct: "ooze-sundae",
  },
  {
    slug: "combos",
    name: "Combos",
    tagline: "Burger, fries, drink, sorted",
    description:
      "The full tray: a burger, a carton of fries and a cold drink, for less than buying them apart. Swap the fries or upgrade the drink on the product page.",
    palette: { bg: "#2b1407", fg: "#ffc21a" },
    heroProduct: "the-ooze-combo",
  },
];
