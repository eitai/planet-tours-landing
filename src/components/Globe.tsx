import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { setGlobeIdle } from "../lib/globe-idle";

/**
 * הגלובוס — הנכס המרכזי של פלנט טורס.
 *
 * Layered, hand-crafted SVG built for scroll animation (M3):
 *   #glow          — warm radial glow behind the planet (static)
 *   #orbit         — faint dotted flight-orbit ring, r=300 around (400,400)
 *   #globe-shadow  — soft ground shadow ellipse (breathes opposite the float)
 *   #globe-float   — idle "breathing" wrapper (vertical float only)
 *     #globe-rotor — THE ROTATABLE WORLD (svgOrigin: "400 400"):
 *                    ocean sphere + continents (clipped) + #settlement:
 *                    houses/trees/people/landmark planted around the FULL
 *                    circumference (back-side items are revealed when the
 *                    rotor spins during the M3 scrub).
 *     (sphere shading overlay stays outside the rotor so light stays fixed)
 *   #balloon       — small hot-air balloon, floats idly
 *   #clouds        — #cloud-1..#cloud-4 puffy clouds at varying radii/scales
 *   #trail         — dashed arc (the plane's wake), lies on the #orbit circle
 *   #plane         — friendly side-view airplane. Outer <g> carries ONLY
 *                    translation (safe target for M3 motionPath); the inner
 *                    <g id="plane-body"> carries the static heading rotation.
 *
 * Geometry: viewBox 0 0 800 800, globe center (400,400), radius 230.
 * Surface items use: rotate(angle 400 400) translate(400 172) — drawn with
 * their base at local (0,0) and "up" = -y, so they follow the curve.
 */

/* Full flight circle on the orbit (r=300 around 400,400), starting exactly
   at the plane's resting point (θ=230°, ≈(207,170)) and running in its
   direction of travel (clockwise over the top). Used as the M3 motionPath
   and as the geometry of the progressively-revealed journey trail. */
const JOURNEY_D =
  "M 207.16 170.19 A 300 300 0 1 1 592.84 629.81 A 300 300 0 1 1 207.16 170.19";

/* ---------- small repeated props ---------- */

type ItemProps = { angle: number };

const planted = (angle: number) =>
  `rotate(${angle} 400 400) translate(400 172)`;

function Person({
  angle,
  shirt,
  skin = "#f2b98d",
  hair = "#16425b",
  flip = false,
  id,
}: ItemProps & {
  shirt: string;
  skin?: string;
  hair?: string;
  flip?: boolean;
  id?: string;
}) {
  return (
    <g id={id} transform={planted(angle)} className="person">
      <g transform={flip ? "scale(-1 1)" : undefined}>
        <path
          d="M -1 -5 L -4.2 0 M 1 -5 L 3.8 0"
          stroke="#16425b"
          strokeWidth="2.4"
          strokeLinecap="round"
          fill="none"
        />
        <rect x="-3.4" y="-14" width="6.8" height="9.6" rx="3.2" fill={shirt} />
        <path
          d="M 1 -11.5 L 5 -8"
          stroke={shirt}
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <circle cx="0" cy="-17.5" r="3.8" fill={skin} />
        <path d="M -3.6 -18.2 A 3.8 3.8 0 0 1 3.6 -18.2 Z" fill={hair} />
      </g>
    </g>
  );
}

function MiniHouse({
  angle,
  body,
  roof,
}: ItemProps & { body: string; roof: string }) {
  return (
    <g transform={planted(angle)}>
      <rect x="-8" y="-13" width="16" height="13" rx="1.5" fill={body} />
      <path d="M -11 -13 L 0 -22 L 11 -13 Z" fill={roof} />
      <rect x="-2.2" y="-6.5" width="4.4" height="6.5" rx="1" fill="#16425b" />
      <circle cx="4.5" cy="-9" r="1.8" fill="#fdf9f0" className="window" />
    </g>
  );
}

function MiniTree({ angle, round = false }: ItemProps & { round?: boolean }) {
  return (
    <g transform={planted(angle)}>
      <rect x="-1.8" y="-8" width="3.6" height="8" rx="1" fill="#8a5a3b" />
      {round ? (
        <>
          <circle cx="0" cy="-15" r="8.5" fill="#5fae6e" />
          <circle cx="-2.8" cy="-17.5" r="2.8" fill="#83c98f" />
        </>
      ) : (
        <>
          <path d="M -9 -7 L 0 -18 L 9 -7 Z" fill="#4e9c5f" />
          <path d="M -6.5 -14 L 0 -24 L 6.5 -14 Z" fill="#5fae6e" />
        </>
      )}
    </g>
  );
}

function Cloud({
  id,
  x,
  y,
  scale,
}: {
  id: string;
  x: number;
  y: number;
  scale: number;
}) {
  return (
    <g id={id} transform={`translate(${x} ${y})`} opacity="0.95">
      <g transform={`scale(${scale})`}>
        <circle cx="-22" cy="0" r="15" fill="#ffffff" />
        <circle cx="1" cy="-9" r="19" fill="#ffffff" />
        <circle cx="23" cy="1" r="13.5" fill="#ffffff" />
        <rect x="-33" y="-4" width="66" height="18" rx="9" fill="#ffffff" />
        <ellipse cx="2" cy="9.5" rx="27" ry="4.5" fill="#dceefb" />
      </g>
    </g>
  );
}

/* ---------- the globe ---------- */

export default function Globe() {
  const svgRef = useRef<SVGSVGElement>(null);

  /* Idle loops — clouds drift, plane bobs, balloon floats, globe breathes.
     Scroll-driven animation arrives in M3; nothing here reads scroll. */
  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const idle = { yoyo: true, repeat: -1, ease: "sine.inOut" } as const;

        /* All idle loops live on ONE timeline so the M3 scrub can pause
           them at their base pose (pause(0)) and resume them later. */
        const tl = gsap.timeline();
        setGlobeIdle(tl);

        // the whole world breathes...
        tl.to("#globe-float", { y: -12, duration: 3.6, ...idle }, 0);
        // ...and its shadow answers
        tl.to(
          "#globe-shadow",
          {
            scaleX: 0.92,
            opacity: 0.7,
            transformOrigin: "50% 50%",
            duration: 3.6,
            ...idle,
          },
          0
        );

        // clouds drift side-to-side, each at its own pace
        // (relative "+=" values: these <g>s carry static attribute transforms)
        tl.to("#cloud-1", { x: "+=26", duration: 7.5, ...idle }, 0);
        tl.to("#cloud-2", { x: "-=20", duration: 9.5, ...idle }, 0.6);
        tl.to("#cloud-3", { x: "+=16", duration: 6.5, ...idle }, 1.2);
        tl.to("#cloud-4", { x: "-=14", duration: 8.5, ...idle }, 0.3);

        // the plane gently floats along a small arc + banks a touch
        tl.to("#plane", { x: "+=12", y: "-=16", duration: 3.4, ...idle }, 0);
        tl.to(
          "#plane-body",
          {
            rotation: "+=4",
            transformOrigin: "50% 50%",
            duration: 3.4,
            ...idle,
          },
          0
        );
        // its dashed wake slowly streams backwards
        tl.fromTo(
          "#trail",
          { strokeDashoffset: 0 },
          { strokeDashoffset: 68, duration: 4.5, ease: "none", repeat: -1 },
          0
        );

        // hot-air balloon drifts up and away
        tl.to("#balloon", { y: "-=18", x: "+=6", duration: 5.2, ...idle }, 0);

        // tiny people bob as if walking in place
        tl.to(
          ".person",
          {
            y: "-=1.8",
            duration: 0.45,
            stagger: 0.18,
            ...idle,
          },
          0
        );

        return () => {
          setGlobeIdle(null);
        };
      });
    }, svgRef);
    return () => ctx.revert();
  }, []);

  return (
    <svg
      ref={svgRef}
      viewBox="0 0 800 800"
      role="img"
      aria-label="איור של כדור הארץ עם בתים צבעוניים, עצים, אנשים מטיילים, מטוס ועננים"
      className="h-auto w-full"
    >
      <title>הגלובוס של פלנט טורס</title>

      <defs>
        <radialGradient id="ocean-grad" cx="38%" cy="32%" r="80%">
          <stop offset="0%" stopColor="#8edcf5" />
          <stop offset="55%" stopColor="#4fb0e0" />
          <stop offset="100%" stopColor="#2f8fc4" />
        </radialGradient>
        <radialGradient id="sphere-shade" cx="35%" cy="30%" r="75%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.28" />
          <stop offset="45%" stopColor="#ffffff" stopOpacity="0" />
          <stop offset="78%" stopColor="#0b486b" stopOpacity="0" />
          <stop offset="100%" stopColor="#0b486b" stopOpacity="0.26" />
        </radialGradient>
        <radialGradient id="glow-grad" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#f6d999" stopOpacity="0.55" />
          <stop offset="70%" stopColor="#f6d999" stopOpacity="0.14" />
          <stop offset="100%" stopColor="#f6d999" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="shadow-grad" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#16425b" stopOpacity="0.30" />
          <stop offset="70%" stopColor="#16425b" stopOpacity="0.10" />
          <stop offset="100%" stopColor="#16425b" stopOpacity="0" />
        </radialGradient>
        <clipPath id="globe-clip">
          <circle cx="400" cy="400" r="230" />
        </clipPath>
        {/* M3: reveals #journey-trail progressively behind the flying plane.
            pathLength=1000 normalizes the circle so the scrub can map
            strokeDashoffset 1000→0 directly onto flight progress 0→1. */}
        <mask id="trail-mask" maskUnits="userSpaceOnUse">
          <path
            id="trail-reveal"
            d={JOURNEY_D}
            pathLength={1000}
            fill="none"
            stroke="#ffffff"
            strokeWidth="14"
            strokeLinecap="round"
            strokeDasharray="1000"
            strokeDashoffset="1000"
          />
        </mask>
      </defs>

      {/* warm glow behind the planet */}
      <circle id="glow" cx="400" cy="395" r="295" fill="url(#glow-grad)" />

      {/* faint dotted flight orbit — the plane + trail live on this circle */}
      <circle
        id="orbit"
        cx="400"
        cy="400"
        r="300"
        fill="none"
        stroke="#4fb0e0"
        strokeWidth="3"
        strokeLinecap="round"
        strokeDasharray="2 14"
        opacity="0.22"
      />

      {/* soft ground shadow */}
      <ellipse
        id="globe-shadow"
        cx="400"
        cy="678"
        rx="185"
        ry="24"
        fill="url(#shadow-grad)"
      />

      {/* ============ the breathing world ============ */}
      <g id="globe-float">
        <g id="globe-rotor">
          {/* ocean sphere */}
          <circle cx="400" cy="400" r="230" fill="url(#ocean-grad)" />

          {/* continents — stylized, clipped to the sphere */}
          <g clipPath="url(#globe-clip)">
            {/* big western continent */}
            <path
              d="M 262 296 C 292 262 348 254 382 282 C 412 306 410 342 388 368
                 C 412 386 416 424 394 450 C 372 476 332 484 302 468
                 C 272 484 232 472 220 442 C 208 412 220 380 244 366
                 C 226 342 236 318 262 296 Z"
              fill="#6fbf73"
            />
            <circle cx="296" cy="332" r="18" fill="#57a862" />
            <circle cx="322" cy="346" r="12" fill="#57a862" />
            <ellipse cx="330" cy="420" rx="11" ry="7.5" fill="#9adcf0" />

            {/* eastern continent, wrapping past the rim */}
            <path
              d="M 520 296 C 556 272 612 280 646 312 C 676 340 674 390 644 414
                 C 656 438 644 468 614 476 C 584 484 554 468 546 442
                 C 518 438 500 412 506 384 C 486 364 490 318 520 296 Z"
              fill="#6fbf73"
            />
            <circle cx="600" cy="382" r="19" fill="#ecc98b" />
            <circle cx="560" cy="330" r="13" fill="#57a862" />

            {/* southern island */}
            <path
              d="M 348 556 C 366 542 398 544 412 562 C 425 579 416 604 394 611
                 C 371 618 347 606 342 586 C 339 574 341 562 348 556 Z"
              fill="#6fbf73"
            />

            {/* sandy northern cap */}
            <path
              d="M 356 196 C 386 176 442 174 474 196 C 496 212 492 240 466 250
                 C 436 262 388 260 368 244 C 350 230 344 206 356 196 Z"
              fill="#f0d08e"
            />
            <circle cx="404" cy="216" r="9" fill="#e2ba74" />
            <circle cx="443" cy="230" r="6" fill="#e2ba74" />
            <ellipse cx="428" cy="205" rx="7" ry="4.5" fill="#f7e3b3" />

            {/* scattered islands */}
            <circle cx="505" cy="545" r="9" fill="#6fbf73" />
            <ellipse cx="534" cy="522" rx="12" ry="7" fill="#57a862" />
            <circle cx="250" cy="520" r="8" fill="#6fbf73" />

            {/* little waves on the open ocean */}
            <g
              stroke="rgba(255,255,255,0.55)"
              strokeWidth="3"
              strokeLinecap="round"
              fill="none"
            >
              <path d="M 446 545 q 9 7 18 0 q 9 7 18 0" />
              <path d="M 286 512 q 9 7 18 0" />
              <path d="M 496 252 q 9 7 18 0" />
            </g>
          </g>

          {/* ===== the tiny world on the rim ===== */}
          <g id="settlement">
            {/* --- front arc (visible on load) --- */}

            {/* teal cottage with a chimney */}
            <g transform={planted(-58)}>
              <rect x="-11" y="-19" width="22" height="19" rx="2" fill="#1a9aa8" />
              <path d="M -15 -19 L 0 -32 L 15 -19 Z" fill="#f25c3d" />
              <rect x="5" y="-29" width="4.5" height="8" rx="1" fill="#0e7484" />
              <rect x="-3.5" y="-9" width="7" height="9" rx="2" fill="#0e7484" />
              <circle cx="-5.5" cy="-13" r="2.6" fill="#fdf9f0" className="window" />
            </g>

            <MiniTree angle={-45} />

            {/* coral gable house */}
            <g transform={planted(-31)}>
              <rect x="-13" y="-27" width="26" height="27" rx="2" fill="#ff8b6a" />
              <path d="M -17 -27 L 0 -42 L 17 -27 Z" fill="#0e7484" />
              <rect x="-9" y="-21" width="7" height="7" rx="1.5" fill="#fdf9f0" className="window" />
              <rect x="2" y="-21" width="7" height="7" rx="1.5" fill="#fdf9f0" className="window" />
              <rect x="-3.5" y="-10" width="7" height="10" rx="2" fill="#16425b" />
              <circle cx="0" cy="-33" r="2.2" fill="#fdf9f0" className="window" />
            </g>

            <Person angle={-18} shirt="#f25c3d" />

            {/* Eiffel-ish landmark */}
            <g id="landmark" transform={planted(-5)}>
              <path
                d="M 0 -80 C 1.5 -62 3 -48 5 -38 C 8 -22 13 -10 20 0 L 12 0
                   C 8 -8 4 -16 0 -22 C -4 -16 -8 -8 -12 0 L -20 0
                   C -13 -10 -8 -22 -5 -38 C -3 -48 -1.5 -62 0 -80 Z"
                fill="#2e6a8e"
              />
              <rect x="-13" y="-25" width="26" height="4" rx="2" fill="#2e6a8e" />
              <rect x="-7" y="-44" width="14" height="3.5" rx="1.75" fill="#2e6a8e" />
              <circle cx="0" cy="-82" r="2.5" fill="#f25c3d" />
            </g>

            {/* sandy three-story building with an awning */}
            <g transform={planted(9)}>
              <rect x="-11" y="-40" width="22" height="40" rx="2" fill="#f2c879" />
              <rect x="-13" y="-44" width="26" height="6" rx="3" fill="#0e7484" />
              <rect x="-7" y="-36" width="5.5" height="6" rx="1" fill="#fdf9f0" className="window" />
              <rect x="2" y="-36" width="5.5" height="6" rx="1" fill="#fdf9f0" className="window" />
              <rect x="-7" y="-27" width="5.5" height="6" rx="1" fill="#fdf9f0" className="window" />
              <rect x="2" y="-27" width="5.5" height="6" rx="1" fill="#fdf9f0" className="window" />
              <rect x="-7" y="-18" width="5.5" height="6" rx="1" fill="#fdf9f0" className="window" />
              <rect x="2" y="-18" width="5.5" height="6" rx="1" fill="#fdf9f0" className="window" />
              <path d="M -6 -12 L 6 -12 L 8 -8 L -8 -8 Z" fill="#ff7a59" />
              <rect x="-3.5" y="-8" width="7" height="8" rx="2" fill="#0e7484" />
            </g>

            {/* round tree */}
            <g transform={planted(21)}>
              <rect x="-2.5" y="-10" width="5" height="10" rx="1.5" fill="#8a5a3b" />
              <circle cx="0" cy="-21" r="11" fill="#5fae6e" />
              <circle cx="-8" cy="-16" r="6.5" fill="#5fae6e" />
              <circle cx="8" cy="-16" r="6.5" fill="#5fae6e" />
              <circle cx="-3.5" cy="-24" r="3.5" fill="#83c98f" />
            </g>

            <Person angle={30} shirt="#1a9aa8" skin="#a06b4a" flip />

            {/* skinny blue tower with an antenna */}
            <g transform={planted(41)}>
              <path d="M 0 -53 L 0 -61" stroke="#16425b" strokeWidth="2" strokeLinecap="round" />
              <circle cx="0" cy="-63" r="1.8" fill="#f25c3d" />
              <rect x="-8" y="-50" width="16" height="50" rx="2" fill="#3a8fc9" />
              <rect x="-10" y="-53" width="20" height="5" rx="2.5" fill="#f25c3d" />
              <rect x="-3" y="-45" width="6" height="6" rx="1" fill="#fdf9f0" className="window" />
              <rect x="-3" y="-35" width="6" height="6" rx="1" fill="#fdf9f0" className="window" />
              <rect x="-3" y="-25" width="6" height="6" rx="1" fill="#fdf9f0" className="window" />
              <rect x="-3" y="-15" width="6" height="6" rx="1" fill="#fdf9f0" className="window" />
              <rect x="-3" y="-7" width="6" height="7" rx="1.5" fill="#16425b" />
            </g>

            {/* palm tree */}
            <g transform={planted(53)}>
              <path d="M 0 0 C 1.5 -10 2 -20 6 -29" stroke="#8a5a3b" strokeWidth="5" strokeLinecap="round" fill="none" />
              <g stroke="#4e9c5f" strokeWidth="4.5" strokeLinecap="round" fill="none">
                <path d="M 6 -29 C -1 -37 -10 -38 -16 -33" />
                <path d="M 6 -29 C 12 -39 20 -41 27 -36" />
              </g>
              <g stroke="#5fae6e" strokeWidth="4" strokeLinecap="round" fill="none">
                <path d="M 6 -29 C 4 -40 8 -46 14 -48" />
                <path d="M 6 -29 C 0 -33 -6 -30 -9 -25" />
              </g>
              <circle cx="4" cy="-27.5" r="2.2" fill="#8a5a3b" />
              <circle cx="8.5" cy="-26.5" r="2.2" fill="#8a5a3b" />
            </g>

            {/* little yellow hut */}
            <g transform={planted(64)}>
              <rect x="-9" y="-13" width="18" height="13" rx="2" fill="#ffd166" />
              <path d="M -12 -13 L 0 -23 L 12 -13 Z" fill="#f25c3d" />
              <rect x="-2.5" y="-7" width="5" height="7" rx="1.5" fill="#16425b" />
              <circle cx="5" cy="-9" r="2" fill="#fdf9f0" className="window" />
            </g>

            <Person angle={-68} shirt="#eec377" flip />

            {/* --- back arc (revealed when the rotor spins in M3) --- */}
            <MiniHouse angle={100} body="#ff8b6a" roof="#0e7484" />
            <MiniTree angle={122} />
            <MiniHouse angle={150} body="#1a9aa8" roof="#f25c3d" />
            {/* revealed at the New-York leg of the M3 scrub — waves hello */}
            <Person angle={172} shirt="#3a8fc9" id="wave-person" />
            <MiniTree angle={-165} round />
            <MiniHouse angle={-148} body="#f2c879" roof="#2e6a8e" />
            <MiniTree angle={-122} round />
            <MiniHouse angle={-100} body="#ffd166" roof="#1a9aa8" />
          </g>
        </g>

        {/* fixed light: shading does NOT rotate with the rotor */}
        <circle
          cx="400"
          cy="400"
          r="230"
          fill="url(#sphere-shade)"
          pointerEvents="none"
        />
      </g>

      {/* hot-air balloon, peeking over the eastern rim */}
      <g id="balloon" transform="translate(648 322)">
        <g transform="scale(0.9)">
          <path
            d="M 0 -34 C 15 -34 24 -22 24 -10 C 24 2 12 10 6 16 L -6 16
               C -12 10 -24 2 -24 -10 C -24 -22 -15 -34 0 -34 Z"
            fill="#ff7a59"
          />
          <path
            d="M 0 -34 C 6 -34 10 -22 10 -8 C 10 4 5 12 3 16 L -3 16
               C -5 12 -10 4 -10 -8 C -10 -22 -6 -34 0 -34 Z"
            fill="#f6d999"
          />
          <path d="M -6 16 L -4 25 M 6 16 L 4 25" stroke="#16425b" strokeWidth="1.5" />
          <rect x="-6" y="25" width="12" height="9" rx="2" fill="#8a5a3b" />
        </g>
      </g>

      {/* a couple of far-away birds */}
      <g
        stroke="#40657d"
        strokeWidth="2.5"
        strokeLinecap="round"
        fill="none"
        opacity="0.6"
      >
        <path d="M 300 118 q 6 -7 12 0 q 6 -7 12 0" />
        <path d="M 352 142 q 4.5 -5 9 0 q 4.5 -5 9 0" />
      </g>

      {/* puffy clouds at different radii/sizes */}
      <g id="clouds">
        <Cloud id="cloud-1" x={148} y={268} scale={1.05} />
        <Cloud id="cloud-2" x={652} y={205} scale={0.85} />
        <Cloud id="cloud-3" x={636} y={545} scale={0.68} />
        <Cloud id="cloud-4" x={252} y={112} scale={0.58} />
      </g>

      {/* M3 flight geometry: invisible motionPath + the journey wake that
          gets revealed (via #trail-mask) as the plane circles the world */}
      <path id="journey-path" d={JOURNEY_D} fill="none" stroke="none" />
      <path
        id="journey-trail"
        d={JOURNEY_D}
        fill="none"
        stroke="#ffffff"
        strokeWidth="6"
        strokeLinecap="round"
        strokeDasharray="1 16"
        opacity="0.9"
        mask="url(#trail-mask)"
      />

      {/* dashed wake, riding the orbit circle behind the plane */}
      <path
        id="trail"
        d="M 118 503 A 300 300 0 0 1 174 203"
        fill="none"
        stroke="#ffffff"
        strokeWidth="6"
        strokeLinecap="round"
        strokeDasharray="1 16"
        opacity="0.95"
      />

      {/* the friendly plane (outer g = translation only, for M3 motionPath) */}
      <g id="plane">
        <g id="plane-body" transform="translate(207 170) rotate(-40) scale(1.28)">
          {/* tail fin + horizontal stabilizer (behind the fuselage) */}
          <path d="M -29 -5 L -16 -5 L -9 -23 Q -23 -23 -29 -11 Z" fill="#ff7a59" />
          <path d="M -25 4 L -37 13 L -23 10 Z" fill="#f25c3d" />
          {/* fuselage */}
          <path
            d="M -32 -3 C -30 -7 -23 -9 -13 -9 L 13 -9 C 25 -9 32 -5 34.5 0
               C 32 5 25 8 13 8 L -19 8 C -27 8 -32 3 -32 -3 Z"
            fill="#ffffff"
            stroke="#a9cfe6"
            strokeWidth="1.5"
          />
          {/* belly tint */}
          <path d="M -30.5 2 Q 0 6.5 32 2.5 Q 25 8 13 8 L -19 8 Q -28 8 -30.5 2 Z" fill="#dceefb" />
          {/* swept wing */}
          <path d="M -7 -2 L 12 -2 L 2 12 Q -8 12 -11 4 Z" fill="#ff8b6a" />
          {/* windows + cockpit */}
          <circle cx="-1" cy="-4" r="2.4" fill="#4fb0e0" />
          <circle cx="7" cy="-4" r="2.4" fill="#4fb0e0" />
          <path d="M 26 -7.5 Q 32.5 -5.5 34.5 0 L 26 0 Z" fill="#4fb0e0" />
        </g>
      </g>
    </svg>
  );
}
