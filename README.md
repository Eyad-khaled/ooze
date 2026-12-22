# OOZE Smash Burgers

A restaurant website for a smash-burger concept in Cairo, built with the Next.js App Router, TypeScript and GSAP.

All brand names, menu items, prices, branches, phone numbers and handles are sample content. The site doesn't take payments or send orders or messages anywhere.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build (every page is prerendered)
npm run lint
npm run typecheck
```

## Pages

| Route | What's there |
| --- | --- |
| `/` | Loader and intro, the pinned burger breakdown, featured burgers rail, categories, best sellers, the late-shift promo, reviews, shops |
| `/menu` | Search, category, dietary and price filters, sorting, active filter chips, empty state. Filters live in the URL, so a filtered menu can be shared |
| `/category/[slug]` | The same menu explorer, scoped to one category |
| `/product/[slug]` | Configurator (extras, holds, sauces, sizes), quantity, "make it a meal", ingredients, nutrition, related items |
| `/about` | The story, a scroll-driven "how a smash happens" sequence, ingredients, timeline |
| `/contact` | Shop map and cards with call and directions links, opening hours with a live "open now" badge in Cairo time, socials, a validated contact form |
| `/cart` | The bag, totals, and a "copy order summary" button for phoning an order in |

Category and product pages come from data through `generateStaticParams`; none are written by hand.

## Where things are

```
src/
  app/                 routes, plus the contact form's Server Action
  components/
    art/               SVG illustrations generated from each product's art spec
    home/ about/ contact/ menu/ product/ cart/ layout/ ui/
    motion/            MotionScope, SplitWords, Magnetic, CustomCursor,
                       IngredientTrail, HorizontalRail
  data/                products, categories, option groups, shops, hours, reviews
  lib/
    catalog.ts         every product lookup
    menu-filter.ts     filtering, sorting, URL state (used by /menu and categories)
    pricing.ts         option prices and selection handling
    cart/              localStorage-backed cart store and useCart
    contact.ts         form validation shared by the client and the Server Action
    hours.ts           Cairo time and open/closed logic
    gsap.ts            plugin registration and motion helpers
  types/catalog.ts
legacy/index.html      the original single-file site, kept for reference
```

To add a burger, add an entry to `src/data/products.ts`. Its page, card, illustration, filters and cart pricing all follow from that entry.

## Motion

- Scrolling is smoothed by [Lenis](https://lenis.darkroom.engineering/) (`components/motion/SmoothScroll.tsx`), driven by GSAP's ticker so ScrollTrigger stays in step. Touch, reduced motion and everything inside a `<dialog>` keep native scrolling, and the page holds still while the bag, filter sheet or mobile menu is open.
- Pages are Server Components. Sections opt into animation with `data-reveal="split | rise | stagger | clip | fill | parallax | zoom | spin | circle"`. One client `MotionScope` per page turns those attributes into GSAP tweens after hydration, and reverts them all when you leave the page.
- The hero breakdown, horizontal rails, smash sequence, cart drawer and Flip menu grid use `useGSAP`, so their cleanup is automatic.
- The ingredient trail and custom cursor only run with a mouse and never re-render React.
- With `prefers-reduced-motion`, every animation is skipped or jumps to its end state, and the hero shows its ingredient list as plain text.
- If JavaScript never runs, a CSS fail-safe reveals any hidden content after 2.5 seconds.

## Cart

The cart is stored in `localStorage` under `ooze-cart-v1` and kept in sync across tabs. Prices are always recalculated from the catalogue, never read from storage. It uses `useSyncExternalStore` with an empty server snapshot, so the server HTML and the first client render always match.
