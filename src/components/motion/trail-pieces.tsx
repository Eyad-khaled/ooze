import type { ReactNode } from "react";

export type TrailPiece = {
  name: string;
  /** Rendered width in px; height follows the 64 × 40 viewBox */
  width: number;
  /** Vertical offset in the settled mini-burger stack */
  stackY: number;
  svg: ReactNode;
};

/** Listed top to bottom: when the pointer rests they stack into a tiny burger */
export const TRAIL_PIECES: TrailPiece[] = [
  {
    name: "Sesame bun",
    width: 52,
    stackY: 0,
    svg: (
      <>
        <path d="M4 36C4 14 18 4 32 4s28 10 28 32z" fill="#e8a04a" />
        <path d="M14 18q8-8 16-9" stroke="#fbe2b0" strokeWidth="3" strokeLinecap="round" fill="none" />
        <g fill="#fff3d6">
          <ellipse cx="24" cy="14" rx="2.4" ry="1.3" />
          <ellipse cx="36" cy="12" rx="2.4" ry="1.3" />
          <ellipse cx="44" cy="20" rx="2.4" ry="1.3" />
          <ellipse cx="20" cy="24" rx="2.4" ry="1.3" />
          <ellipse cx="32" cy="22" rx="2.4" ry="1.3" />
        </g>
      </>
    ),
  },
  {
    name: "Lettuce",
    width: 54,
    stackY: 16,
    svg: <path d="M2 22q5-8 10-2 5-7 10-1 5-7 10-1 5-7 10-1 5-7 10-1 5-6 10 2v8H2z" fill="#6b9a2e" />,
  },
  {
    name: "Tomato",
    width: 48,
    stackY: 22,
    svg: (
      <>
        <ellipse cx="32" cy="22" rx="28" ry="9" fill="#d8301f" />
        <ellipse cx="32" cy="20" rx="18" ry="4" fill="#f25a3c" />
      </>
    ),
  },
  {
    name: "Cheddar",
    width: 56,
    stackY: 28,
    svg: <path d="M2 16h60l-6 6-3 10-4-9H40l-3 12-4-12H20l-3 9-4-9H8z" fill="#ffb703" />,
  },
  {
    name: "Patty",
    width: 52,
    stackY: 33,
    svg: (
      <>
        <rect x="4" y="12" width="56" height="16" rx="8" fill="#5a2a10" />
        <path d="M8 18q4-3 8 0t8 0 8 0 8 0 8 0 8 0" stroke="#8a4a1f" strokeWidth="2" fill="none" />
      </>
    ),
  },
  {
    name: "Onion",
    width: 40,
    stackY: 42,
    svg: (
      <g fill="none" stroke="#c99ad8" strokeWidth="4">
        <ellipse cx="32" cy="20" rx="24" ry="9" />
        <ellipse cx="32" cy="20" rx="13" ry="4" />
      </g>
    ),
  },
  {
    name: "Pickle",
    width: 34,
    stackY: 46,
    svg: (
      <>
        <ellipse cx="32" cy="20" rx="26" ry="11" fill="#5c8a24" />
        <ellipse cx="32" cy="19" rx="16" ry="5" fill="#a8cf5c" />
      </>
    ),
  },
  {
    name: "Bottom bun",
    width: 50,
    stackY: 52,
    svg: (
      <>
        <path d="M4 12h56c0 14-10 20-28 20S4 26 4 12z" fill="#e8a04a" />
        <path d="M4 12h56v3H4z" fill="#fbe2b0" />
      </>
    ),
  },
];
