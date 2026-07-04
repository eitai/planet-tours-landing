import { useEffect, useRef, useState } from "react";
import { useReveal } from "../../hooks/useReveal";

/**
 * M4 — ממליצים: a gentle auto-advancing carousel (no library).
 *
 * - Slides are stacked in one grid cell and crossfade — no translateX math,
 *   so RTL just works and the container auto-sizes to the tallest quote.
 * - Auto-advance every 5s, paused on hover / focus / touch and while the
 *   section is off-screen (IntersectionObserver).
 * - Swipe on touch, dots + prev/next buttons for manual control.
 * - prefers-reduced-motion: no auto-advance, no transition — manual only.
 */

type Testimonial = {
  name: string;
  initials: string;
  trip: string;
  quote: string;
  tint: string;
};

const ITEMS: Testimonial[] = [
  {
    name: "מיכל ורוני לוי",
    initials: "מל",
    trip: "יוון · סנטוריני",
    quote:
      "פעם ראשונה שאנחנו חוזרים מחופשה בלי לריב על התכנון. הכול היה מסודר עד הפרט האחרון — נשאר לנו רק ליהנות.",
    tint: "bg-ocean",
  },
  {
    name: "אבי כהן",
    initials: "אכ",
    trip: "תאילנד · פוקט",
    quote:
      "הסוכנת האישית ענתה לי בוואטסאפ גם כשבישראל היה שלוש בלילה. שירות כזה עוד לא הכרתי.",
    tint: "bg-coral",
  },
  {
    name: "משפחת אזולאי",
    initials: "מא",
    trip: "איטליה · רומא",
    quote:
      "טסנו עם שלושה ילדים, ובפעם הראשונה זה הרגיש כמו חופשה גם להורים. כל ההמלצות היו מדויקות.",
    tint: "bg-sky-deep",
  },
  {
    name: "דנה שפירא",
    initials: "דש",
    trip: "ניו־יורק",
    quote:
      "המלון היה בדיוק במיקום שהבטיחו, והמחיר באמת היה הכי טוב שמצאתי. כבר שלחתי אליהם את כל המשפחה.",
    tint: "bg-leaf",
  },
  {
    name: "יוסי ומירב פרץ",
    initials: "יפ",
    trip: "פראג",
    quote:
      "מהטיסה ועד הסיור המודרך — הכול פשוט עבד. חזרנו והזמנו את החופשה הבאה באותו שבוע.",
    tint: "bg-ocean-deep",
  },
];

function Stars() {
  return (
    <div
      className="flex gap-1"
      role="img"
      aria-label="דירוג 5 מתוך 5 כוכבים"
    >
      {Array.from({ length: 5 }).map((_, i) => (
        <svg
          key={i}
          viewBox="0 0 24 24"
          className="h-5 w-5"
          fill="#f6b93f"
          aria-hidden="true"
        >
          <path d="M12 2l2.9 6.26 6.6.56-5 4.36 1.5 6.45L12 16.9 5.99 19.63l1.5-6.45-5-4.36 6.61-.56L12 2z" />
        </svg>
      ))}
    </div>
  );
}

export default function Testimonials() {
  const sectionRef = useRef<HTMLElement>(null);
  const carouselRef = useRef<HTMLDivElement>(null);
  const touchX = useRef<number | null>(null);

  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [inView, setInView] = useState(false);
  const [reduced, setReduced] = useState(false);

  useReveal(sectionRef, "[data-reveal]", { stagger: 0.15 });

  // reduced motion → carousel is fully manual
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  // only auto-advance while actually visible
  useEffect(() => {
    const el = carouselRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.35 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // auto-advance (interval resets on every index change → manual nav
  // always gets a full 5s before the next automatic step)
  useEffect(() => {
    if (paused || !inView || reduced) return;
    const id = window.setInterval(
      () => setIndex((i) => (i + 1) % ITEMS.length),
      5000
    );
    return () => window.clearInterval(id);
  }, [paused, inView, reduced, index]);

  const goTo = (i: number) => setIndex((i + ITEMS.length) % ITEMS.length);

  // RTL swipe: the strip conceptually flows right→left, so dragging the
  // finger to the right pulls the NEXT slide in, left brings the previous
  const onTouchStart = (e: React.TouchEvent) => {
    touchX.current = e.touches[0].clientX;
    setPaused(true);
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    if (touchX.current !== null) {
      const delta = e.changedTouches[0].clientX - touchX.current;
      if (delta > 40) goTo(index + 1);
      else if (delta < -40) goTo(index - 1);
    }
    touchX.current = null;
    setPaused(false);
  };

  return (
    <section ref={sectionRef} id="testimonials" className="py-28">
      <div className="mx-auto max-w-4xl px-6 text-center">
        <div data-reveal>
          <h2 className="font-heading text-3xl font-bold md:text-4xl">
            ממליצים
          </h2>
          <p className="mt-4 text-ink-soft">
            50,000+ נוסעים מרוצים — הנה כמה מהם.
          </p>
        </div>

        <div
          data-reveal
          ref={carouselRef}
          className="relative mt-12"
          role="region"
          aria-roledescription="קרוסלה"
          aria-label="המלצות לקוחות"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocusCapture={() => setPaused(true)}
          onBlurCapture={() => setPaused(false)}
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
        >
          {/* stacked slides — the grid cell sizes to the tallest quote */}
          <div className="grid">
            {ITEMS.map((t, i) => (
              <figure
                key={t.name}
                aria-hidden={i !== index}
                className={`col-start-1 row-start-1 flex flex-col items-center justify-center rounded-3xl bg-white px-6 py-10 shadow-lg shadow-ink/5 ring-1 ring-sky/15 transition-[opacity,translate] duration-500 motion-reduce:transition-none sm:px-12 ${
                  i === index
                    ? "translate-y-0 opacity-100"
                    : "pointer-events-none translate-y-2 opacity-0"
                }`}
              >
                <Stars />
                <blockquote className="mt-5 max-w-xl text-lg leading-relaxed">
                  ״{t.quote}״
                </blockquote>
                <figcaption className="mt-6 flex items-center gap-3">
                  <span
                    className={`grid h-11 w-11 place-items-center rounded-full font-heading text-sm font-bold text-white ${t.tint}`}
                    aria-hidden="true"
                  >
                    {t.initials}
                  </span>
                  <span className="text-start">
                    <span className="block font-heading font-bold">
                      {t.name}
                    </span>
                    <span className="block text-sm text-ink-soft">
                      {t.trip}
                    </span>
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>

          {/* controls: prev · dots · next (DOM order renders prev on the right in RTL) */}
          <div className="mt-6 flex items-center justify-center gap-5">
            <button
              type="button"
              onClick={() => goTo(index - 1)}
              aria-label="ההמלצה הקודמת"
              className="grid h-9 w-9 place-items-center rounded-full bg-white text-ink-soft shadow-sm ring-1 ring-sky/20 transition hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ocean"
            >
              <svg
                viewBox="0 0 24 24"
                className="h-4 w-4 fill-current"
                aria-hidden="true"
              >
                <path d="M8.6 12l6-6 1.4 1.4L11.4 12l4.6 4.6L14.6 18z" />
              </svg>
            </button>

            <div className="flex gap-2.5" role="tablist" aria-label="בחירת המלצה">
              {ITEMS.map((t, i) => (
                <button
                  key={t.name}
                  type="button"
                  role="tab"
                  aria-selected={i === index}
                  aria-label={`המלצה ${i + 1} מתוך ${ITEMS.length}`}
                  onClick={() => goTo(i)}
                  className={`h-2.5 rounded-full transition-all duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ocean motion-reduce:transition-none ${
                    i === index
                      ? "w-7 bg-ocean"
                      : "w-2.5 bg-ink/20 hover:bg-ink/35"
                  }`}
                />
              ))}
            </div>

            <button
              type="button"
              onClick={() => goTo(index + 1)}
              aria-label="ההמלצה הבאה"
              className="grid h-9 w-9 place-items-center rounded-full bg-white text-ink-soft shadow-sm ring-1 ring-sky/20 transition hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ocean"
            >
              <svg
                viewBox="0 0 24 24"
                className="h-4 w-4 fill-current"
                aria-hidden="true"
              >
                <path d="M15.4 12l-6 6L8 16.6 12.6 12 8 7.4 9.4 6z" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
