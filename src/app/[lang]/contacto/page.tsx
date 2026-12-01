import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, MapPin, Phone, Mail } from "lucide-react";
import { isValidLocale, defaultLocale, locales, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/server";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { AnimateOnScroll } from "@/components/common/AnimateOnScroll";
import { ContactForm } from "@/components/sections/ContactForm";

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  const locale: Locale = isValidLocale(lang) ? lang : defaultLocale;
  const dict = getDictionary(locale);
  const c = dict.contact;
  return {
    title: c.seoTitle,
    description: c.seoDesc,
    alternates: {
      canonical: `/${locale}/contacto`,
      languages: { es: "/es/contacto", en: "/en/contacto" },
    },
  };
}

const INFO_ITEMS = [
  { icon: MapPin,  keyLabel: "infoAddress", keyVal: "infoAddressVal" },
  { icon: Phone,   keyLabel: "infoPhone",   keyVal: "infoPhoneVal"   },
  { icon: Mail,    keyLabel: "infoEmail",   keyVal: "infoEmailVal"   },
] as const;

// Huatulco, Oaxaca — OpenStreetMap embed (gratuito, sin API key)
const MAP_URL =
  "https://www.openstreetmap.org/export/embed.html" +
  "?bbox=-96.2015%2C15.7491%2C-96.0615%2C15.7891" +
  "&layer=mapnik" +
  "&marker=15.7691%2C-96.1315";

export default async function ContactoPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const locale: Locale = isValidLocale(lang) ? lang : defaultLocale;
  const dict = getDictionary(locale);
  const c = dict.contact;

  return (
    <>
      <Header />
      <main>
        {/* ── Hero banner ── */}
        <div className="pt-16 md:pt-20 bg-[#1C2B1A]">
          <div
            className="relative flex flex-col items-center justify-center text-center overflow-hidden"
            style={{ minHeight: "clamp(160px, 20vw, 240px)" }}
          >
            {/* Decorative circles */}
            <div className="absolute -left-16 -top-16 w-64 h-64 rounded-full bg-[#6BBF00]/10" />
            <div className="absolute -right-10 -bottom-10 w-48 h-48 rounded-full bg-[#6BBF00]/10" />
            <div className="absolute right-1/4 top-4 w-24 h-24 rounded-full bg-[#6BBF00]/5" />

            <div className="relative z-10 py-12 px-4">
              <h1
                className="font-heading font-extrabold text-white mb-3"
                style={{ fontSize: "clamp(2rem, 4vw, 3rem)" }}
              >
                {c.heroTitle}
              </h1>
              {/* Breadcrumb */}
              <nav className="flex items-center justify-center gap-1.5 text-xs text-white/50">
                <Link href={`/${locale}`} className="hover:text-[#6BBF00] transition-colors">
                  {locale === "es" ? "Inicio" : "Home"}
                </Link>
                <ChevronRight className="w-3 h-3" />
                <span className="text-white/80">{c.heroTitle}</span>
              </nav>
            </div>
          </div>
        </div>

        {/* ── Info cards ── */}
        <div className="bg-[#6BBF00] py-8">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-white/20">
              {INFO_ITEMS.map(({ icon: Icon, keyLabel, keyVal }) => (
                <div key={keyLabel} className="flex flex-col items-center text-center py-6 sm:py-4 px-6 gap-3">
                  <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <p className="font-heading font-bold text-white text-sm">
                      {c[keyLabel as keyof typeof c]}
                    </p>
                    <p className="text-white/80 text-xs mt-0.5">
                      {c[keyVal as keyof typeof c]}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── Map + Form ── */}
        <section className="bg-[#F2F7EE] py-16 lg:py-24">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <AnimateOnScroll variant="fadeUp">
              <div className="bg-white rounded-3xl shadow-sm overflow-hidden grid grid-cols-1 md:grid-cols-2">

                {/* Map */}
                <div className="relative min-h-[340px] md:min-h-0">
                  <iframe
                    title="Ubicación Bahías de Huatulco"
                    src={MAP_URL}
                    width="100%"
                    height="100%"
                    className="absolute inset-0 w-full h-full border-0"
                    loading="lazy"
                    allowFullScreen
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                </div>

                {/* Form */}
                <div className="p-8 lg:p-10">
                  <ContactForm
                    labels={{
                      badge:        c.formBadge,
                      title:        c.formTitle,
                      name:         c.formName,
                      email:        c.formEmail,
                      phone:        c.formPhone,
                      subject:      c.formSubject,
                      message:      c.formMessage,
                      send:         c.formSend,
                      successTitle: c.formSuccessTitle,
                      successDesc:  c.formSuccessDesc,
                      errRequired:  c.errRequired,
                      errEmail:     c.errEmail,
                      errMessageMin: c.errMessageMin,
                    }}
                  />
                </div>
              </div>
            </AnimateOnScroll>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
