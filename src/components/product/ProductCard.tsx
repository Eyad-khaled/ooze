import Link from "next/link";
import { ProductArt } from "@/components/art/ProductArt";
import { DIETARY_LABELS } from "@/lib/menu-filter";
import { formatCount, formatPrice } from "@/lib/format";
import { defaultSelections } from "@/lib/pricing";
import type { Badge, Product } from "@/types/catalog";
import { AddButton } from "./AddButton";
import styles from "./ProductCard.module.css";

const BADGE_LABELS: Record<Badge, string> = {
  bestseller: "Best seller",
  new: "New",
  limited: "Limited",
};

type ProductCardProps = {
  product: Product;
  size?: "md" | "lg";
  /** Heading level inside the page outline */
  headingLevel?: "h2" | "h3";
};

export const ProductCard = ({ product, size = "md", headingLevel: Heading = "h3" }: ProductCardProps) => (
  <article
    className={styles.card}
    data-size={size}
    style={{ "--card-bg": product.palette.bg, "--card-fg": product.palette.fg } as React.CSSProperties}
  >
    {product.badges[0] && <span className={styles.badge}>{BADGE_LABELS[product.badges[0]]}</span>}
    <div className={styles.art}>
      <ProductArt art={product.art} />
    </div>
    <div className={styles.body}>
      <div className={styles.row}>
        <Heading className={styles.name}>
          <Link href={`/product/${product.slug}`} className={styles.link} data-cursor="View">
            {product.name}
          </Link>
        </Heading>
        <span className={`${styles.price} tabular`}>{formatPrice(product.price)}</span>
      </div>
      <p className={styles.description}>{product.description}</p>
      <div className={styles.foot}>
        <p className={styles.meta}>
          <span aria-label={`Rated ${product.rating} out of 5 from ${product.reviewCount} reviews`}>
            ★ {product.rating.toFixed(1)} <span className={styles.reviews}>({formatCount(product.reviewCount)})</span>
          </span>
          {product.dietary.filter((tag) => tag !== "gluten-free").map((tag) => (
            <span key={tag} className={styles.tag}>
              {DIETARY_LABELS[tag]}
            </span>
          ))}
        </p>
        <AddButton
          slug={product.slug}
          selections={defaultSelections(product)}
          color={product.palette.bg === "#2b1407" ? "#ffc21a" : product.palette.bg}
          className={styles.add}
          label={`Add ${product.name} to your bag`}
          addedChildren={
            <svg viewBox="0 0 20 20" aria-hidden="true">
              <path d="M4 10.5l4 4 8-9" stroke="currentColor" strokeWidth="2.8" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          }
        >
          <svg viewBox="0 0 20 20" aria-hidden="true">
            <path d="M10 4v12M4 10h12" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" />
          </svg>
        </AddButton>
      </div>
    </div>
  </article>
);
