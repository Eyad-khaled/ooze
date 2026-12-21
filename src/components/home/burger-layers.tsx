import type { ReactNode } from "react";

export type BreakdownLayer = {
  id: string;
  name: string;
  description: string;
  /** Vertical extent in the 600 × 600 drawing, used to space the exploded stack */
  top: number;
  bottom: number;
  art: ReactNode;
};

/** The original OOZE illustration, one layer per group, listed top to bottom */
export const BREAKDOWN_LAYERS: BreakdownLayer[] = [
  {
    id: "bun-top",
    name: "Sesame bun",
    description: "Steamed on the plate for the last ten seconds so it goes soft.",
    top: 110,
    bottom: 298,
    art: (
      <>
        <path d="M104 286c0-120 86-176 196-176s196 56 196 176q0 12-14 12h-364q-18 0-18-12z" fill="url(#ooze-bun)" />
        <path d="M150 180q60-50 120-54" stroke="#fbe2b0" strokeWidth="10" strokeLinecap="round" fill="none" opacity=".7" />
        <g fill="#fff3d6">
          <ellipse cx="230" cy="168" rx="8" ry="4" transform="rotate(-20 230 168)" />
          <ellipse cx="300" cy="150" rx="8" ry="4" />
          <ellipse cx="370" cy="170" rx="8" ry="4" transform="rotate(20 370 170)" />
          <ellipse cx="190" cy="214" rx="8" ry="4" transform="rotate(-30 190 214)" />
          <ellipse cx="270" cy="200" rx="8" ry="4" transform="rotate(10 270 200)" />
          <ellipse cx="340" cy="210" rx="8" ry="4" transform="rotate(-10 340 210)" />
          <ellipse cx="410" cy="216" rx="8" ry="4" transform="rotate(30 410 216)" />
          <ellipse cx="240" cy="246" rx="8" ry="4" transform="rotate(15 240 246)" />
          <ellipse cx="320" cy="250" rx="8" ry="4" />
          <ellipse cx="390" cy="252" rx="8" ry="4" transform="rotate(-15 390 252)" />
        </g>
      </>
    ),
  },
  {
    id: "lettuce",
    name: "Iceberg",
    description: "Shredded to order, cold and loud.",
    top: 262,
    bottom: 300,
    art: (
      <>
        <path d="M92 292q24-26 48-4q24-24 48-2q26-26 52-2q26-24 52-2q26-26 52-2q26-24 52-2q24-24 48 0q20-20 40 8q-10 10-30 6h-336q-22 4-26 0z" fill="#6b9a2e" />
        <path d="M110 288q30-12 60 0q30-12 60 0q30-12 60 0q30-12 60 0q30-12 60 0q30-12 60 0" stroke="#9cc95a" strokeWidth="4" fill="none" />
      </>
    ),
  },
  {
    id: "tomato",
    name: "Tomato",
    description: "Sliced to order and salted. Never fridge-cold.",
    top: 288,
    bottom: 324,
    art: (
      <>
        <ellipse cx="220" cy="306" rx="96" ry="18" fill="#d8301f" />
        <ellipse cx="380" cy="306" rx="96" ry="18" fill="#e3401f" />
        <ellipse cx="220" cy="302" rx="70" ry="10" fill="#f25a3c" />
        <ellipse cx="380" cy="302" rx="70" ry="10" fill="#f56a46" />
      </>
    ),
  },
  {
    id: "patty-one",
    name: "Patty one",
    description: "90 g of beef ground this morning, smashed until the edges go lacy.",
    top: 318,
    bottom: 366,
    art: (
      <>
        <rect x="100" y="318" width="400" height="48" rx="24" fill="url(#ooze-patty)" />
        <path d="M100 338q20-10 40 2q20-12 40 0q22-10 44 2q22-12 44 0q22-10 44 2q22-12 44 0q22-10 44 2q22-12 44 0q20-8 44 4" stroke="#8a4a1f" strokeWidth="5" fill="none" opacity=".7" />
      </>
    ),
  },
  {
    id: "cheese",
    name: "Cheddar",
    description: "Goes on before the flip, so it melts into the crust.",
    top: 362,
    bottom: 410,
    art: <path d="M96 362h408l-20 18l-10 30l-12-28l-60 4l-14 44l-16-44l-80 2l-12 36l-14-36l-90-2l-10 26l-12-28l-40-4z" fill="#ffb703" />,
  },
  {
    id: "patty-two",
    name: "Patty two",
    description: "Because one patty is a warm-up.",
    top: 372,
    bottom: 416,
    art: (
      <>
        <rect x="104" y="372" width="392" height="44" rx="22" fill="url(#ooze-patty)" />
        <path d="M104 392q20-10 40 2q20-12 40 0q22-10 44 2q22-12 44 0q22-10 44 2q22-12 44 0q22-10 44 2q22-12 44 0q20-8 40 4" stroke="#8a4a1f" strokeWidth="5" fill="none" opacity=".7" />
      </>
    ),
  },
  {
    id: "sauce",
    name: "House sauce",
    description: "Mayo, ketchup, mustard and pickle brine. A lot of it.",
    top: 406,
    bottom: 428,
    art: <path d="M118 420q30 22 60 4q34 24 70 2q40 22 76 0q36 22 74 2q30 20 64-6v-14h-344z" fill="#f28c28" />,
  },
  {
    id: "bun-bottom",
    name: "Brioche heel",
    description: "Toasted in butter so the sauce can't soak through.",
    top: 430,
    bottom: 480,
    art: (
      <>
        <path d="M108 430h384c0 36-40 50-192 50s-192-14-192-50z" fill="url(#ooze-bun)" />
        <path d="M112 430h376" stroke="#fbe2b0" strokeWidth="6" strokeLinecap="round" />
      </>
    ),
  },
];

export const BreakdownDefs = () => (
  <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true" focusable="false">
    <defs>
      <radialGradient id="ooze-bun" cx=".4" cy=".25" r=".9">
        <stop offset="0" stopColor="#f6c06b" />
        <stop offset=".6" stopColor="#e8a04a" />
        <stop offset="1" stopColor="#b8692a" />
      </radialGradient>
      <linearGradient id="ooze-patty" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#6b3415" />
        <stop offset="1" stopColor="#3a1a08" />
      </linearGradient>
    </defs>
  </svg>
);
