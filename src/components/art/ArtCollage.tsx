import type { Product } from "@/types/catalog";
import { ProductArt } from "./ProductArt";
import styles from "./ArtCollage.module.css";

/** Up to three illustrations stacked and tilted, for page heroes */
export const ArtCollage = ({ products }: { products: Product[] }) => (
  <div className={styles.collage} aria-hidden="true">
    {products.slice(0, 3).map((product, i) => (
      <div key={product.slug} className={styles.item} data-index={i}>
        <ProductArt art={product.art} />
      </div>
    ))}
  </div>
);
