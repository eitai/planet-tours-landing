import { useLayoutEffect, useRef, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";
import { getGlobeIdle } from "../../lib/globe-idle";

gsap.registerPlugin(ScrollTrigger, MotionPathPlugin);

/**
 * M3 — סצנת ה-scrub "המסע".
 *
 * The Journey WRAPS the hero: the same hero globe becomes the pinned stage
 * (no second <Globe> instance, no id collisions). While pinned (~500vh
 * desktop / ~350vh mobile) one numeric-scrub timeline drives:
 *
 *   takeoff  → hero copy exits, globe glides to viewport center, plane
 *              banks onto the orbit (#journey-path, r=300 around 400,400)
 *   leg 1    → rotor to -60°,  plane to path-fraction 0.2222 — יוון
 *   leg 2    → rotor to -130°, plane to 0.4444, cloud parallax — תאילנד
 *   leg 3    → rotor to -190°, plane to 0.6667, back-arc scenery revealed,
 *              windows light up, a person waves — ניו־יורק
 *   landing  → rotor completes -360°, plane finishes the full circle back
 *              to its resting point, 4.9★ badge + CTA fade in
 *
 * The dashed journey trail is revealed in sync via #trail-reveal
 * (strokeDashoffset 1000→0 maps 1:1 onto flight progress 0→1).
 *
 * Counters/cards are HTML overlays around the pinned stage, driven by the
 * same timeline; count-ups tween a proxy and write textContent directly
 * (zero React re-renders per frame).
 *
 * Idle-vs-scrub: Globe's idle loops live on one timeline (getGlobeIdle);
 * the moment the scrub owns the stage they are paused at their base pose
 * (pause(0) — safe because every idle tween starts from base), and resumed
 * only on leave-back, so relative "+=" tweens never stack or teleport.
 *
 * prefers-reduced-motion: no pin, no scrub — the overlay stage is hidden
 * and a static stats grid + CTA is shown instead (pure CSS, no JS branch).
 */

/* flight-path fractions of the three stops + home (evenly spaced quarters
   of the full circle that starts at the plane's resting point, θ=230°) */
const STOP_GREECE = 0.2222; // θ=310° — upper-right of the globe
const STOP_THAILAND = 0.4444; // θ=30°  — lower-right
const STOP_NYC = 0.6667; // θ=110° — lower-left
const STOP_HOME = 1; // θ=230° — back home

export default function Journey({ children }: { children: ReactNode }) {
  const stageRef = useRef<HTMLDivElement>(null);
  const destCountRef = useRef<HTMLSpanElement>(null);
  const travelersRef = useRef<HTMLSpanElement>(null);
  const yearsRef = useRef<HTMLSpanElement>(null);
  const ratingRef = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      mm.add(
        {
          desktop:
            "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
          mobile:
            "(max-width: 1023.98px) and (prefers-reduced-motion: no-preference)",
        },
        (mmCtx) => {
          const desktop = !!(
            mmCtx.conditions as { desktop?: boolean }
          ).desktop;

          const globeWrap =
            stage.querySelector<HTMLElement>("[data-globe-wrap]");
          if (!globeWrap) return;

          /* ---- viewport-centering deltas (function-based so they
                  re-measure on every ScrollTrigger refresh/resize).
                  rect-center minus gsap's own translation = layout center,
                  deterministic no matter the current scrub state. ---- */
          const deltaX = () => {
            const r = globeWrap.getBoundingClientRect();
            const gx = Number(gsap.getProperty(globeWrap, "x")) || 0;
            return window.innerWidth / 2 - (r.left + r.width / 2 - gx);
          };
          const deltaY = () => {
            const r = globeWrap.getBoundingClientRect();
            const gy = Number(gsap.getProperty(globeWrap, "y")) || 0;
            return window.innerHeight / 2 - (r.top + r.height / 2 - gy);
          };

          /* ---- idle handoff: pause at base pose while the scrub owns the
                  stage, resume only when the user scrolls back above it ---- */
          let scrubOwnsStage = false;
          // assigned below; may still be undefined if a ScrollTrigger
          // callback fires during its own creation, hence the guard walk
          let tl!: gsap.core.Timeline;

          const isInsideScrub = (anim: gsap.core.Animation) => {
            let p: gsap.core.Timeline | undefined = anim.parent as
              | gsap.core.Timeline
              | undefined;
            while (p) {
              if (tl && p === tl) return true;
              p = p.parent as gsap.core.Timeline | undefined;
            }
            return false;
          };

          /** Fast-forward the hero entrance if it's still mid-flight when
              the user starts scrubbing, so the two never fight. */
          const settleHeroEntrance = () => {
            gsap
              .getTweensOf(["[data-globe-wrap]", "[data-hero-fade]"])
              .forEach((t) => {
                if (!isInsideScrub(t)) t.progress(1).kill();
              });
          };

          const syncIdle = (progress: number) => {
            const idle = getGlobeIdle();
            if (progress > 0.001 && !scrubOwnsStage) {
              scrubOwnsStage = true;
              settleHeroEntrance();
              idle?.pause(0); // every idler back to its base pose
            } else if (progress <= 0.001 && scrubOwnsStage) {
              scrubOwnsStage = false;
              idle?.play();
            }
          };

          /* ================= the scrub timeline ================= */
          tl = gsap.timeline({
            defaults: { ease: "power1.inOut" },
            scrollTrigger: {
              trigger: stage,
              start: "top top",
              end: desktop ? "+=500%" : "+=350%",
              pin: true,
              scrub: 1,
              anticipatePin: 1,
              invalidateOnRefresh: true,
              onUpdate: (self) => syncIdle(self.progress),
              onLeaveBack: () => syncIdle(0),
            },
          });

          /* ---------- shared builders ---------- */

          const flyLeg = (
            fromF: number,
            toF: number,
            rotorDeg: number,
            pos: number,
            dur: number
          ) => {
            // plane rides the orbit circle; autoRotate:40 offsets the
            // static -40° heading on #plane-body so the nose stays tangent
            tl.to(
              "#plane",
              {
                motionPath: {
                  path: "#journey-path",
                  align: "#journey-path",
                  alignOrigin: [0.5, 0.5],
                  autoRotate: 40,
                  start: fromF,
                  end: toF,
                },
                duration: dur,
              },
              pos
            );
            // the world turns beneath the plane (absolute is safe here —
            // #globe-rotor carries no static transform)
            tl.to(
              "#globe-rotor",
              { rotation: rotorDeg, svgOrigin: "400 400", duration: dur },
              pos
            );
            // dashed wake draws in exact sync with the flight
            tl.to(
              "#trail-reveal",
              { strokeDashoffset: 1000 * (1 - toF), duration: dur },
              pos
            );
          };

          const pop = (sel: string, at: number, out?: number) => {
            tl.fromTo(
              sel,
              { autoAlpha: 0, y: 36, scale: 0.8 },
              {
                autoAlpha: 1,
                y: 0,
                scale: 1,
                duration: 0.45,
                ease: "back.out(1.7)",
              },
              at
            );
            if (out !== undefined) {
              tl.to(
                sel,
                {
                  autoAlpha: 0,
                  y: -24,
                  scale: 0.9,
                  duration: 0.35,
                  ease: "power2.in",
                },
                out
              );
            }
          };

          const countUp = (
            el: HTMLElement | null,
            to: number,
            fmt: (v: number) => string,
            at: number,
            dur = 0.9
          ) => {
            if (!el) return;
            const proxy = { v: 0 };
            tl.to(
              proxy,
              {
                v: to,
                duration: dur,
                ease: "power1.out",
                onUpdate: () => {
                  el.textContent = fmt(proxy.v);
                },
              },
              at
            );
          };

          /* ---------- 0) המראה — the stage clears, the plane departs ---------- */
          // fast-forwards the entrance the moment the playhead really moves
          // (sits at 0.02 so the initial progress-0 render never fires it,
          //  and it executes before any takeoff tween initializes at 0.05+)
          tl.call(settleHeroEntrance, [], 0.02);

          tl.to(
            "[data-hero-fade]",
            {
              autoAlpha: 0,
              y: -36,
              duration: 0.8,
              ease: "power2.in",
              stagger: 0.05,
            },
            0.05
          );
          tl.to(".scroll-hint", { autoAlpha: 0, duration: 0.3 }, 0.05);
          // the idle wake hands over to the journey trail
          tl.to("#trail", { autoAlpha: 0, duration: 0.5 }, 0.1);
          // the globe takes center stage
          tl.to(
            globeWrap,
            {
              x: deltaX,
              y: deltaY,
              scale: desktop ? 1.1 : 0.85,
              duration: 1.5,
              ease: "power2.inOut",
            },
            0.05
          );

          /* ---------- 1) סיבוב ליוון ---------- */
          flyLeg(0, STOP_GREECE, -60, 0.15, 2.1);
          pop('[data-j="card-greece"]', 2.35, 3.5);
          pop('[data-j="stat-dest"]', 2.5, 3.55);
          countUp(destCountRef.current, 120, (v) => `+${Math.round(v)}`, 2.5);

          /* ---------- 2) סיבוב לתאילנד ---------- */
          flyLeg(STOP_GREECE, STOP_THAILAND, -130, 3.7, 2.1);
          // clouds sweep past in parallax — RELATIVE values only, these <g>s
          // carry static attribute transforms (absolute x/y would teleport)
          tl.to("#cloud-1", { x: "-=70", y: "-=10", ease: "none", duration: 2.1 }, 3.7);
          tl.to("#cloud-2", { x: "+=90", ease: "none", duration: 2.1 }, 3.7);
          tl.to("#cloud-3", { x: "-=55", y: "+=8", ease: "none", duration: 2.1 }, 3.7);
          tl.to("#cloud-4", { x: "+=62", ease: "none", duration: 2.1 }, 3.7);
          pop('[data-j="card-thailand"]', 5.9, 7.1);
          pop('[data-j="stat-travelers"]', 6.05, 7.15);
          countUp(
            travelersRef.current,
            50000,
            (v) => `${Math.round(v).toLocaleString("en-US")}+`,
            6.05
          );

          /* ---------- 3) סיבוב לניו־יורק ---------- */
          flyLeg(STOP_THAILAND, STOP_NYC, -190, 7.3, 2.1);
          pop('[data-j="card-nyc"]', 9.5, 10.75);
          pop('[data-j="stat-years"]', 9.65, 10.8);
          countUp(yearsRef.current, 15, (v) => `${Math.round(v)}`, 9.65, 0.7);
          // the freshly revealed houses light their windows...
          tl.to(
            ".window",
            { fill: "#ffd166", duration: 0.6, stagger: 0.035 },
            9.55
          );
          // ...and someone waves hello (relative rotation — static transform!)
          tl.to(
            "#wave-person",
            {
              rotation: "+=14",
              transformOrigin: "50% 100%",
              duration: 0.14,
              repeat: 5,
              yoyo: true,
              ease: "sine.inOut",
            },
            9.7
          );

          /* ---------- 4) נחיתה הביתה ---------- */
          flyLeg(STOP_NYC, STOP_HOME, -360, 10.95, 2.0);
          // clouds drift gently home (relative again)
          tl.to("#cloud-1", { x: "+=34", ease: "none", duration: 2.0 }, 10.95);
          tl.to("#cloud-2", { x: "-=44", ease: "none", duration: 2.0 }, 10.95);
          tl.to("#cloud-3", { x: "+=26", ease: "none", duration: 2.0 }, 10.95);
          tl.to("#cloud-4", { x: "-=30", ease: "none", duration: 2.0 }, 10.95);
          // touchdown squash — the globe eases to rest
          tl.to(
            "#globe-float",
            { y: "+=10", duration: 0.28, repeat: 1, yoyo: true, ease: "power2.out" },
            12.95
          );

          /* ---------- final badge + CTA ---------- */
          pop('[data-j="badge"]', 13.1);
          countUp(ratingRef.current, 4.9, (v) => v.toFixed(1), 13.15, 0.6);
          pop('[data-j="cta"]', 13.45);
          // breathing room so the finale rests a beat before the pin releases
          tl.to({}, { duration: 0.6 }, 13.95);

          return () => {
            // if unmounted mid-pin, hand the stage back to the idle loops
            if (scrubOwnsStage) getGlobeIdle()?.play();
          };
        }
      );
    }, stageRef);

    return () => ctx.revert();
  }, []);

  return (
    <>
      {/* pinned stage: the hero itself + the journey HUD overlays */}
      <div ref={stageRef} id="journey" className="relative">
        {children}

        <h2 className="sr-only">המסע של פלנט טורס — היעדים והמספרים</h2>

        {/* HUD overlays — cover exactly one viewport of the pinned stage */}
        <div className="pointer-events-none absolute inset-x-0 top-0 z-20 h-svh overflow-hidden motion-reduce:hidden">
          {/* יוון */}
          <div
            data-j="card-greece"
            className="invisible absolute inset-x-0 bottom-36 flex justify-center opacity-0 lg:inset-x-auto lg:bottom-auto lg:start-[6%] lg:top-[16%]"
          >
            <div className="flex items-center gap-3 rounded-2xl bg-white/95 px-5 py-4 shadow-xl shadow-ink/10 ring-1 ring-sky/25 backdrop-blur">
              <span className="grid h-12 w-12 place-items-center rounded-full bg-sky-light text-2xl">
                🏛️
              </span>
              <div className="text-start">
                <p className="font-heading text-lg font-bold">יוון</p>
                <p className="text-sm text-ink-soft">
                  החל מ־<span dir="ltr">$399</span>
                </p>
              </div>
            </div>
          </div>
          <div
            data-j="stat-dest"
            className="invisible absolute inset-x-0 bottom-6 flex justify-center opacity-0 lg:inset-x-auto lg:bottom-[20%] lg:end-[7%]"
          >
            <div className="rounded-2xl bg-ink/85 px-6 py-4 text-center text-cream shadow-xl backdrop-blur">
              <p className="font-heading text-3xl font-extrabold text-sand" dir="ltr">
                <span ref={destCountRef}>+0</span>
              </p>
              <p className="mt-1 text-sm font-medium text-cream/85">
                יעדים ברחבי העולם
              </p>
            </div>
          </div>

          {/* תאילנד */}
          <div
            data-j="card-thailand"
            className="invisible absolute inset-x-0 bottom-36 flex justify-center opacity-0 lg:inset-x-auto lg:bottom-auto lg:end-[7%] lg:top-[16%]"
          >
            <div className="flex items-center gap-3 rounded-2xl bg-white/95 px-5 py-4 shadow-xl shadow-ink/10 ring-1 ring-sky/25 backdrop-blur">
              <span className="grid h-12 w-12 place-items-center rounded-full bg-sky-light text-2xl">
                🏝️
              </span>
              <div className="text-start">
                <p className="font-heading text-lg font-bold">תאילנד</p>
                <p className="text-sm text-ink-soft">
                  החל מ־<span dir="ltr">$699</span>
                </p>
              </div>
            </div>
          </div>
          <div
            data-j="stat-travelers"
            className="invisible absolute inset-x-0 bottom-6 flex justify-center opacity-0 lg:inset-x-auto lg:bottom-[18%] lg:start-[7%]"
          >
            <div className="rounded-2xl bg-ink/85 px-6 py-4 text-center text-cream shadow-xl backdrop-blur">
              <p className="font-heading text-3xl font-extrabold text-sand" dir="ltr">
                <span ref={travelersRef}>0+</span>
              </p>
              <p className="mt-1 text-sm font-medium text-cream/85">
                נוסעים מרוצים
              </p>
            </div>
          </div>

          {/* ניו־יורק */}
          <div
            data-j="card-nyc"
            className="invisible absolute inset-x-0 bottom-36 flex justify-center opacity-0 lg:inset-x-auto lg:bottom-[24%] lg:end-[9%]"
          >
            <div className="flex items-center gap-3 rounded-2xl bg-white/95 px-5 py-4 shadow-xl shadow-ink/10 ring-1 ring-sky/25 backdrop-blur">
              <span className="grid h-12 w-12 place-items-center rounded-full bg-sky-light text-2xl">
                🗽
              </span>
              <div className="text-start">
                <p className="font-heading text-lg font-bold">ניו־יורק</p>
                <p className="text-sm text-ink-soft">
                  החל מ־<span dir="ltr">$799</span>
                </p>
              </div>
            </div>
          </div>
          <div
            data-j="stat-years"
            className="invisible absolute inset-x-0 bottom-6 flex justify-center opacity-0 lg:inset-x-auto lg:bottom-auto lg:start-[9%] lg:top-[18%]"
          >
            <div className="rounded-2xl bg-ink/85 px-6 py-4 text-center text-cream shadow-xl backdrop-blur">
              <p className="font-heading text-3xl font-extrabold text-sand" dir="ltr">
                <span ref={yearsRef}>0</span>
              </p>
              <p className="mt-1 text-sm font-medium text-cream/85">
                שנות ניסיון
              </p>
            </div>
          </div>

          {/* נחיתה — badge + CTA */}
          <div className="absolute inset-x-0 bottom-6 flex flex-col items-center gap-4 lg:bottom-[7%]">
            <div
              data-j="badge"
              className="invisible flex items-center gap-2.5 rounded-full bg-white/95 px-6 py-3 opacity-0 shadow-xl shadow-ink/10 ring-1 ring-sand-deep/40 backdrop-blur"
            >
              <svg
                viewBox="0 0 24 24"
                className="h-6 w-6"
                fill="#f6b93f"
                aria-hidden="true"
              >
                <path d="M12 2l2.9 6.26 6.6.56-5 4.36 1.5 6.45L12 16.9 5.99 19.63l1.5-6.45-5-4.36 6.61-.56L12 2z" />
              </svg>
              <span dir="ltr" className="font-heading text-2xl font-extrabold">
                <span ref={ratingRef}>0.0</span>
              </span>
              <span className="text-sm font-medium text-ink-soft">
                דירוג לקוחות ממוצע
              </span>
            </div>
            <a
              data-j="cta"
              href="#lead-form"
              className="pointer-events-auto invisible inline-flex items-center gap-2 rounded-full bg-coral px-8 py-4 font-heading text-lg font-bold text-white opacity-0 shadow-lg shadow-coral/40 transition-colors hover:bg-coral-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-coral-deep"
            >
              תכננו לי חופשה
              <svg
                viewBox="0 0 24 24"
                className="h-5 w-5 fill-current"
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
      </div>

      {/* prefers-reduced-motion: the journey's numbers as a calm grid */}
      <section className="hidden bg-gradient-to-b from-cream to-sky-light/40 py-24 motion-reduce:block">
        <div className="mx-auto max-w-5xl px-6 text-center">
          <h2 className="font-heading text-3xl font-bold md:text-4xl">
            המסע שלנו במספרים
          </h2>
          <dl className="mt-12 grid grid-cols-2 gap-6 lg:grid-cols-4">
            {[
              { value: "+120", label: "יעדים ברחבי העולם" },
              { value: "50,000+", label: "נוסעים מרוצים" },
              { value: "15", label: "שנות ניסיון" },
              { value: "★ 4.9", label: "דירוג לקוחות ממוצע" },
            ].map((s) => (
              <div
                key={s.label}
                className="rounded-2xl bg-white/80 px-6 py-8 shadow-sm ring-1 ring-sky/15"
              >
                <dd
                  className="font-heading text-4xl font-extrabold text-coral-deep"
                  dir="ltr"
                >
                  {s.value}
                </dd>
                <dt className="mt-2 text-sm font-medium text-ink-soft">
                  {s.label}
                </dt>
              </div>
            ))}
          </dl>
          <a
            href="#lead-form"
            className="mt-12 inline-flex items-center rounded-full bg-coral px-8 py-4 font-heading text-lg font-bold text-white shadow-lg shadow-coral/40 transition-colors hover:bg-coral-deep"
          >
            תכננו לי חופשה
          </a>
        </div>
      </section>
    </>
  );
}
