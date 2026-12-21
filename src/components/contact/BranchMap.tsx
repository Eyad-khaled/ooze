import { BRANCHES } from "@/data/site";
import styles from "./BranchMap.module.css";

/** A hand-drawn sketch of Cairo, not a real map: the Nile, Zamalek island and the ring road */
export const BranchMap = () => (
  <div className={styles.map}>
    <svg viewBox="0 0 1000 700" aria-hidden="true" className={styles.sketch}>
      <g fill="#f3e4c4">
        <circle cx="120" cy="120" r="4" />
        <circle cx="160" cy="560" r="5" />
        <circle cx="860" cy="140" r="4" />
        <circle cx="900" cy="620" r="5" />
        <circle cx="70" cy="380" r="3" />
        <circle cx="760" cy="80" r="3" />
      </g>
      <ellipse cx="500" cy="370" rx="360" ry="270" fill="none" stroke="#f0dcb4" strokeWidth="14" />
      <path d="M90 280 C 220 300 320 290 420 270" fill="none" stroke="#f0dcb4" strokeWidth="10" strokeLinecap="round" />
      <path d="M520 330 C 640 380 760 380 860 390" fill="none" stroke="#f0dcb4" strokeWidth="10" strokeLinecap="round" />
      <path
        d="M520 -20 C 480 110 420 180 430 270 S 500 420 470 520 S 480 640 520 720"
        fill="none"
        stroke="#7cc4e4"
        strokeWidth="38"
        strokeLinecap="round"
      />
      <ellipse cx="420" cy="262" rx="16" ry="52" fill="#fff8e7" transform="rotate(-8 420 262)" />
      <text x="470" y="640" className={styles.river}>
        Nile
      </text>
    </svg>
    <ul className={styles.pins} data-reveal="stagger">
      {BRANCHES.map((branch) => (
        <li key={branch.slug} style={{ left: `${branch.map.x}%`, top: `${branch.map.y}%` }}>
          <a href={`#${branch.slug}`} className={styles.pin} data-label={branch.map.x > 60 ? "left" : undefined}>
            <svg viewBox="0 0 24 32" aria-hidden="true">
              <path d="M12 31s10-11.2 10-19A10 10 0 0 0 2 12c0 7.8 10 19 10 19z" fill="var(--ketchup)" />
              <circle cx="12" cy="12" r="4" fill="var(--mustard)" />
            </svg>
            <span>{branch.name}</span>
          </a>
        </li>
      ))}
    </ul>
  </div>
);
