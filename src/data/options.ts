import type { OptionGroup, OptionGroupId } from "@/types/catalog";

export const OPTION_GROUPS: Record<OptionGroupId, OptionGroup> = {
  "burger-extras": {
    id: "burger-extras",
    label: "Load it up",
    type: "multi",
    options: [
      { id: "extra-patty", label: "Extra smashed patty", price: 80 },
      { id: "extra-cheese", label: "Extra cheddar", price: 30 },
      { id: "beef-bacon", label: "Beef bacon", price: 45 },
      { id: "fried-egg", label: "Fried egg", price: 30 },
      { id: "jalapenos", label: "Pickled jalapeños", price: 20 },
      { id: "caramelised-onion", label: "Caramelised onion", price: 25 },
    ],
  },
  "burger-hold": {
    id: "burger-hold",
    label: "Hold something",
    hint: "Free",
    type: "multi",
    options: [
      { id: "no-pickles", label: "No pickles", price: 0 },
      { id: "no-onion", label: "No onion", price: 0 },
      { id: "no-sauce", label: "No sauce", price: 0 },
      { id: "lettuce-wrap", label: "Lettuce wrap, no bun", price: 0 },
    ],
  },
  "chicken-heat": {
    id: "chicken-heat",
    label: "Heat",
    type: "single",
    options: [
      { id: "mild", label: "Mild", price: 0 },
      { id: "medium", label: "Medium", price: 0 },
      { id: "hot", label: "Hot", price: 0 },
      { id: "cairo-hot", label: "Cairo hot (you were warned)", price: 0 },
    ],
  },
  "fries-size": {
    id: "fries-size",
    label: "Size",
    type: "single",
    options: [
      { id: "regular", label: "Regular", price: 0 },
      { id: "large", label: "Large", price: 30 },
    ],
  },
  dips: {
    id: "dips",
    label: "Dips",
    hint: "Up to 3",
    type: "multi",
    max: 3,
    options: [
      { id: "ooze-sauce", label: "Ooze sauce", price: 15 },
      { id: "garlic-toum", label: "Garlic toum", price: 15 },
      { id: "chipotle-mayo", label: "Chipotle mayo", price: 15 },
      { id: "honey-mustard", label: "Honey mustard", price: 15 },
    ],
  },
  "drink-size": {
    id: "drink-size",
    label: "Size",
    type: "single",
    options: [
      { id: "regular", label: "Regular, 400 ml", price: 0 },
      { id: "large", label: "Large, 600 ml", price: 15 },
    ],
  },
  ice: {
    id: "ice",
    label: "Ice",
    type: "single",
    options: [
      { id: "regular-ice", label: "Regular ice", price: 0 },
      { id: "light-ice", label: "Light ice", price: 0 },
      { id: "no-ice", label: "No ice", price: 0 },
    ],
  },
  "shake-toppings": {
    id: "shake-toppings",
    label: "On top",
    type: "multi",
    options: [
      { id: "whipped-cream", label: "Whipped cream", price: 10 },
      { id: "lotus-crumble", label: "Lotus crumble", price: 15 },
      { id: "fudge-drizzle", label: "Fudge drizzle", price: 15 },
    ],
  },
  "combo-fries": {
    id: "combo-fries",
    label: "Fries",
    type: "single",
    options: [
      { id: "crinkle", label: "Crinkle fries", price: 0 },
      { id: "cheese-ooze", label: "Cheese ooze fries", price: 35 },
      { id: "sweet-potato", label: "Sweet potato fries", price: 25 },
    ],
  },
  "combo-drink": {
    id: "combo-drink",
    label: "Drink",
    type: "single",
    options: [
      { id: "cola", label: "Cola", price: 0 },
      { id: "hibiscus", label: "Hibiscus cooler", price: 0 },
      { id: "mint-lemonade", label: "Mint lemonade", price: 10 },
      { id: "vanilla-shake", label: "Vanilla shake", price: 50 },
    ],
  },
};
