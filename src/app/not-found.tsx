import type { Metadata } from "next";
import Link from "next/link";
import { ProductArt } from "@/components/art/ProductArt";
import { getProduct } from "@/lib/catalog";
import styles from "./not-found.module.css";

export const metadata: Metadata = {
  title: "Page not found",
};

export default function NotFound() {
  const burger = getProduct("single-ooze");
  return (
    <section className={styles.page} aria-labelledby="not-found-title">
      {burger && (
        <div className={styles.art}>
          <ProductArt art={burger.art} />
        </div>
      )}
      <h1 id="not-found-title" className={styles.title}>
        This page slid off the griddle
      </h1>
      <p className={styles.text}>The link may be old, or the item is no longer on the menu. Everything that is still cooking is a click away.</p>
      <div className={styles.actions}>
        <Link href="/menu" className="btn btn-lg">
          See the menu
        </Link>
        <Link href="/" className="btn btn-ghost btn-lg">
          Go to the home page
        </Link>
      </div>
    </section>
  );
}
