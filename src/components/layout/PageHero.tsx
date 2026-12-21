import type { ReactNode } from "react";
import { SplitWords } from "@/components/motion/SplitWords";
import type { Palette } from "@/types/catalog";
import styles from "./PageHero.module.css";

type PageHeroProps = {
  title: string;
  intro: ReactNode;
  palette: Palette;
  /** Small line above the intro, e.g. a breadcrumb */
  kicker?: ReactNode;
  /** Illustration or collage on the right */
  aside?: ReactNode;
  /** Pull the next section up under the hero's bottom edge */
  overlap?: boolean;
};

export const PageHero = ({ title, intro, palette, kicker, aside, overlap }: PageHeroProps) => (
  <header
    className={styles.hero}
    data-overlap={overlap || undefined}
    data-trail
    style={{ "--hero-bg": palette.bg, "--hero-fg": palette.fg } as React.CSSProperties}
  >
    <div className={styles.inner}>
      <div className={styles.copy}>
        {kicker && <div className={styles.kicker}>{kicker}</div>}
        <SplitWords text={title} as="h1" className={styles.title} />
        <div className={styles.intro} data-reveal="rise">
          {intro}
        </div>
      </div>
      {aside && (
        <div className={styles.aside} data-reveal="parallax" data-speed="-0.25">
          {aside}
        </div>
      )}
    </div>
  </header>
);
