import type { Metadata, Viewport } from "next";
import { Archivo, Bowlby_One } from "next/font/google";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { CartFlight } from "@/components/cart/CartFlight";
import { Footer } from "@/components/layout/Footer";
import { Nav } from "@/components/layout/Nav";
import { CustomCursor } from "@/components/motion/CustomCursor";
import { IngredientTrail } from "@/components/motion/IngredientTrail";
import { SmoothScroll } from "@/components/motion/SmoothScroll";
import "./globals.css";

const bowlby = Bowlby_One({ weight: "400", subsets: ["latin"], variable: "--font-bowlby", display: "swap" });
const archivo = Archivo({ subsets: ["latin"], variable: "--font-archivo", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL("https://ooze-burgers.vercel.app"),
  title: {
    default: "OOZE Smash Burgers, Cairo",
    template: "%s · OOZE Smash Burgers",
  },
  description:
    "Double smash burgers off a 260° plate. Lacy edges, cheese before the flip, open until 2 am across Cairo. A restaurant concept.",
  openGraph: {
    title: "OOZE Smash Burgers",
    description: "Smashed thin. Cheese before the flip. Open until 2 am.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#ffc21a",
};

/**
 * Runs before first paint: marks JS as available (so reveal styles can hide content
 * that's about to animate) and decides whether this visit gets the loader intro.
 */
const bootScript = `(function(){var d=document.documentElement;d.classList.add('js');try{var r=matchMedia('(prefers-reduced-motion: reduce)').matches;if(!r&&!sessionStorage.getItem('ooze-intro'))d.dataset.intro='play'}catch(e){}})();`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${bowlby.variable} ${archivo.variable}`} suppressHydrationWarning>
      <head>
        {/* A plain inline script on purpose: next/script defers even beforeInteractive
            inline code until its runtime loads, which is after first paint */}
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
      </head>
      <body>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <Nav />
        <main id="main">{children}</main>
        <Footer />
        <CartDrawer />
        <CartFlight />
        <CustomCursor />
        <IngredientTrail />
        <SmoothScroll />
      </body>
    </html>
  );
}
