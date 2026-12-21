"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, useState } from "react";
import { CartButton } from "@/components/cart/CartButton";
import { CATEGORIES } from "@/data/categories";
import { EASE, gsap, prefersReducedMotion, ScrollTrigger, useGSAP } from "@/lib/gsap";
import styles from "./Nav.module.css";

const LINKS = [
  { href: "/menu", label: "Menu" },
  { href: "/about", label: "Our story" },
  { href: "/contact", label: "Find us" },
];

const isActive = (pathname: string, href: string) =>
  pathname === href || (href === "/menu" && (pathname.startsWith("/category") || pathname.startsWith("/product")));

export const Nav = () => {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [openedAt, setOpenedAt] = useState(pathname);
  const navRef = useRef<HTMLElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const timeline = useRef<gsap.core.Timeline | null>(null);

  // Close the overlay when the route changes (derived during render, no effect needed)
  if (menuOpen && openedAt !== pathname) {
    setMenuOpen(false);
  }

  /* Hide on scroll down, show on scroll up */
  useGSAP(
    () => {
      const nav = navRef.current;
      if (!nav) return;
      ScrollTrigger.create({
        start: 120,
        end: "max",
        onUpdate: (self) => nav.toggleAttribute("data-hidden", self.direction === 1 && self.scroll() > 240),
        onLeaveBack: () => nav.removeAttribute("data-hidden"),
      });
    },
    { scope: navRef },
  );

  /* Mobile overlay: a circle grows out of the toggle, links rise in */
  useGSAP(
    () => {
      const overlay = overlayRef.current;
      if (!overlay) return;
      const reduce = prefersReducedMotion();
      if (!timeline.current) {
        timeline.current = gsap
          .timeline({ paused: true })
          .set(overlay, { visibility: "visible" })
          .fromTo(
            overlay,
            { clipPath: "circle(0% at calc(100% - 48px) 40px)" },
            { clipPath: "circle(150% at calc(100% - 48px) 40px)", duration: reduce ? 0.01 : 0.7, ease: EASE.inOut },
          )
          .from(`.${styles.overlayLink}`, { yPercent: 110, duration: reduce ? 0.01 : 0.6, stagger: 0.05, ease: EASE.out }, "-=0.35")
          .from(`.${styles.overlayFoot}`, { opacity: 0, duration: 0.3 }, "-=0.3");
      }
      if (menuOpen) timeline.current.timeScale(1).play();
      else timeline.current.timeScale(1.6).reverse();
      document.documentElement.toggleAttribute("data-menu-open", menuOpen);
    },
    { dependencies: [menuOpen], scope: navRef },
  );

  const toggleMenu = () => {
    setOpenedAt(pathname);
    setMenuOpen((open) => !open);
  };

  return (
    <header ref={navRef} className={styles.nav} data-menu-open={menuOpen || undefined}>
      <Link href="/" className={styles.logo} aria-label="OOZE home">
        OOZE
      </Link>

      <nav aria-label="Main" className={styles.links}>
        {LINKS.map((link) => (
          <Link key={link.href} href={link.href} className={styles.link} aria-current={isActive(pathname, link.href) ? "page" : undefined}>
            {link.label}
          </Link>
        ))}
      </nav>

      <CartButton className={styles.cart} />

      <button
        type="button"
        className={styles.toggle}
        aria-expanded={menuOpen}
        aria-controls="mobile-menu"
        onClick={toggleMenu}
      >
        <span className="sr-only">{menuOpen ? "Close menu" : "Open menu"}</span>
        <span className={styles.burgerIcon} aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
      </button>

      <div
        ref={overlayRef}
        id="mobile-menu"
        className={styles.overlay}
        aria-hidden={!menuOpen}
        inert={!menuOpen}
      >
        <nav aria-label="Mobile" className={styles.overlayNav}>
          {[{ href: "/", label: "Home" }, ...LINKS].map((link) => (
            <span key={link.href} className={styles.overlayMask}>
              <Link href={link.href} className={styles.overlayLink} onClick={() => setMenuOpen(false)}>
                {link.label}
              </Link>
            </span>
          ))}
        </nav>
        <div className={styles.overlayFoot}>
          <p>Jump to a category</p>
          <ul>
            {CATEGORIES.map((category) => (
              <li key={category.slug}>
                <Link href={`/category/${category.slug}`} onClick={() => setMenuOpen(false)}>
                  {category.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </header>
  );
};
