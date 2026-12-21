import { BurgerHero } from "@/components/home/BurgerHero";
import {
  BestSellers,
  CategoryTiles,
  FeaturedBurgers,
  Finale,
  FindUs,
  LateShiftPromo,
  Manifesto,
  Reviews,
} from "@/components/home/HomeSections";
import { Marquee } from "@/components/home/Marquee";
import { MotionScope } from "@/components/motion/MotionScope";

export default function HomePage() {
  return (
    <MotionScope>
      <BurgerHero />
      <Marquee />
      <Manifesto />
      <FeaturedBurgers />
      <CategoryTiles />
      <BestSellers />
      <LateShiftPromo />
      <Reviews />
      <FindUs />
      <Finale />
    </MotionScope>
  );
}
