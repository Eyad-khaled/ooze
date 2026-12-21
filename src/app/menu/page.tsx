import type { Metadata } from "next";
import { Suspense } from "react";
import { ArtCollage } from "@/components/art/ArtCollage";
import { PageHero } from "@/components/layout/PageHero";
import { MenuExplorer, StaticProductGrid } from "@/components/menu/MenuExplorer";
import { MotionScope } from "@/components/motion/MotionScope";
import { getAllProducts, getProducts } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Menu",
  description: "Every burger, chicken sandwich, side, drink and dessert at OOZE. Search, filter by diet or price, and add to your bag.",
};

export default function MenuPage() {
  const products = getAllProducts();
  return (
    <MotionScope>
      <PageHero
        title="The menu"
        palette={{ bg: "#2b1407", fg: "#ffc21a" }}
        overlap
        intro={
          <p style={{ color: "#e8d6b6" }}>
            {products.length} things we make every day. Search for a sauce, filter out the meat or the heat, and sort
            by what people actually order.
          </p>
        }
        aside={<ArtCollage products={getProducts(["the-ooze", "lotus-shake", "loaded-ooze-fries"])} />}
      />
      <Suspense fallback={<StaticProductGrid products={products} />}>
        <MenuExplorer products={products} />
      </Suspense>
    </MotionScope>
  );
}
