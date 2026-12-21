import Link from "next/link";
import { ProductArt } from "@/components/art/ProductArt";
import { Magnetic } from "@/components/motion/Magnetic";
import { HorizontalRail } from "@/components/motion/HorizontalRail";
import { SplitWords } from "@/components/motion/SplitWords";
import { AddButton } from "@/components/product/AddButton";
import { ProductCard } from "@/components/product/ProductCard";
import { BRANCHES, REVIEWS } from "@/data/site";
import {
  getAllCategories,
  getAllProducts,
  getBestSellers,
  getCategoryProducts,
  getFeaturedBurgers,
  getProduct,
} from "@/lib/catalog";
import { formatCount, formatPrice } from "@/lib/format";
import { defaultSelections } from "@/lib/pricing";
import styles from "./HomeSections.module.css";

/* ---------------- Manifesto ---------------- */

const MANIFESTO =
  "Two thin patties, pressed hard into a screaming hot plate until the edges go lacy and crisp. Cheddar goes on before the flip. A soft bun, a lot of sauce, nothing that gets in the way. That's the whole trick.";

export const Manifesto = () => (
  <section className={styles.manifesto} aria-labelledby="manifesto-title">
    <h2 id="manifesto-title" className="sr-only">
      How we cook
    </h2>
    <p data-reveal="fill">
      {MANIFESTO.split(" ").map((word, i) => (
        <span key={i} className="fill-word">
          {word}{" "}
        </span>
      ))}
    </p>
    <Link href="/about" className={`btn ${styles.manifestoLink}`} data-reveal="rise">
      Read how we cook
    </Link>
  </section>
);

/* ---------------- Featured burgers (horizontal) ---------------- */

export const FeaturedBurgers = () => (
  <HorizontalRail
    className={styles.featured}
    label="Featured burgers"
    header={
      <div className={styles.featuredHead}>
        <SplitWords text="The burgers" className={styles.featuredTitle} />
        <div>
          <p>Fourteen burgers, almost all of them doubles. Fries are crinkle cut and go with everything.</p>
          <Link href="/category/burgers" className="btn btn-light">
            All burgers
          </Link>
        </div>
      </div>
    }
  >
    {getFeaturedBurgers().map((product) => (
      <ProductCard key={product.slug} product={product} size="lg" />
    ))}
  </HorizontalRail>
);

/* ---------------- Categories ---------------- */

export const CategoryTiles = () => (
  <section className={styles.categories} aria-labelledby="categories-title">
    <div className={styles.sectionHead}>
      <SplitWords text="Pick a lane" id="categories-title" />
      <p>Seven parts of the menu. Every one of them ends up on the same tray.</p>
    </div>
    <ul className={styles.tiles} data-reveal="stagger">
      {getAllCategories().map((category) => {
        const hero = getProduct(category.heroProduct);
        return (
          <li key={category.slug} className={styles.tile} style={{ "--tile-bg": category.palette.bg, "--tile-fg": category.palette.fg } as React.CSSProperties}>
            <Link href={`/category/${category.slug}`} className={styles.tileLink} data-cursor="Open">
              <span className={styles.tileName}>{category.name}</span>
              <span className={styles.tileTagline}>{category.tagline}</span>
              <span className={styles.tileCount}>{getCategoryProducts(category.slug).length} on the menu</span>
              {hero && <ProductArt art={hero.art} className={styles.tileArt} />}
            </Link>
          </li>
        );
      })}
    </ul>
  </section>
);

/* ---------------- Best sellers (ranked) ---------------- */

export const BestSellers = () => {
  const top = getBestSellers(5);
  return (
    <section className={styles.best} aria-labelledby="best-title">
      <div className={styles.sectionHead}>
        <SplitWords text="What everyone orders" id="best-title" />
        <p>Ranked by orders last week, across all four branches.</p>
      </div>
      <div className={styles.bestLayout}>
        <ol className={styles.ranking}>
          {top.map((product, i) => (
            <li key={product.slug} className={styles.rank}>
              <span className={styles.rankNumber} aria-hidden="true">
                {i + 1}
              </span>
              <div className={styles.rankArt} style={{ background: product.palette.bg }}>
                <ProductArt art={product.art} />
              </div>
              <div className={styles.rankBody}>
                <h3>
                  <Link href={`/product/${product.slug}`} className={styles.rankLink}>
                    {product.name}
                  </Link>
                </h3>
                <p>
                  {formatPrice(product.price)}, {formatCount(product.popularity)} orders last week
                </p>
              </div>
              <AddButton
                slug={product.slug}
                selections={defaultSelections(product)}
                color={product.palette.bg}
                className={styles.rankAdd}
                label={`Add ${product.name} to your bag`}
                addedChildren="Added"
              >
                Add
              </AddButton>
            </li>
          ))}
        </ol>
        <div className={styles.preview} aria-hidden="true">
          {top.map((product) => (
            <div key={product.slug} className={styles.previewItem} style={{ background: product.palette.bg }}>
              <ProductArt art={product.art} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

/* ---------------- Promo ---------------- */

export const LateShiftPromo = () => {
  const combo = getProduct("late-shift");
  if (!combo) return null;
  return (
    <section className={styles.promo} aria-labelledby="promo-title">
      <div className={styles.promoPanel} data-reveal="circle">
        <div className={styles.promoArt}>
          <ProductArt art={combo.art} label={`${combo.name}: ${combo.description}`} />
          <span className={styles.sticker} data-reveal="spin">
            <svg viewBox="0 0 200 200" aria-hidden="true">
              <defs>
                <path id="sticker-circle" d="M100 100m-72 0a72 72 0 1 1 144 0a72 72 0 1 1-144 0" />
              </defs>
              <text>
                <textPath href="#sticker-circle">After 11 pm • after 11 pm • after 11 pm •</textPath>
              </text>
            </svg>
          </span>
        </div>
        <div className={styles.promoCopy}>
          <SplitWords text="The Late Shift" id="promo-title" className={styles.promoTitle} />
          <p>{combo.story}</p>
          <ul className={styles.promoIncludes}>
            {combo.ingredients.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <div className={styles.promoActions}>
            <AddButton
              slug={combo.slug}
              selections={defaultSelections(combo)}
              color="#ffc21a"
              className="btn btn-light btn-lg"
              label={`Add ${combo.name} to your bag, ${formatPrice(combo.price)}`}
              addedChildren="Added to your bag"
            >
              Add it, {formatPrice(combo.price)}
            </AddButton>
            <Link href={`/product/${combo.slug}`} className={styles.promoLink}>
              See what&apos;s inside
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

/* ---------------- Reviews ---------------- */

const averageRating = () => {
  const products = getAllProducts();
  const reviews = products.reduce((sum, p) => sum + p.reviewCount, 0);
  const weighted = products.reduce((sum, p) => sum + p.rating * p.reviewCount, 0);
  return { average: weighted / reviews, reviews };
};

export const Reviews = () => {
  const { average, reviews } = averageRating();
  const half = Math.ceil(REVIEWS.length / 2);
  const rows = [REVIEWS.slice(0, half), REVIEWS.slice(half)];
  return (
    <section className={styles.reviews} aria-labelledby="reviews-title">
      <div className={styles.sectionHead}>
        <SplitWords text="People keep coming back" id="reviews-title" />
        <p>
          {average.toFixed(1)} out of 5 across {formatCount(reviews)} reviews. Some of them wrote it down.
        </p>
      </div>
      <div className={styles.reviewRows}>
        {rows.map((row, r) => (
          <div key={r} className={styles.reviewRow} data-direction={r ? "right" : "left"}>
            <ul className={styles.reviewTrack}>
              {[...row, ...row].map((review, i) => {
                const product = getProduct(review.product);
                return (
                  <li key={i} className={styles.review} aria-hidden={i >= row.length || undefined}>
                    <p className={styles.stars} aria-label={`${review.rating} out of 5`}>
                      {"★".repeat(review.rating)}
                      <span aria-hidden="true">{"★".repeat(5 - review.rating)}</span>
                    </p>
                    <blockquote>{review.text}</blockquote>
                    <p className={styles.reviewer}>
                      {review.name}, {review.area}
                      {product && (
                        <>
                          {" "}on <Link href={`/product/${product.slug}`} tabIndex={i >= row.length ? -1 : undefined}>{product.name}</Link>
                        </>
                      )}
                    </p>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
};

/* ---------------- Find us ---------------- */

export const FindUs = () => (
  <section className={styles.find} aria-labelledby="find-title">
    <SplitWords text="Find us" id="find-title" className={styles.findTitle} />
    <ul className={styles.branches} data-reveal="stagger">
      {BRANCHES.map((branch) => (
        <li key={branch.slug}>
          <Link href={`/contact#${branch.slug}`} className={styles.branch}>
            <h3>{branch.name}</h3>
            <span>{branch.hours}</span>
            <small>{branch.street}</small>
          </Link>
        </li>
      ))}
    </ul>
  </section>
);

/* ---------------- Finale ---------------- */

export const Finale = () => (
  <section className={styles.finale} aria-labelledby="finale-title" data-trail>
    <div>
      <h2 id="finale-title" data-reveal="zoom">
        Hungry yet?
      </h2>
      <p>Pick up or delivery across Cairo, 1 pm until 2 am.</p>
      <Magnetic>
        <Link href="/menu" className="btn btn-light btn-lg">
          Pick your burger
        </Link>
      </Magnetic>
    </div>
  </section>
);
