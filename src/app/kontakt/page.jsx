import Link from "next/link";
import ContactForm from "@/components/ContactForm";
import { organizationFacts } from "@/lib/business";
import {
  Mail,
  MapPin,
  Phone,
  Clock,
  MessageCircle,
  Building2,
  KeyRound,
  ShieldCheck,
} from "lucide-react";

const TOPICS = [
  { value: "allgemein", label: "Allgemeine Frage", hint: "Alles rund um Ihren Urlaub", icon: MessageCircle },
  { value: "aufenthalt", label: "Bestehende Buchung", hint: "Mit Ihrer Buchungsnummer", icon: KeyRound },
  { value: "vermieten", label: "Unterkunft vermieten", hint: "Für Eigentümer", icon: Building2 },
];

const INPUT_CLASS =
  "h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-[#c99a43] focus:bg-white focus:ring-4 focus:ring-[#c99a43]/10";

const DESCRIPTION =
  "Kontakt zu Urlaub Gosch in Schönberg (Holstein): Fragen zu Ihrem Ostsee-Urlaub, zu einer bestehenden Buchung oder zur Vermietung Ihrer Ferienunterkunft.";

export const metadata = {
  title: "Kontakt | Urlaub Gosch",
  description: DESCRIPTION,
  alternates: { canonical: "/kontakt" },
  openGraph: {
    title: "Kontakt | Urlaub Gosch",
    description: DESCRIPTION,
    url: "/kontakt",
    siteName: "Urlaub Gosch",
    locale: "de_DE",
    type: "website",
    images: [{ url: "/hero/hero.jpeg", width: 1536, height: 1024, alt: "Ferienhaus an der Ostsee in der Probstei" }],
  },
  twitter: { card: "summary_large_image", title: "Kontakt | Urlaub Gosch", description: DESCRIPTION, images: ["/hero/hero.jpeg"] },
};

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://www.urlaub-gosch.de").trim().replace(/\/+$/, "");

const contactJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "ContactPage",
      "@id": `${SITE_URL}/kontakt#webpage`,
      url: `${SITE_URL}/kontakt`,
      name: "Kontakt",
      description: DESCRIPTION,
      inLanguage: "de-DE",
      about: { "@id": `${SITE_URL}/#organization` },
      isPartOf: { "@id": `${SITE_URL}/#website` },
    },
    organizationFacts(SITE_URL),
  ],
};

export default async function ContactPage({ searchParams }) {
  // Optional prefill from links such as /kontakt?anliegen=vermieten
  const params = (await searchParams) || {};
  const requested = typeof params.anliegen === "string" ? params.anliegen : "";
  const topic = TOPICS.some((item) => item.value === requested) ? requested : "allgemein";

  return (
    <main className="min-h-screen bg-[#f6f8fb] px-4 pb-20 pt-28 text-slate-950 sm:px-6 lg:px-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(contactJsonLd).replace(/</g, "\\u003c") }} />
      <div className="mx-auto max-w-6xl">
        {/* Intro */}
        <section className="mb-10">
          <Link
            href="/"
            className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-slate-950"
          >
            <span className="text-lg">‹</span>
            Zurück zur Startseite
          </Link>

          <div className="max-w-3xl">
            <p className="mb-4 text-sm font-semibold uppercase tracking-[0.22em] text-[#b9893f]">
              Kontakt
            </p>

            <h1 className="text-[clamp(2.6rem,7vw,5.8rem)] font-semibold leading-[0.95] tracking-[-0.07em] text-slate-950">
              Wir sind gerne
              <span className="block font-serif font-normal italic text-[#c99a43]">
                für Sie da.
              </span>
            </h1>

            <p className="mt-6 max-w-2xl text-base leading-8 text-slate-600 sm:text-lg">
              Sie haben eine allgemeine Frage, eine bestehende Buchung oder
              möchten Ihre eigene Ferienunterkunft über Urlaub Gosch vermieten?
              Schreiben Sie uns – wir melden uns schnellstmöglich zurück.
              Buchungs- und Informationsanfragen stellen Sie direkt auf der
              Seite der jeweiligen{" "}
              <Link href="/angebote" className="font-semibold text-slate-950 underline underline-offset-4">
                Unterkunft
              </Link>
              .
            </p>
          </div>
        </section>

        {/* Main */}
        <section className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
          {/* Form */}
          <div className="rounded-[2rem] border border-slate-200 bg-white p-5 shadow-[0_22px_70px_rgba(15,23,42,0.06)] sm:p-7 lg:p-8">
            <div className="mb-8 flex items-start justify-between gap-5">
              <div>
                <h2 className="text-2xl font-semibold tracking-[-0.04em] text-slate-950">
                  Nachricht senden
                </h2>

                <p className="mt-2 max-w-xl text-sm leading-6 text-slate-500">
                  Wählen Sie Ihr Anliegen – wir fragen nur nach den Angaben,
                  die wir dafür wirklich brauchen.
                </p>
              </div>

              <div className="hidden h-12 w-12 place-items-center rounded-full bg-[#f4d59d] text-[#07131f] sm:grid">
                <Mail className="h-5 w-5" />
              </div>
            </div>

            <ContactForm>
              <div className="contact-fields grid min-w-0 gap-5">
                {/* Anliegen: decides which extra details are asked for */}
                <fieldset className="min-w-0">
                  <legend className="mb-3 text-sm font-semibold text-slate-700">
                    Worum geht es?
                  </legend>

                  <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                    {TOPICS.map(({ value, label, hint, icon: Icon }) => (
                      <label key={value} className="block min-w-0 cursor-pointer">
                        <input
                          type="radio"
                          name="topic"
                          value={value}
                          defaultChecked={value === topic}
                          className="peer sr-only"
                        />
                        <span className="flex h-full items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-3.5 py-3 transition hover:border-[#dec38e] peer-checked:border-[#c99a43] peer-checked:bg-[#fff7e7] peer-checked:shadow-[0_10px_30px_rgba(185,137,63,0.12)] peer-focus-visible:ring-4 peer-focus-visible:ring-[#c99a43]/20">
                          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white text-[#9a6b25] ring-1 ring-[#ead7b4]">
                            <Icon className="h-4 w-4" />
                          </span>
                          <span className="min-w-0">
                            <span className="block text-sm font-semibold leading-5 text-slate-900">
                              {label}
                            </span>
                            <span className="block text-xs leading-5 text-slate-500">
                              {hint}
                            </span>
                          </span>
                        </span>
                      </label>
                    ))}
                  </div>
                </fieldset>

                <div className="grid gap-5 sm:grid-cols-2">
                  <Field
                    label="Name"
                    name="name"
                    maxLength={200}
                    autoComplete="name"
                    placeholder="Ihr vollständiger Name"
                    required
                  />

                  <Field
                    label="E-Mail"
                    name="email"
                    maxLength={254}
                    autoComplete="email"
                    type="email"
                    placeholder="name@example.de"
                    required
                  />
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <Field
                    label="Telefon"
                    name="phone"
                    maxLength={50}
                    autoComplete="tel"
                    type="tel"
                    placeholder="Für Rückfragen"
                  />

                  <fieldset className="min-w-0">
                    <legend className="mb-2 block text-sm font-semibold text-slate-700">
                      Rückmeldung bevorzugt per
                    </legend>
                    <div className="grid h-12 grid-cols-2 gap-1 rounded-2xl border border-slate-200 bg-slate-50 p-1">
                      {[
                        ["email", "E-Mail", Mail],
                        ["phone", "Rückruf", Phone],
                      ].map(([value, label, Icon]) => (
                        <label key={value} className="min-w-0 cursor-pointer">
                          <input
                            type="radio"
                            name="contactPreference"
                            value={value}
                            defaultChecked={value === "email"}
                            className="peer sr-only"
                          />
                          <span className="flex h-full items-center justify-center gap-2 rounded-xl text-sm font-semibold text-slate-500 transition peer-checked:bg-white peer-checked:text-slate-950 peer-checked:shadow-sm peer-focus-visible:ring-2 peer-focus-visible:ring-[#c99a43]/40">
                            <Icon className="h-4 w-4" />
                            {label}
                          </span>
                        </label>
                      ))}
                    </div>
                  </fieldset>
                </div>

                {/* Bestehende Buchung */}
                <div data-topics="aufenthalt" className="contact-topic-section grid gap-5 sm:grid-cols-2">
                  <Field
                    label="Buchungsnummer"
                    name="bookingRef"
                    maxLength={100}
                    placeholder="z. B. BA-00012-0112"
                  />
                  <Field
                    label="Unterkunft"
                    name="bookingProperty"
                    maxLength={200}
                    placeholder="Name der Unterkunft"
                  />
                </div>

                {/* Vermieter-Interessent */}
                <div data-topics="vermieten" className="contact-topic-section grid gap-5 sm:grid-cols-2">
                  <Field
                    label="Ort der Unterkunft"
                    name="landlordLocation"
                    maxLength={150}
                    placeholder="z. B. Schönberg, Laboe …"
                  />
                  <div className="min-w-0">
                    <label htmlFor="landlordType" className="mb-2 block text-sm font-semibold text-slate-700">
                      Art der Unterkunft
                      <span className="ml-1 font-normal text-slate-400">optional</span>
                    </label>
                    <select
                      id="landlordType"
                      name="landlordType"
                      defaultValue=""
                      className={INPUT_CLASS}
                    >
                      <option value="">Bitte wählen</option>
                      <option value="ferienwohnung">Ferienwohnung</option>
                      <option value="ferienhaus">Ferienhaus</option>
                      <option value="mehrere">Mehrere Unterkünfte</option>
                    </select>
                  </div>
                </div>

                <Field
                  label="Betreff"
                  name="customSubject"
                  maxLength={150}
                  placeholder="Kurz in einem Satz"
                />

                <div>
                  <label
                    htmlFor="message"
                    className="mb-2 block text-sm font-semibold text-slate-700"
                  >
                    Nachricht
                  </label>

                  <textarea
                    id="message"
                    name="message"
                    maxLength={5000}
                    rows={7}
                    required
                    placeholder="Wie können wir Ihnen helfen?"
                    className="w-full resize-none rounded-3xl border border-slate-200 bg-slate-50 px-4 py-4 text-sm leading-6 text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-[#c99a43] focus:bg-white focus:ring-4 focus:ring-[#c99a43]/10"
                  />
                </div>

                <label className="flex gap-3 rounded-3xl bg-slate-50 p-4 text-sm leading-6 text-slate-600">
                  <input
                    type="checkbox"
                    name="privacyAccepted"
                    required
                    className="mt-1 h-4 w-4 shrink-0 rounded border-slate-300 accent-[#07131f]"
                  />

                  <span>
                    Ich habe die{" "}
                    <Link
                      href="/datenschutz"
                      className="font-semibold text-slate-950 underline underline-offset-4"
                    >
                      Datenschutzerklärung
                    </Link>{" "}
                    zur Kenntnis genommen. Meine Angaben werden nur zur
                    Bearbeitung der Anfrage verwendet.
                  </span>
                </label>
              </div>
            </ContactForm>
          </div>

          {/* Sidebar */}
          <aside className="space-y-5">
            <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-[0_22px_70px_rgba(15,23,42,0.06)]">
              <h2 className="text-xl font-semibold tracking-[-0.03em]">
                Kontakt
              </h2>

              <div className="mt-6 space-y-4">
                <ContactRow
                  icon={Mail}
                  label="E-Mail"
                  value="info@urlaub-gosch.de"
                  href="mailto:info@urlaub-gosch.de"
                />

                <ContactRow
                  icon={Phone}
                  label="Telefon"
                  value="04344 / 414415"
                  href="tel:+494344414415"
                />

                <ContactRow
                  icon={MapPin}
                  label="Region"
                  value="Ostsee · Probstei & Hohwachter Bucht"
                />

                <ContactRow
                  icon={Clock}
                  label="Antwortzeit"
                  value="Meist innerhalb von 24 Stunden"
                />
              </div>
            </div>

            <div className="rounded-[2rem] bg-[#07131f] p-6 text-white shadow-[0_22px_70px_rgba(15,23,42,0.12)]">
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-white/40">
                Ihre Anfrage
              </p>

              <h3 className="mt-4 text-2xl font-semibold tracking-[-0.04em]">
                Schnell und unkompliziert
              </h3>

              <div className="mt-5 space-y-4 text-sm text-white/70">
                <InfoLine
                  icon={MessageCircle}
                  text="Beschreiben Sie kurz Ihr Anliegen"
                />

                <InfoLine
                  icon={Building2}
                  text="Vermieter wählen den Interessenten-Haken"
                />

                <InfoLine
                  icon={ShieldCheck}
                  text="Ihre Angaben werden vertraulich behandelt"
                />
              </div>
            </div>

            <div className="rounded-[2rem] border border-[#ead7b4] bg-[#fffaf1] p-6">
              <div className="grid h-11 w-11 place-items-center rounded-full bg-[#f4d59d] text-[#07131f]">
                <Building2 className="h-5 w-5" />
              </div>

              <h3 className="mt-5 text-xl font-semibold tracking-[-0.03em] text-slate-950">
                Eigentümer einer Unterkunft?
              </h3>

              <p className="mt-2 text-sm leading-6 text-slate-600">
                Wir beraten Sie gerne unverbindlich zu einer möglichen
                Zusammenarbeit und der Vermietung über Urlaub Gosch.
              </p>
            </div>
          </aside>
        </section>
      </div>
    </main>
  );
}

function Field({
  label,
  name,
  id = name,
  type = "text",
  placeholder,
  required = false,
  hideOptional = false,
  maxLength,
  autoComplete,
  defaultValue,
  min,
  max,
  inputMode,
}) {
  return (
    <div className="min-w-0">
      <label
        htmlFor={id}
        className="mb-2 block text-sm font-semibold text-slate-700"
      >
        {label}

        {!required && !hideOptional && (
          <span className="ml-1 font-normal text-slate-400">optional</span>
        )}
      </label>

      <input
        id={id}
        name={name}
        type={type}
        placeholder={placeholder}
        required={required}
        maxLength={maxLength}
        autoComplete={autoComplete}
        defaultValue={defaultValue || undefined}
        min={min}
        max={max}
        inputMode={inputMode}
        className={INPUT_CLASS}
      />
    </div>
  );
}

function ContactRow({ icon: Icon, label, value, href }) {
  const content = (
    <div className="flex gap-4">
      <div className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-slate-100 text-slate-700">
        <Icon className="h-5 w-5" />
      </div>

      <div className="min-w-0">
        <p className="text-sm font-semibold text-slate-950">{label}</p>
        <p className="truncate text-sm text-slate-500">{value}</p>
      </div>
    </div>
  );

  if (href) {
    return (
      <a href={href} className="block transition hover:opacity-75">
        {content}
      </a>
    );
  }

  return content;
}

function InfoLine({ icon: Icon, text }) {
  return (
    <div className="flex items-center gap-3">
      <div className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white/10 text-[#f4d59d]">
        <Icon className="h-4 w-4" />
      </div>

      <span>{text}</span>
    </div>
  );
}
