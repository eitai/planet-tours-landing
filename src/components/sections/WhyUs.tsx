import { useLayoutEffect, useRef, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/**
 * M4 — למה אנחנו: 4 trust items, each with a small inline SVG icon.
 *
 * Icons draw themselves on (stroke-dashoffset) the first time the section
 * scrolls into view, then a gentle per-icon loop starts (pulse / float /
 * twinkle / sway). Everything lives inside gsap.context + matchMedia with
 * cleanup; plain `once` trigger, no pin.
 *
 * prefers-reduced-motion: none of the JS runs — the icons simply render
 * fully drawn and static.
 */

const STROKE = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2.6,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

/* ---------- icons (48x48, stroke = currentColor) ---------- */

function SupportIcon() {
  return (
    <svg viewBox="0 0 48 48" className="h-11 w-11" aria-hidden="true">
      {/* signal pulse ring (loops) */}
      <circle
        data-loop="pulse"
        cx="24"
        cy="8"
        r="4"
        fill="var(--color-coral)"
        opacity="0.75"
        stroke="none"
      />
      {/* headband */}
      <path data-draw d="M10 27v-5a14 14 0 0 1 28 0v5" {...STROKE} />
      {/* ear cups */}
      <rect data-draw x="7" y="26" width="8" height="12" rx="4" {...STROKE} />
      <rect data-draw x="33" y="26" width="8" height="12" rx="4" {...STROKE} />
      {/* mic boom */}
      <path data-draw d="M37 38q0 6-9 6h-4" {...STROKE} />
    </svg>
  );
}

function PriceIcon() {
  return (
    <svg viewBox="0 0 48 48" className="h-11 w-11" aria-hidden="true">
      <g data-loop="float">
        {/* shield */}
        <path
          data-draw
          d="M24 5l14 5.4V21c0 9.5-6.3 15.9-14 19-7.7-3.1-14-9.5-14-19V10.4L24 5z"
          {...STROKE}
        />
        {/* check */}
        <path
          data-draw
          d="M16.5 23.5l5.5 5.5 10-11"
          {...STROKE}
          stroke="var(--color-coral)"
        />
      </g>
    </svg>
  );
}

function AgentIcon() {
  return (
    <svg viewBox="0 0 48 48" className="h-11 w-11" aria-hidden="true">
      {/* head + shoulders */}
      <circle data-draw cx="24" cy="16" r="7" {...STROKE} />
      <path data-draw d="M10 41c0-8.5 6.3-13 14-13s14 4.5 14 13" {...STROKE} />
      {/* personal-touch star (twinkles) */}
      <path
        data-loop="twinkle"
        d="M38 5l1.5 3.1 3.4.5-2.5 2.4.6 3.4-3-1.6-3 1.6.6-3.4-2.5-2.4 3.4-.5L38 5z"
        fill="var(--color-sand-deep)"
        stroke="none"
      />
    </svg>
  );
}

function ExperienceIcon() {
  return (
    <svg viewBox="0 0 48 48" className="h-11 w-11" aria-hidden="true">
      <g data-loop="sway">
        {/* ribbons */}
        <path data-draw d="M17 5l4 12" {...STROKE} />
        <path data-draw d="M31 5l-4 12" {...STROKE} />
        {/* medal */}
        <circle data-draw cx="24" cy="30" r="11" {...STROKE} />
        <text
          x="24"
          y="35"
          textAnchor="middle"
          fontFamily="Rubik, Heebo, sans-serif"
          fontSize="12"
          fontWeight="700"
          fill="var(--color-coral-deep)"
          stroke="none"
        >
          15
        </text>
      </g>
    </svg>
  );
}

/* ---------- content ---------- */

const ITEMS: { id: string; title: string; line: string; icon: ReactNode }[] = [
  {
    id: "support",
    title: "ליווי 24/7 בכל העולם",
    line: "נציג אמיתי עונה לכם בכל שעה, בכל אזור זמן — גם באמצע הטיול.",
    icon: <SupportIcon />,
  },
  {
    id: "price",
    title: "מחיר מובטח או החזר",
    line: "מצאתם את אותה חבילה בזול יותר? נחזיר לכם את ההפרש. פשוט.",
    icon: <PriceIcon />,
  },
  {
    id: "agent",
    title: "סוכן אישי לכל נסיעה",
    line: "בן אדם אחד שמכיר אתכם בשם, מההזמנה ועד הנחיתה חזרה.",
    icon: <AgentIcon />,
  },
  {
    id: "experience",
    title: "15 שנות ניסיון",
    line: "אלפי חופשות מאחורינו — והתשוקה עדיין כמו ביום הראשון.",
    icon: <ExperienceIcon />,
  },
];

export default function WhyUs() {
  const sectionRef = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // prep draw-on strokes: hide each stroke behind its own length
        const drawEls = Array.from(
          el.querySelectorAll<SVGGeometryElement>("[data-draw]")
        );
        drawEls.forEach((p) => {
          const len = p.getTotalLength();
          gsap.set(p, { strokeDasharray: len, strokeDashoffset: len });
        });

        // gentle loops — created paused (so gsap.context tracks them),
        // started only after the draw-on completes
        const loops = [
          gsap.to('[data-loop="pulse"]', {
            scale: 1.9,
            opacity: 0,
            transformOrigin: "50% 50%",
            duration: 1.6,
            repeat: -1,
            repeatDelay: 0.7,
            ease: "power1.out",
            paused: true,
          }),
          gsap.to('[data-loop="float"]', {
            y: -2.5,
            duration: 1.7,
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut",
            paused: true,
          }),
          gsap.to('[data-loop="twinkle"]', {
            scale: 1.3,
            transformOrigin: "50% 50%",
            duration: 0.9,
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut",
            paused: true,
          }),
          gsap.fromTo(
            '[data-loop="sway"]',
            { rotation: -4 },
            {
              rotation: 4,
              transformOrigin: "50% 0%",
              duration: 1.5,
              repeat: -1,
              yoyo: true,
              ease: "sine.inOut",
              paused: true,
            }
          ),
        ];

        const tl = gsap.timeline({
          scrollTrigger: { trigger: el, start: "top 75%", once: true },
          onComplete: () => loops.forEach((loop) => loop.play()),
        });
        tl.fromTo(
          "[data-why-item]",
          { autoAlpha: 0, y: 40 },
          {
            autoAlpha: 1,
            y: 0,
            duration: 0.7,
            ease: "power3.out",
            stagger: 0.12,
          }
        );
        tl.to(
          drawEls,
          {
            strokeDashoffset: 0,
            duration: 0.9,
            ease: "power2.inOut",
            stagger: 0.1,
          },
          0.3
        );
      });
    }, el);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} id="why-us" className="bg-sky-light/30 py-28">
      <div className="mx-auto max-w-6xl px-6">
        <div className="text-center">
          <h2 className="font-heading text-3xl font-bold md:text-4xl">
            למה אנחנו
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-ink-soft">
            כי חופשה טובה מתחילה הרבה לפני ההמראה — ונגמרת רק כשחזרתם הביתה
            מרוצים.
          </p>
        </div>
        <ul className="mt-14 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {ITEMS.map((item) => (
            <li
              key={item.id}
              data-why-item
              className="flex flex-col items-center rounded-3xl bg-white/85 px-6 py-9 text-center shadow-sm ring-1 ring-sky/15"
            >
              <span className="grid h-20 w-20 place-items-center rounded-2xl bg-sky-light/60 text-ocean-deep">
                {item.icon}
              </span>
              <h3 className="mt-5 font-heading text-xl font-bold">
                {item.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                {item.line}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
