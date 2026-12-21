export type Branch = {
  slug: string;
  name: string;
  street: string;
  hours: string;
  phone: string;
  /** Position on the illustrated city map, in % of its width/height */
  map: { x: number; y: number };
};

export const BRANCHES: Branch[] = [
  { slug: "zamalek", name: "Zamalek", street: "26th of July St.", hours: "1 pm – 2 am", phone: "+20 2 2735 0001", map: { x: 41, y: 38 } },
  { slug: "maadi", name: "Maadi", street: "Road 9", hours: "1 pm – 2 am", phone: "+20 2 2358 0002", map: { x: 47, y: 74 } },
  { slug: "new-cairo", name: "New Cairo", street: "90th Street", hours: "1 pm – 3 am", phone: "+20 2 2614 0003", map: { x: 82, y: 56 } },
  { slug: "sheikh-zayed", name: "Sheikh Zayed", street: "Arkan strip", hours: "2 pm – 2 am", phone: "+20 2 3851 0004", map: { x: 10, y: 54 } },
];

/** Opening hours, 0 = Sunday. `close` past 24 means after midnight. */
export const OPENING_HOURS: { day: string; open: number; close: number }[] = [
  { day: "Sunday", open: 13, close: 26 },
  { day: "Monday", open: 13, close: 26 },
  { day: "Tuesday", open: 13, close: 26 },
  { day: "Wednesday", open: 13, close: 26 },
  { day: "Thursday", open: 13, close: 27 },
  { day: "Friday", open: 14, close: 27 },
  { day: "Saturday", open: 13, close: 26 },
];

export const CONTACT = {
  phone: "+20 2 2735 0000",
  email: "hello@ooze.example",
  press: "press@ooze.example",
};

export const SOCIALS = [
  { name: "Instagram", handle: "@ooze.cairo", href: "https://www.instagram.com/" },
  { name: "TikTok", handle: "@ooze.cairo", href: "https://www.tiktok.com/" },
  { name: "Facebook", handle: "OOZE Smash Burgers", href: "https://www.facebook.com/" },
];

export type Review = {
  name: string;
  area: string;
  rating: number;
  text: string;
  product: string;
};

export const REVIEWS: Review[] = [
  { name: "Nour H.", area: "Zamalek", rating: 5, product: "the-ooze", text: "The edges on the patties are like lace. I've been three times this week and I'm not sorry." },
  { name: "Karim A.", area: "Maadi", rating: 5, product: "hot-honey-chicken", text: "Hot honey chicken at 1 am fixed a problem I didn't know I had." },
  { name: "Mariam S.", area: "New Cairo", rating: 4, product: "green-smash", text: "Finally a vegan burger that gets a real crust. The tahini is perfect." },
  { name: "Omar F.", area: "Sheikh Zayed", rating: 5, product: "lotus-shake", text: "The lotus shake is so thick the straw just stood there. Respect." },
  { name: "Laila M.", area: "Zamalek", rating: 5, product: "loaded-ooze-fries", text: "Ordered loaded fries as a side. They were not a side. They were dinner." },
  { name: "Youssef R.", area: "Maadi", rating: 5, product: "triple-threat", text: "Triple Threat needs a warning label. Ate it anyway, would again." },
  { name: "Hana K.", area: "New Cairo", rating: 4, product: "crinkle-fries", text: "Crinkle fries still crisp after a 25-minute delivery. How?" },
  { name: "Ziad T.", area: "Zamalek", rating: 5, product: "shawarma-smash", text: "Fries inside the bun, toum everywhere. It tastes like downtown at 2 am." },
];
