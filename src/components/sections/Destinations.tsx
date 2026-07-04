import { useRef, useState } from "react";
import { useReveal } from "../../hooks/useReveal";

/**
 * M4 — יעדים חמים: 6 destination cards in a 3/2/1 responsive grid.
 *
 * Photos live at /img/destinations/*.webp (4:5). Until a photo exists the
 * card shows a graceful illustrated fallback (soft sky gradient + tiny
 * sun/cloud/plane scene); when the file appears it crossfades in via the
 * <img> load/error state — no code change needed when assets land.
 *
 * Entrance: staggered rise, plain `once` ScrollTrigger (via useReveal) —
 * no pin, so it never interferes with the Journey scrub above.
 */

type Destination = {
  id: string;
  name: string;
  price: number;
  line: string;
  alt: string;
  gradient: string;
};

const DESTINATIONS: Destination[] = [
  {
    id: "greece",
    name: "יוון",
    price: 399,
    line: "שקיעות שאין בשום מקום אחר בעולם",
    alt: "סנטוריני, יוון — בתים לבנים וכיפות כחולות מעל הים בשקיעה",
    gradient: "from-sky-light via-white to-sand/40",
  },
  {
    id: "italy",
    name: "איטליה",
    price: 449,
    line: "פסטה, פיאצות ורומנטיקה בכל פינה",
    alt: "פוזיטאנו, איטליה — עיירה צבעונית על צוק בחוף אמלפי וסירות עוגנות במפרץ",
    gradient: "from-sand/50 via-cream to-sky-light",
  },
  {
    id: "thailand",
    name: "תאילנד",
    price: 699,
    line: "חופים לבנים, מקדשים מוזהבים ואוכל רחוב מכור",
    alt: "תאילנד — סירת זנב ארוך בלגונה טורקיזית שקופה בין צוקים מיוערים",
    gradient: "from-sky-light via-sky-light/40 to-ocean/20",
  },
  {
    id: "newyork",
    name: "ניו־יורק",
    price: 799,
    line: "העיר שלא נרדמת — וגם אתם לא תרצו",
    alt: "ניו־יורק — גשר ברוקלין וקו הרקיע המואר של מנהטן בשעת בין ערביים",
    gradient: "from-sky-light via-white to-sand/40",
  },
  {
    id: "prague",
    name: "פראג",
    price: 349,
    line: "עיר אגדות של גגות אדומים וגשרים עתיקים",
    alt: "פראג — גשר קארל עם פסליו, גגות אדומים והטירה ברקע בזריחה",
    gradient: "from-sand/50 via-cream to-sky-light",
  },
  {
    id: "dubai",
    name: "דובאי",
    price: 499,
    line: "יוקרה במדבר, מהמגדל הגבוה בעולם",
    alt: "דובאי — יאכטות במרינה על רקע גורדי השחקים ומגדל בורג׳ ח׳ליפה בשקיעה",
    gradient: "from-sky-light via-sky-light/40 to-ocean/20",
  },
];

/** Tiny flat sun/cloud/plane illustration for the pre-photo fallback panel. */
function FallbackScene() {
  return (
    <svg
      viewBox="0 0 120 80"
      className="w-28 opacity-90"
      aria-hidden="true"
      focusable="false"
    >
      {/* sun */}
      <circle cx="96" cy="18" r="10" fill="var(--color-sand-deep)" />
      {/* clouds */}
      <g fill="white">
        <ellipse cx="30" cy="24" rx="15" ry="6.5" />
        <ellipse cx="41" cy="19" rx="10" ry="5" />
        <ellipse cx="66" cy="38" rx="10" ry="4.5" opacity="0.8" />
      </g>
      {/* dashed flight trail */}
      <path
        d="M14 64 Q45 42 82 48"
        fill="none"
        stroke="var(--color-sky-deep)"
        strokeWidth="2"
        strokeDasharray="5 6"
        strokeLinecap="round"
        opacity="0.55"
      />
      {/* tiny plane at the end of the trail */}
      <g transform="translate(84 38) rotate(-8) scale(0.65)">
        <path
          d="M3.4 20.4l17.45-7.48a1 1 0 000-1.84L3.4 3.6a.993.993 0 00-1.39.91L2 9.12c0 .5.37.93.87.99L17 12 2.87 13.88c-.5.07-.87.5-.87 1l.01 4.61c0 .71.73 1.2 1.39.91z"
          fill="var(--color-sky-deep)"
        />
      </g>
    </svg>
  );
}

function DestinationCard({ dest }: { dest: Destination }) {
  // "pending" → photo requested; "ready" → crossfade in; "missing" → keep fallback
  const [photo, setPhoto] = useState<"pending" | "ready" | "missing">(
    "pending"
  );

  return (
    <article className="dest-card group relative overflow-hidden rounded-3xl bg-white shadow-lg shadow-ink/10 ring-1 ring-ink/5 transition-[translate,box-shadow] duration-500 hover:-translate-y-2 hover:shadow-2xl hover:shadow-ink/20 motion-reduce:transition-none motion-reduce:hover:translate-y-0">
      <div className="relative aspect-[4/5] w-full overflow-hidden">
        {/* illustrated fallback panel (always underneath) */}
        <div
          className={`absolute inset-0 flex items-center justify-center bg-gradient-to-b ${dest.gradient} transition-transform duration-700 ease-out group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100`}
        >
          <FallbackScene />
        </div>

        {/* the real photo — crossfades in the moment the file exists */}
        {photo !== "missing" && (
          <img
            src={`${import.meta.env.BASE_URL}img/destinations/${dest.id}.webp`}
            alt={dest.alt}
            loading="lazy"
            decoding="async"
            onLoad={() => setPhoto("ready")}
            onError={() => setPhoto("missing")}
            className={`absolute inset-0 h-full w-full object-cover transition-[opacity,transform] duration-700 ease-out group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100 ${
              photo === "ready" ? "opacity-100" : "opacity-0"
            }`}
          />
        )}

        {/* legibility scrim */}
        <div
          className="absolute inset-x-0 bottom-0 h-3/5 bg-gradient-to-t from-ink/85 via-ink/40 to-transparent"
          aria-hidden="true"
        />

        {/* price badge (coral-deep: highest-contrast coral in the palette) */}
        <span className="absolute end-4 top-4 rounded-full bg-coral-deep px-4 py-1.5 font-heading text-sm font-bold text-white shadow-md shadow-coral/40">
          החל מ־<span dir="ltr">${dest.price}</span>
        </span>

        {/* copy + hover CTA */}
        <div className="absolute inset-x-0 bottom-0 p-6 text-start">
          <h3 className="font-heading text-3xl font-bold text-white">
            {dest.name}
          </h3>
          <p className="mt-1.5 text-sm leading-relaxed text-white/85">
            {dest.line}
          </p>
          <a
            href="#lead-form"
            className="mt-4 inline-flex translate-y-2 items-center gap-2 rounded-full bg-white/95 px-5 py-2.5 font-heading text-sm font-bold text-ink opacity-0 shadow-lg transition-[opacity,translate] duration-300 group-focus-within:translate-y-0 group-focus-within:opacity-100 group-hover:translate-y-0 group-hover:opacity-100 hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white pointer-coarse:translate-y-0 pointer-coarse:opacity-100 motion-reduce:transition-none"
          >
            ספרו לי עוד
            <svg
              viewBox="0 0 24 24"
              className="h-4 w-4 fill-coral"
              aria-hidden="true"
            >
              <path
                d="M11 4l-1.4 1.4L14.2 10H4v2h10.2l-4.6 4.6L11 18l7-7-7-7z"
                transform="scale(-1 1) translate(-24 0)"
              />
            </svg>
          </a>
        </div>
      </div>
    </article>
  );
}

export default function Destinations() {
  const sectionRef = useRef<HTMLElement>(null);
  useReveal(sectionRef, ".dest-card", { stagger: 0.1, start: "top 78%" });

  return (
    // tabIndex={-1}: focus target for the skip link (jumps past the pinned scrub)
    <section ref={sectionRef} id="destinations" tabIndex={-1} className="py-28 outline-none">
      <div className="mx-auto max-w-6xl px-6">
        <div className="text-center">
          <h2 className="font-heading text-3xl font-bold md:text-4xl">
            יעדים חמים
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-ink-soft">
            שישה יעדים שהמטיילים שלנו לא מפסיקים לדבר עליהם — במחירים שמתחשק
            לארוז בגללם.
          </p>
        </div>
        <div className="mt-14 grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">
          {DESTINATIONS.map((dest) => (
            <DestinationCard key={dest.id} dest={dest} />
          ))}
        </div>
      </div>
    </section>
  );
}
