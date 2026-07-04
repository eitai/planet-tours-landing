import { useEffect, useRef, useState } from "react";
import { WHATSAPP_URL } from "../../lib/site";
import { useReveal } from "../../hooks/useReveal";

/**
 * M4 — טופס ליד (#lead-form): the page's conversion goal.
 *
 * Fields: full name / Israeli mobile phone / requested destination /
 * approximate timing. Client-side validation with friendly Hebrew errors,
 * simulated submit (900ms) → success state with a WhatsApp handoff that
 * uses the exact same wa.me placeholder as the floating FAB.
 */

const DESTINATION_OPTIONS = [
  "יוון",
  "איטליה",
  "תאילנד",
  "ניו־יורק",
  "פראג",
  "דובאי",
  "אחר / עוד מתלבטים",
];

const TIMING_OPTIONS = ["הקיץ הקרוב", "תקופת החגים", "החורף", "גמיש — נחליט יחד"];

type FieldName = "name" | "phone" | "dest" | "timing";
type Errors = Partial<Record<FieldName, string>>;
type Status = "idle" | "sending" | "success";

/** 05X-XXXXXXX (also +972 / 972 prefixes, spaces and dashes tolerated). */
function isValidIsraeliMobile(raw: string): boolean {
  let digits = raw.replace(/[\s\-().]/g, "");
  if (digits.startsWith("+972")) digits = "0" + digits.slice(4);
  else if (digits.startsWith("972")) digits = "0" + digits.slice(3);
  return /^05\d{8}$/.test(digits);
}

const inputBase =
  "w-full rounded-xl border bg-white px-4 py-3 text-ink outline-none transition placeholder:text-ink-soft/45 focus:ring-2 motion-reduce:transition-none";
const inputOk = "border-ink/15 focus:border-ocean focus:ring-ocean/25";
const inputBad = "border-coral-deep/60 ring-2 ring-coral/15 focus:ring-coral/25";

function FieldError({ id, children }: { id: string; children: string }) {
  return (
    <p id={id} className="mt-1.5 flex items-start gap-1.5 text-sm text-coral-deep">
      <svg
        viewBox="0 0 24 24"
        className="mt-0.5 h-4 w-4 shrink-0 fill-current"
        aria-hidden="true"
      >
        <path d="M12 2a10 10 0 100 20 10 10 0 000-20zm-1 5h2v7h-2V7zm0 9h2v2h-2v-2z" />
      </svg>
      {children}
    </p>
  );
}

export default function LeadForm() {
  const sectionRef = useRef<HTMLElement>(null);
  const timerRef = useRef<number | null>(null);
  const fieldRefs = useRef<
    Partial<Record<FieldName, HTMLInputElement | HTMLSelectElement | null>>
  >({});

  const [values, setValues] = useState({
    name: "",
    phone: "",
    dest: "",
    timing: "",
  });
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<Status>("idle");

  useReveal(sectionRef, "[data-reveal]", { start: "top 80%" });

  // never leave the fake-send timer running after unmount
  useEffect(
    () => () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    },
    []
  );

  const setField = (field: FieldName, value: string) => {
    setValues((v) => ({ ...v, [field]: value }));
    // typing/choosing clears that field's error right away
    setErrors((e) => (e[field] ? { ...e, [field]: undefined } : e));
  };

  const validate = (): Errors => {
    const errs: Errors = {};
    if (values.name.trim().length < 2) {
      errs.name = "רק שנדע איך לפנות אליכם — שם של שתי אותיות לפחות";
    }
    if (!isValidIsraeliMobile(values.phone)) {
      errs.phone = "המספר לא נראה כמו נייד ישראלי — נסו בפורמט 050-1234567";
    }
    if (!values.dest) {
      errs.dest = "לאן חולמים לטוס? בחרו יעד (או ׳אחר׳)";
    }
    if (!values.timing) {
      errs.timing = "בחרו מועד משוער — גם ׳גמיש׳ זו תשובה מצוינת";
    }
    return errs;
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (status !== "idle") return;

    const errs = validate();
    setErrors(errs);
    const firstBad = (Object.keys(errs) as FieldName[]).find((k) => errs[k]);
    if (firstBad) {
      fieldRefs.current[firstBad]?.focus();
      return;
    }

    setStatus("sending");
    // TODO: POST to serverless endpoint (Vercel Function + Resend)
    // await fetch("/api/lead", { method: "POST", body: JSON.stringify(values) })
    timerRef.current = window.setTimeout(() => setStatus("success"), 900);
  };

  return (
    <section
      ref={sectionRef}
      id="lead-form"
      className="bg-ocean-deep py-28 text-cream"
    >
      <div className="mx-auto max-w-3xl px-6">
        <div
          data-reveal
          className="relative rounded-[2rem] bg-cream p-7 text-ink shadow-2xl shadow-ink/40 sm:p-12"
        >
          {/* warm "boarding-pass" dashed frame */}
          <div
            className="pointer-events-none absolute inset-3 rounded-[1.6rem] border-2 border-dashed border-sand-deep/60"
            aria-hidden="true"
          />

          <div className="relative">
            {status === "success" ? (
              <div role="status" className="py-6 text-center">
                <span
                  className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-leaf/15 text-3xl"
                  aria-hidden="true"
                >
                  ✈️
                </span>
                <h2 className="mt-6 font-heading text-2xl font-bold md:text-3xl">
                  קיבלנו! נחזור אליכם תוך שעות ספורות ✈️
                </h2>
                <p className="mt-3 text-ink-soft">
                  בינתיים אפשר להתחיל לחלום — ואם בא לכם לזרז את העניינים:
                </p>
                <a
                  href={WHATSAPP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-8 inline-flex items-center gap-2.5 rounded-full bg-whatsapp px-7 py-3.5 font-heading font-bold text-white shadow-lg shadow-whatsapp/30 transition hover:brightness-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-whatsapp"
                >
                  <svg
                    viewBox="0 0 24 24"
                    className="h-5 w-5 fill-current"
                    aria-hidden="true"
                  >
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                  </svg>
                  או דברו איתנו עכשיו בוואטסאפ
                </a>
              </div>
            ) : (
              <>
                <div className="text-center">
                  <h2 className="font-heading text-3xl font-bold md:text-4xl">
                    מוכנים לצאת לדרך?
                  </h2>
                  <p className="mx-auto mt-3 max-w-md text-ink-soft">
                    משאירים פרטים — ותוך שעות ספורות חוזרים אליכם עם הצעה
                    שתפורה בדיוק לכם.
                  </p>
                </div>

                <form
                  onSubmit={onSubmit}
                  noValidate
                  className="mt-9 grid gap-5 sm:grid-cols-2"
                >
                  <div>
                    <label
                      htmlFor="lead-name"
                      className="mb-1.5 block text-sm font-medium"
                    >
                      שם מלא
                    </label>
                    <input
                      id="lead-name"
                      ref={(el) => {
                        fieldRefs.current.name = el;
                      }}
                      type="text"
                      autoComplete="name"
                      placeholder="ישראל ישראלי"
                      value={values.name}
                      onChange={(e) => setField("name", e.target.value)}
                      aria-invalid={!!errors.name}
                      aria-describedby={errors.name ? "lead-name-error" : undefined}
                      className={`${inputBase} ${errors.name ? inputBad : inputOk}`}
                    />
                    {errors.name && (
                      <FieldError id="lead-name-error">{errors.name}</FieldError>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="lead-phone"
                      className="mb-1.5 block text-sm font-medium"
                    >
                      טלפון נייד
                    </label>
                    <input
                      id="lead-phone"
                      ref={(el) => {
                        fieldRefs.current.phone = el;
                      }}
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel"
                      dir="ltr"
                      placeholder="050-1234567"
                      value={values.phone}
                      onChange={(e) => setField("phone", e.target.value)}
                      aria-invalid={!!errors.phone}
                      aria-describedby={
                        errors.phone ? "lead-phone-error" : undefined
                      }
                      className={`${inputBase} text-right sm:text-left ${
                        errors.phone ? inputBad : inputOk
                      }`}
                    />
                    {errors.phone && (
                      <FieldError id="lead-phone-error">{errors.phone}</FieldError>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="lead-dest"
                      className="mb-1.5 block text-sm font-medium"
                    >
                      יעד מבוקש
                    </label>
                    <select
                      id="lead-dest"
                      ref={(el) => {
                        fieldRefs.current.dest = el;
                      }}
                      value={values.dest}
                      onChange={(e) => setField("dest", e.target.value)}
                      aria-invalid={!!errors.dest}
                      aria-describedby={errors.dest ? "lead-dest-error" : undefined}
                      className={`${inputBase} appearance-auto ${
                        values.dest ? "" : "text-ink-soft"
                      } ${errors.dest ? inputBad : inputOk}`}
                    >
                      <option value="" disabled>
                        לאן טסים?
                      </option>
                      {DESTINATION_OPTIONS.map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                    {errors.dest && (
                      <FieldError id="lead-dest-error">{errors.dest}</FieldError>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="lead-timing"
                      className="mb-1.5 block text-sm font-medium"
                    >
                      מועד משוער
                    </label>
                    <select
                      id="lead-timing"
                      ref={(el) => {
                        fieldRefs.current.timing = el;
                      }}
                      value={values.timing}
                      onChange={(e) => setField("timing", e.target.value)}
                      aria-invalid={!!errors.timing}
                      aria-describedby={
                        errors.timing ? "lead-timing-error" : undefined
                      }
                      className={`${inputBase} appearance-auto ${
                        values.timing ? "" : "text-ink-soft"
                      } ${errors.timing ? inputBad : inputOk}`}
                    >
                      <option value="" disabled>
                        מתי בערך?
                      </option>
                      {TIMING_OPTIONS.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                    {errors.timing && (
                      <FieldError id="lead-timing-error">
                        {errors.timing}
                      </FieldError>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={status === "sending"}
                    className="mt-1 w-full rounded-full bg-coral py-4 font-heading text-lg font-bold text-white shadow-lg shadow-coral/30 transition hover:bg-coral-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-coral-deep disabled:cursor-not-allowed disabled:opacity-70 sm:col-span-2"
                  >
                    {status === "sending" ? "שולחים…" : "שלחו לי הצעה ✈️"}
                  </button>

                  <p className="text-center text-xs text-ink-soft/70 sm:col-span-2">
                    בלי ספאם, בלי התחייבות — רק הצעה אחת שווה.
                  </p>
                </form>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
