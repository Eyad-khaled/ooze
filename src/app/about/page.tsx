import type { Metadata } from "next";
import Link from "next/link";
import { SmashSequence } from "@/components/about/SmashSequence";
import { ArtCollage } from "@/components/art/ArtCollage";
import { BREAKDOWN_LAYERS, BreakdownDefs } from "@/components/home/burger-layers";
import { PageHero } from "@/components/layout/PageHero";
import { HorizontalRail } from "@/components/motion/HorizontalRail";
import { Magnetic } from "@/components/motion/Magnetic";
import { MotionScope } from "@/components/motion/MotionScope";
import { SplitWords } from "@/components/motion/SplitWords";
import { getProducts } from "@/lib/catalog";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "Our story",
  description: "How a burger cart outside a Zamalek bakery turned into four OOZE shops, and how we cook every smash burger.",
};

const BELIEF =
  "We never set out to make a fancy burger. We wanted the one you think about on the drive home: thin patties with a crust like lace, cheese that actually melts, a bun that gives in, and a sauce you would buy by the jar.";

const INGREDIENTS = [
  {
    layer: "patty-one",
    title: "Beef ground every morning",
    text: "Chuck and brisket from one butcher in Imbaba, ground at 7 am and gone by closing. Nothing is frozen.",
    bg: "var(--ketchup)",
    fg: "var(--paper)",
  },
  {
    layer: "bun-top",
    title: "Buns baked overnight",
    text: "A potato bun from a family bakery in Shubra, delivered warm before we open. We steam it on the plate so it goes soft.",
    bg: "var(--paper)",
    fg: "var(--char)",
  },
  {
    layer: "cheese",
    title: "Real cheddar",
    text: "Aged cheddar, sliced thin so it melts in the time it takes to flip a patty. No processed slices.",
    bg: "var(--char)",
    fg: "var(--mustard)",
  },
  {
    layer: "sauce",
    title: "Sauces from scratch",
    text: "House sauce, toum, hot honey and tahini are all made in our kitchen. The pickles get nine days in brine.",
    bg: "var(--pickle)",
    fg: "var(--paper)",
  },
];

const TIMELINE = [
  { year: "2019", title: "A cart in Zamalek", text: "One griddle outside a bakery on 26th of July Street, one burger, and a queue around the corner." },
  { year: "2021", title: "Four walls", text: "The cart became a shop across the road. Fries, shakes and the first chicken sandwich joined the menu." },
  { year: "2022", title: "Maadi", text: "Our second shop on Road 9, with a counter where you can watch the patties get smashed." },
  { year: "2024", title: "New Cairo", text: "The biggest kitchen yet, open until 3 am on weekends for the late shift." },
  { year: "2025", title: "Sheikh Zayed", text: "Four shops, the same recipe. Every patty is still smashed by hand." },
];

const STACK_TOP = Math.min(...BREAKDOWN_LAYERS.map((layer) => layer.top));
const STACK_BOTTOM = Math.max(...BREAKDOWN_LAYERS.map((layer) => layer.bottom));

/** The whole burger from the hero, with every layer but one faded back */
const FocusedStack = ({ focus }: { focus: string }) => (
  <svg viewBox={`90 ${STACK_TOP - 10} 420 ${STACK_BOTTOM - STACK_TOP + 20}`} aria-hidden="true">
    {BREAKDOWN_LAYERS.map((layer) => (
      <g key={layer.id} opacity={layer.id === focus ? 1 : 0.16}>
        {layer.art}
      </g>
    ))}
  </svg>
);

export default function AboutPage() {
  return (
    <MotionScope>
      <BreakdownDefs />
      <PageHero
        title="Our story"
        palette={{ bg: "#e3261b", fg: "#ffc21a" }}
        intro={
          <p style={{ color: "#fff8e7" }}>
            OOZE started in 2019 as a cart outside a Zamalek bakery. Four shops later, we still cook every burger the
            same way, on a griddle hot enough to make the edges crackle.
          </p>
        }
        aside={<ArtCollage products={getProducts(["the-ooze", "crinkle-fries", "lotus-shake"])} />}
      />

      <section className={styles.belief} aria-labelledby="belief-title">
        <h2 id="belief-title" className="sr-only">
          What we believe
        </h2>
        <p data-reveal="fill">
          {BELIEF.split(" ").map((word, index) => (
            <span key={index} className="fill-word">
              {word}{" "}
            </span>
          ))}
        </p>
      </section>

      <SmashSequence />

      <section className={styles.ingredients} aria-labelledby="ingredients-title">
        <SplitWords text="What goes in" id="ingredients-title" className={styles.sectionTitle} />
        <ul className={styles.ingredientGrid}>
          {INGREDIENTS.map((item) => (
            <li key={item.layer} className={styles.ingredient} style={{ background: item.bg, color: item.fg }}>
              <div className={styles.ingredientArt} data-reveal="clip">
                <FocusedStack focus={item.layer} />
              </div>
              <div data-reveal="rise">
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <HorizontalRail
        className={styles.timeline}
        label="Our timeline"
        header={
          <div className={styles.timelineHead}>
            <SplitWords text="Cart to four shops" className={styles.sectionTitle} />
          </div>
        }
      >
        {TIMELINE.map((entry) => (
          <article key={entry.year} className={styles.milestone}>
            <p className={styles.year}>{entry.year}</p>
            <h3>{entry.title}</h3>
            <p>{entry.text}</p>
          </article>
        ))}
      </HorizontalRail>

      <section className={styles.close} aria-labelledby="close-title" data-trail>
        <h2 id="close-title" data-reveal="zoom">
          Come and taste the crust
        </h2>
        <div className={styles.closeActions}>
          <Magnetic>
            <Link href="/menu" className="btn btn-light btn-lg">
              See the menu
            </Link>
          </Magnetic>
          <Link href="/contact" className="btn btn-ghost btn-lg">
            Find a shop
          </Link>
        </div>
      </section>
    </MotionScope>
  );
}
