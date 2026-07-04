/**
 * Bridge between the Globe's idle loops and the M3 Journey scrub.
 * Globe registers its idle timeline here; Journey pauses it at base pose
 * (pause(0)) while the scrub owns the stage and resumes it on leave-back.
 * Lives outside Globe.tsx so component files keep fast-refresh eligibility.
 */
let idleTimeline: gsap.core.Timeline | null = null;

export function setGlobeIdle(tl: gsap.core.Timeline | null) {
  idleTimeline = tl;
}

export function getGlobeIdle() {
  return idleTimeline;
}
