import type { Metadata } from "next";
import { CartSummary } from "@/components/cart/CartSummary";
import { MotionScope } from "@/components/motion/MotionScope";
import { SplitWords } from "@/components/motion/SplitWords";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "Your bag",
  description: "Review what's in your OOZE bag.",
  robots: { index: false },
};

export default function CartPage() {
  return (
    <MotionScope>
      <section className={styles.page} aria-labelledby="bag-title">
        <SplitWords as="h1" text="Your bag" id="bag-title" className={styles.title} />
        <CartSummary />
      </section>
    </MotionScope>
  );
}
