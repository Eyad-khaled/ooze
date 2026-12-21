import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductArt } from "@/components/art/ProductArt";
import { MotionScope } from "@/components/motion/MotionScope";
import { SplitWords } from "@/components/motion/SplitWords";
import { MealBuilder } from "@/components/product/MealBuilder";
import { ProductCard } from "@/components/product/ProductCard";
import { ProductConfigurator } from "@/components/product/ProductConfigurator";
import { TiltStage } from "@/components/product/TiltStage";
import { getAllProducts, getCategory, getProduct, getProducts, getRelatedProducts } from "@/lib/catalog";
import { DIETARY_LABELS } from "@/lib/menu-filter";
import { formatCount, formatPrice } from "@/lib/format";
import styles from "./page.module.css";

/**
 * Everything on this page depends on the slug, so there is no shared shell worth
 * prefetching across links; every known slug is prerendered by generateStaticParams.
 */
export const instant = false;

export const generateStaticParams = () => getAllProducts().map((product) => ({ slug: product.slug }));

export async function generateMetadata({ params }: PageProps<"/product/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) return { title: "Page not found" };
  return {
    title: product.name,
    description: `${product.description} ${formatPrice(product.price)}.`,
  };
}

export default async function ProductPage({ params }: PageProps<"/product/[slug]">) {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) notFound();

  const category = getCategory(product.category);
  const related = getRelatedProducts(product, 4);
  const inside = product.includes ? getProducts(product.includes) : [];
  const pairings = getProducts(product.pairsWith).slice(0, 2);
  const isDarkStage = product.palette.bg === "#2b1407";

  return (
    <MotionScope key={product.slug}>
      <article className={styles.product}>
        <div className={styles.stageColumn}>
          <TiltStage background={product.palette.bg}>
            <ProductArt art={product.art} label={`Illustration of ${product.name}`} />
          </TiltStage>
          {product.badges.length > 0 && (
            <ul className={styles.badges} aria-label="Highlights" data-dark={isDarkStage || undefined}>
              {product.badges.map((badge) => (
                <li key={badge}>{badge === "bestseller" ? "Best seller" : badge === "new" ? "New" : "Limited"}</li>
              ))}
            </ul>
          )}
        </div>

        <div className={styles.info}>
          <nav aria-label="Breadcrumb" className={styles.crumbs}>
            <Link href="/menu">Menu</Link>
            <span aria-hidden="true">/</span>
            {category && <Link href={`/category/${category.slug}`}>{category.name}</Link>}
          </nav>

          <SplitWords text={product.name} as="h1" className={styles.title} />

          <div className={styles.meta}>
            <p className={`${styles.price} tabular`}>{formatPrice(product.price)}</p>
            <p>
              <span aria-hidden="true">★ </span>
              {product.rating.toFixed(1)} out of 5, {formatCount(product.reviewCount)} reviews
            </p>
          </div>

          <p className={styles.lede}>{product.story}</p>

          {product.dietary.length > 0 && (
            <ul className={styles.dietary} aria-label="Dietary">
              {product.dietary.map((tag) => (
                <li key={tag} data-tag={tag}>
                  {DIETARY_LABELS[tag]}
                </li>
              ))}
            </ul>
          )}

          <ProductConfigurator slug={product.slug} />
        </div>
      </article>

      <section className={styles.details} aria-label="Details">
        <div className={styles.detailsInner} data-reveal="stagger">
          <div>
            <h2>{inside.length > 0 ? "What's in the tray" : "What's in it"}</h2>
            {inside.length > 0 ? (
              <ul className={styles.inside}>
                {inside.map((item) => (
                  <li key={item.slug}>
                    <Link href={`/product/${item.slug}`}>
                      <span className={styles.insideArt} style={{ background: item.palette.bg }}>
                        <ProductArt art={item.art} />
                      </span>
                      {item.name}
                    </Link>
                  </li>
                ))}
              </ul>
            ) : null}
            <ul className={styles.ingredients}>
              {product.ingredients.map((ingredient) => (
                <li key={ingredient}>{ingredient}</li>
              ))}
            </ul>
          </div>

          <div>
            <h2>Nutrition</h2>
            {product.nutrition ? (
              <>
                <table className={styles.nutrition}>
                  <caption className="sr-only">Nutrition per serving</caption>
                  <tbody>
                    <tr>
                      <th scope="row">Energy</th>
                      <td className="tabular">{product.nutrition.calories} kcal</td>
                    </tr>
                    <tr>
                      <th scope="row">Protein</th>
                      <td className="tabular">{product.nutrition.protein} g</td>
                    </tr>
                    <tr>
                      <th scope="row">Carbohydrates</th>
                      <td className="tabular">{product.nutrition.carbs} g</td>
                    </tr>
                    <tr>
                      <th scope="row">Fat</th>
                      <td className="tabular">{product.nutrition.fat} g</td>
                    </tr>
                  </tbody>
                </table>
                <p className={styles.note}>Per serving, as it comes with no extras. Values are estimates for this concept.</p>
              </>
            ) : (
              <p className={styles.note}>We don&apos;t publish nutrition for this one.</p>
            )}
          </div>
        </div>
      </section>

      {pairings.length > 0 && (
        <section className={styles.pairings} aria-labelledby="pairings-title">
          <SplitWords text="Make it a meal" id="pairings-title" className={styles.sectionTitle} />
          <p className={styles.sectionIntro}>What people usually order with the {product.name}. Untick anything you don&apos;t want.</p>
          <MealBuilder slugs={[product.slug, ...pairings.map((p) => p.slug)]} />
        </section>
      )}

      {related.length > 0 && (
        <section className={styles.related} aria-labelledby="related-title">
          <div className={styles.relatedHead}>
            <SplitWords text={`More ${category?.name.toLowerCase() ?? "like this"}`} id="related-title" className={styles.sectionTitle} />
            {category && (
              <Link href={`/category/${category.slug}`} className="btn">
                All {category.name.toLowerCase()}
              </Link>
            )}
          </div>
          <ul className={styles.relatedGrid} data-reveal="stagger">
            {related.map((item) => (
              <li key={item.slug}>
                <ProductCard product={item} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </MotionScope>
  );
}
