import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import Globe from "./Globe";

/** Hero — the globe front and center, headline staggering in beside it. */
export default function Hero() {
  const rootRef = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
        tl.from("[data-globe-wrap]", {
          scale: 0.6,
          y: 70,
          autoAlpha: 0,
          duration: 1.05,
          ease: "back.out(1.4)",
        }).from(
          "[data-hero-fade]",
          { y: 26, autoAlpha: 0, duration: 0.7, stagger: 0.12 },
          "-=0.55"
        );
      });
    }, rootRef);
    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={rootRef}
      id="hero"
      className="relative overflow-hidden bg-gradient-to-b from-sky-light via-[#e8f5fc] to-cream"
    >
      <div className="mx-auto grid min-h-svh max-w-6xl grid-cols-1 items-center gap-8 px-6 pt-16 pb-24 lg:grid-cols-2 lg:gap-4 lg:pt-0 lg:pb-16">
        {/* copy — start side (right in RTL) */}
        <div className="max-w-xl text-center lg:text-start">
          <p
            data-hero-fade
            className="inline-flex items-center gap-2 rounded-full bg-white/70 px-4 py-1.5 text-sm font-medium text-ocean-deep shadow-sm ring-1 ring-ocean/20"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4 -scale-x-100 fill-current" aria-hidden="true">
              <path d="M21.5 15.5 14 11V4.5a2 2 0 0 0-4 0V11l-7.5 4.5v2l7.5-2.25V19l-2 1.5V22l4-1 4 1v-1.5L14 19v-3.75l7.5 2.25v-2z" />
            </svg>
            סוכנות בוטיק לחופשות בחו״ל
          </p>

          <h1
            data-hero-fade
            className="mt-6 font-heading text-5xl font-extrabold leading-[1.1] tracking-tight md:text-6xl"
          >
            כל העולם
            <br />
            <span className="text-coral-deep">במרחק גלילה</span>
          </h1>

          <p
            data-hero-fade
            className="mt-6 text-lg leading-relaxed text-ink-soft md:text-xl"
          >
            חופשות בהתאמה אישית — טיסות, מלונות וחוויות שנתפרות בדיוק
            למידותיכם, עם ליווי אישי מהרגע הראשון ועד הנחיתה הביתה.
          </p>

          <div
            data-hero-fade
            className="mt-8 flex flex-col items-center gap-4 sm:flex-row sm:justify-center lg:justify-start"
          >
            <a
              href="#lead-form"
              className="inline-flex items-center gap-2 rounded-full bg-coral px-8 py-4 font-heading text-lg font-bold text-white shadow-lg shadow-coral/40 transition hover:-translate-y-0.5 hover:bg-coral-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-coral-deep"
            >
              תכננו לי חופשה
              <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current" aria-hidden="true">
                <path d="M11 4l-1.4 1.4L14.2 10H4v2h10.2l-4.6 4.6L11 18l7-7-7-7z" transform="scale(-1 1) translate(-24 0)" />
              </svg>
            </a>
          </div>

          <ul
            data-hero-fade
            className="mt-10 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm font-medium text-ink-soft lg:justify-start"
          >
            <li className="flex items-center gap-1.5">
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="#f6b93f" aria-hidden="true">
                <path d="M12 2l2.9 6.26 6.6.56-5 4.36 1.5 6.45L12 16.9 5.99 19.63l1.5-6.45-5-4.36 6.61-.56L12 2z" />
              </svg>
              דירוג 4.9
            </li>
            <li aria-hidden="true" className="text-ink/20">|</li>
            <li>50,000+ מטיילים מרוצים</li>
            <li aria-hidden="true" className="text-ink/20">|</li>
            <li>15 שנות ניסיון</li>
          </ul>
        </div>

        {/* the globe — decorative for AT (the stats/CTAs it illustrates exist
            as real text in the hero trust line and the journey overlays) */}
        <div
          data-globe-wrap
          aria-hidden="true"
          className="relative mx-auto w-full max-w-[560px] lg:max-w-none"
        >
          <Globe />
        </div>
      </div>

      {/* scroll hint */}
      <div className="pointer-events-none absolute inset-x-0 bottom-6 flex justify-center">
        <div className="scroll-hint grid h-10 w-10 place-items-center rounded-full bg-white/80 text-ocean-deep shadow-md ring-1 ring-ocean/15">
          <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current" aria-hidden="true">
            <path d="M12 16l-6-6 1.4-1.4L12 13.2l4.6-4.6L18 10l-6 6z" />
          </svg>
        </div>
      </div>
    </section>
  );
}
