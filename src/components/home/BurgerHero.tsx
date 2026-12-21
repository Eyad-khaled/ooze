"use client";

import Link from "next/link";
import { useRef } from "react";
import { Magnetic } from "@/components/motion/Magnetic";
import { EASE, FINE_POINTER, gsap, REDUCED_MOTION, useGSAP } from "@/lib/gsap";
import { BREAKDOWN_LAYERS, BreakdownDefs } from "./burger-layers";
import styles from "./BurgerHero.module.css";

const LAYERS = BREAKDOWN_LAYERS;
const VIEWBOX = 600;
const NATURAL_MID = (LAYERS[0].top + LAYERS[LAYERS.length - 1].bottom) / 2;

const center = (index: number) => (LAYERS[index].top + LAYERS[index].bottom) / 2;
const height = (index: number) => LAYERS[index].bottom - LAYERS[index].top;

/**
 * Where each layer should sit once the burger is apart. Layers are spaced by their
 * real thickness plus an even gap, so a thin sauce and a tall bun both get air, and
 * the whole stack is sized to fit the viewport at the stage's final scale.
 */
const explodedOffsets = (stageWidth: number, viewportHeight: number, endScale: number, fill: number) => {
  const unit = stageWidth / VIEWBOX;
  const heights = LAYERS.map((_, i) => height(i));
  const totalLayers = heights.reduce((sum, h) => sum + h, 0);
  const room = (viewportHeight * fill) / (unit * endScale);
  const gap = gsap.utils.clamp(10, 110, (room - totalLayers) / (LAYERS.length - 1));
  let cursor = 0;
  const centers = heights.map((h) => {
    const c = cursor + h / 2;
    cursor += h + gap;
    return c;
  });
  const stackHeight = cursor - gap;
  return centers.map((c, i) => (NATURAL_MID - stackHeight / 2 + c - center(i)) * unit);
};

export const BurgerHero = () => {
  const heroRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const hero = heroRef.current;
      if (!hero) return;
      hero.dataset.live = "";
      const q = gsap.utils.selector(hero);
      const stage = q(`.${styles.stage}`)[0] as HTMLElement;
      const layers = q(`.${styles.layer}`) as HTMLElement[];
      const arts = q(`.${styles.art}`) as HTMLElement[];
      const caption = q(`.${styles.caption} p`)[0] as HTMLElement | undefined;
      const reduce = window.matchMedia(REDUCED_MOTION).matches;

      /* ---------- loader (first visit per session) and intro ---------- */
      const root = document.documentElement;
      const playLoader = root.dataset.intro === "play";
      const intro = gsap
        .timeline({ paused: true, defaults: { ease: EASE.out } })
        .fromTo(q(`.${styles.char}`), { yPercent: 110 }, { yPercent: 0, duration: 1, stagger: 0.08 })
        .fromTo(q(`.${styles.drop}`), { scale: 0.6, rotate: -14, opacity: 0 }, { scale: 1, rotate: 0, opacity: 1, duration: 1.2, ease: EASE.spring }, "-=0.8")
        .fromTo(q(`.${styles.intro}`), { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.6, stagger: 0.1 }, "-=0.7");

      if (reduce) {
        intro.progress(1);
      } else if (playLoader) {
        const count = { value: 0 };
        const counter = q(`.${styles.count}`)[0];
        gsap
          .timeline({
            onComplete: () => {
              root.dataset.intro = "done";
              sessionStorage.setItem("ooze-intro", "1");
              intro.play();
            },
          })
          .to(count, { value: 100, duration: 1.4, ease: "power2.inOut", onUpdate: () => { counter.textContent = String(Math.round(count.value)); } })
          .to(q(`.${styles.loader}`), { clipPath: "inset(0% 0% 100% 0%)", duration: 0.8, ease: EASE.inOut });
      } else {
        intro.play();
      }

      if (reduce) return;

      /* ---------- the breakdown, pinned and scrubbed ---------- */
      const mm = gsap.matchMedia();
      let explodedness = 0;

      mm.add({ mobile: "(max-width: 760px)", desktop: "(min-width: 761px)" }, (context) => {
        const mobile = Boolean(context.conditions?.mobile);
        const endScale = mobile ? 0.74 : 0.82;
        const offsets = () => explodedOffsets(stage.offsetWidth, window.innerHeight, endScale, mobile ? 0.7 : 0.84);
        let cached = offsets();

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: hero,
            start: "top top",
            end: mobile ? "+=180%" : "+=230%",
            pin: true,
            scrub: 0.8,
            invalidateOnRefresh: true,
            onRefreshInit: () => {
              cached = offsets();
            },
            onUpdate: (self) => {
              explodedness = gsap.utils.clamp(0, 1, self.progress * 1.6);
              if (!caption) return;
              const index = Math.min(LAYERS.length - 1, Math.floor(gsap.utils.mapRange(0.3, 0.9, 0, LAYERS.length, self.progress)));
              const active = self.progress > 0.3 ? index : -1;
              if (caption.dataset.index !== String(active)) {
                caption.dataset.index = String(active);
                caption.textContent = active >= 0 ? `${LAYERS[active].name}: ${LAYERS[active].description}` : "";
              }
            },
          },
        });

        // Phase 1: the wordmark sinks back, the copy clears, the shadow lifts away
        tl.to(q(`.${styles.word}`), { yPercent: -10, opacity: 0.14, duration: 1.2 }, 0)
          .to(q(`.${styles.copy}`), { opacity: 0, y: -30, duration: 0.6 }, 0)
          .to(q(`.${styles.shadow}`), { opacity: 0, scaleX: 0.6, duration: 0.8 }, 0)
          .to(stage, { scale: endScale, x: mobile ? "-17vw" : 0, duration: 3, ease: "power2.inOut" }, 0.2);

        // Phase 2: layers separate from the middle outwards, with a little tilt for depth
        layers.forEach((layer, i) => {
          const fromMiddle = Math.abs(i - (LAYERS.length - 1) / 2);
          tl.to(
            layer,
            {
              y: () => cached[i],
              x: (i % 2 ? -1 : 1) * (mobile ? 3 : 10),
              rotate: (i % 2 ? -1.6 : 1.6) * (i === 0 || i === LAYERS.length - 1 ? 0.5 : 1),
              duration: 3,
              ease: "power2.inOut",
            },
            0.4 + (3.5 - fromMiddle) * 0.12,
          );
        });

        // Phase 3: each label draws its leader line and its text rises, top to bottom
        layers.forEach((layer, i) => {
          const label = layer.querySelector(`.${styles.label}`);
          if (!label) return;
          const at = 2.2 + i * 0.32;
          tl.fromTo(label.querySelector(`.${styles.line}`), { scaleX: 0 }, { scaleX: 1, duration: 0.5 }, at)
            .fromTo(label.querySelectorAll(`.${styles.labelText} > *`), { yPercent: 100, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.5, stagger: 0.08 }, at + 0.15);
        });

        tl.to(q(`.${styles.caption}`), { opacity: 1, duration: 0.4 }, 2.2).to({}, { duration: 1.2 });
      });

      /* ---------- pointer depth: layers drift by depth, more as they separate ---------- */
      if (window.matchMedia(FINE_POINTER).matches) {
        const movers = arts.map((art, i) => {
          const depth = (i - (LAYERS.length - 1) / 2) / ((LAYERS.length - 1) / 2);
          return {
            depth,
            x: gsap.quickTo(art, "x", { duration: 0.9, ease: "power3.out" }),
            y: gsap.quickTo(art, "y", { duration: 0.9, ease: "power3.out" }),
            r: gsap.quickTo(art, "rotate", { duration: 1.1, ease: "power3.out" }),
          };
        });
        const onMove = (event: PointerEvent) => {
          const rect = hero.getBoundingClientRect();
          const nx = (event.clientX - rect.left) / rect.width - 0.5;
          const ny = (event.clientY - rect.top) / rect.height - 0.5;
          const amount = 0.35 + explodedness * 0.65;
          for (const mover of movers) {
            mover.x(nx * mover.depth * 26 * amount);
            mover.y(ny * Math.abs(mover.depth) * 10 * amount);
            mover.r(nx * mover.depth * 3 * amount);
          }
        };
        const onLeave = () => movers.forEach((m) => { m.x(0); m.y(0); m.r(0); });
        hero.addEventListener("pointermove", onMove);
        hero.addEventListener("pointerleave", onLeave);
        return () => {
          hero.removeEventListener("pointermove", onMove);
          hero.removeEventListener("pointerleave", onLeave);
          mm.revert();
        };
      }
      return () => mm.revert();
    },
    { scope: heroRef },
  );

  return (
    <section ref={heroRef} className={styles.hero} id="top" data-trail aria-labelledby="hero-title">
      <BreakdownDefs />

      <div className={styles.loader} aria-hidden="true">
        <div>
          <div className={`${styles.count} tabular`}>0</div>
          <p>Heating the plate to 260°C</p>
        </div>
      </div>

      <div className={styles.copy}>
        <div className={styles.lead}>
          <p className={`${styles.tag} ${styles.intro}`}>
            <strong>Smashed thin. Cheese before the flip.</strong>
            Double smash burgers off a 260° plate, across Cairo until 2 am.
          </p>
          <div className={styles.intro}>
            <Magnetic>
              <Link href="/menu" className="btn btn-lg">
                See the menu
              </Link>
            </Magnetic>
          </div>
        </div>
        <p className={`${styles.hint} ${styles.intro}`} aria-hidden="true">
          <i />
          Scroll to take it apart
        </p>
      </div>

      <h1 id="hero-title" className={styles.word} aria-label="OOZE Smash Burgers">
        {"OOZE".split("").map((char, i) => (
          <span key={i} className={styles.charMask} aria-hidden="true">
            <span className={styles.char}>{char}</span>
          </span>
        ))}
      </h1>

      <div className={styles.stageWrap}>
        <div className={styles.drop}>
          <div className={styles.stage}>
            <div className={styles.shadow} />
            {LAYERS.map((layer, i) => (
              <div key={layer.id} className={styles.layer} style={{ zIndex: LAYERS.length - i }}>
                <div className={styles.art}>
                  <svg viewBox="0 0 600 600" aria-hidden="true" focusable="false">
                    {layer.art}
                  </svg>
                </div>
                <div
                  className={styles.label}
                  data-side={i % 2 ? "left" : "right"}
                  style={{ top: `${(center(i) / VIEWBOX) * 100}%` }}
                  aria-hidden="true"
                >
                  <span className={styles.line} />
                  <span className={styles.labelText}>
                    <strong>{layer.name}</strong>
                    <span>{layer.description}</span>
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className={styles.caption} aria-hidden="true">
        <p />
      </div>

      <div className={styles.ingredients}>
        <h2>What&apos;s in The Ooze, top to bottom</h2>
        <ol>
          {LAYERS.map((layer) => (
            <li key={layer.id}>
              <strong>{layer.name}.</strong> {layer.description}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
};
