/**
 * M4 — compact footer: brand, fake contact line, tiny anchor nav and a
 * portfolio disclaimer. All details are fictional by design.
 */

const NAV = [
  { href: "#destinations", label: "יעדים חמים" },
  { href: "#why-us", label: "למה אנחנו" },
  { href: "#testimonials", label: "ממליצים" },
  { href: "#lead-form", label: "השאירו פרטים" },
];

export default function Footer() {
  return (
    <footer className="bg-ink py-12 text-cream/80">
      <div className="mx-auto max-w-6xl px-6">
        <div className="flex flex-col items-center gap-7 text-center md:flex-row md:justify-between md:text-start">
          <div>
            <p className="font-heading text-xl font-bold text-cream">
              פלנט טורס ✈️
            </p>
            <p className="mt-1 text-sm">כל העולם במרחק גלילה</p>
          </div>

          <nav aria-label="ניווט תחתון">
            <ul className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm">
              {NAV.map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    className="transition-colors hover:text-cream focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cream"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <p className="text-sm">
            <span dir="ltr">03-1234567</span> · hello@planet-tours.co.il
          </p>
        </div>

        <div className="mt-9 border-t border-cream/15 pt-6 text-center text-xs text-cream/55">
          <p>
            © {new Date().getFullYear()} פלנט טורס · אתר תדמית — פרויקט
            פורטפוליו. כל הפרטים, המחירים וההמלצות בדיוניים ·{" "}
            <a
              href="https://www.enmstudio.co.il/?utm_source=planet-tours-demo&utm_medium=footer-credit"
              target="_blank"
              rel="noopener"
              className="text-cream/85 underline decoration-cream/30 underline-offset-4 transition-colors hover:text-cream focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cream"
            >
              נבנה על ידי E&M Studio
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
