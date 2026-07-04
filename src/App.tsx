import Hero from "./components/Hero";
import Journey from "./components/sections/Journey";
import Destinations from "./components/sections/Destinations";
import WhyUs from "./components/sections/WhyUs";
import Testimonials from "./components/sections/Testimonials";
import LeadForm from "./components/sections/LeadForm";
import Footer from "./components/sections/Footer";
import WhatsAppButton from "./components/WhatsAppButton";
import { useSmoothScroll } from "./hooks/useSmoothScroll";

export default function App() {
  // Lenis + GSAP ScrollTrigger foundation (M3 scrub scenes plug into this)
  useSmoothScroll();

  return (
    <>
      {/* skip link — jumps keyboard/AT users past the ~500vh pinned scrub.
          Moves focus manually because Lenis intercepts anchor clicks. */}
      <a
        href="#destinations"
        onClick={() =>
          document
            .getElementById("destinations")
            ?.focus({ preventScroll: true })
        }
        className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-ink focus:px-6 focus:py-3 focus:font-heading focus:font-bold focus:text-cream focus:shadow-xl focus:outline-2 focus:outline-offset-2 focus:outline-ocean"
      >
        דלגו לתוכן הראשי
      </a>
      <main>
        {/* M3: the Journey pins the hero itself — the same globe becomes
            the scrub stage, so takeoff is seamless (no second instance) */}
        <Journey>
          <Hero />
        </Journey>
        <Destinations />
        <WhyUs />
        <Testimonials />
        <LeadForm />
      </main>
      <Footer />
      <WhatsAppButton />
    </>
  );
}
