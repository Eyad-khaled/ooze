import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArtCollage } from "@/components/art/ArtCollage";
import { ProductArt } from "@/components/art/ProductArt";
import { PageHero } from "@/components/layout/PageHero";
import { MenuExplorer, StaticProductGrid } from "@/components/menu/MenuExplorer";
import { MotionScope } from "@/components/motion/MotionScope";
import { getAllCategories, getCategory, getCategoryProducts, byPopularity, getProduct } from "@/lib/catalog";
import { pluralize } from "@/lib/format";
import styles from "./page.module.css";

/**
 * Everything on this page depends on the slug, so there is no shared shell worth
 * prefetching across links; every known slug is prerendered by generateStaticParams.
 */
export const instant = false;

export const generateStaticParams = () => getAllCategories().map((category) => ({ slug: category.slug }));

export async function generateMetadata({ params }: PageProps<"/category/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const category = getCategory(slug);
  if (!category) return { title: "Page not found" };
  return { title: category.name, description: category.description };
}

export default async function CategoryPage({ params }: PageProps<"/category/[slug]">) {
  const { slug } = await params;
  const category = getCategory(slug);
  if (!category) notFound();

  const products = getCategoryProducts(category.slug);
  const collage = [getProduct(category.heroProduct), ...[...products].sort(byPopularity)]
    .filter((p, i, all) => p && all.findIndex((q) => q?.slug === p.slug) === i)
    .slice(0, 3)
    .filter((p) => p !== undefined);
  const others = getAllCategories().filter((other) => other.slug !== category.slug);

  return (
    <MotionScope key={category.slug}>
      <PageHero
        title={category.name}
        palette={category.palette}
        overlap
        kicker={
          <nav aria-label="Breadcrumb">
            <Link href="/menu">Menu</Link> / {category.name}
          </nav>
        }
        intro={
          <>
            <p>{category.description}</p>
            <p>
              <strong>{pluralize(products.length, "item")}</strong> in this section.
            </p>
          </>
        }
        aside={<ArtCollage products={collage} />}
      />

      <Suspense fallback={<StaticProductGrid products={products} />}>
        <MenuExplorer products={products} scope={category.slug} />
      </Suspense>

      <section className={styles.others} aria-labelledby="others-title">
        <h2 id="others-title">Keep browsing</h2>
        <ul data-reveal="stagger">
          {others.map((other) => {
            const hero = getProduct(other.heroProduct);
            return (
              <li key={other.slug}>
                <Link
                  href={`/category/${other.slug}`}
                  className={styles.other}
                  style={{ "--bg": other.palette.bg, "--fg": other.palette.fg } as React.CSSProperties}
                >
                  {hero && <ProductArt art={hero.art} />}
                  <span>{other.name}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>
    </MotionScope>
  );
}
