import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { isValidLocale, defaultLocale, locales, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/server";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { SocialCTASection } from "@/components/sections/SocialCTASection";
import { AnimateOnScroll } from "@/components/common/AnimateOnScroll";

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
  const cu = dict.codigoUsos;

  return {
    title: cu.seoTitle,
    description: cu.seoDesc,
    keywords: ["código usos costumbres", "sostenibilidad", "huatulco", "compromiso social", "turismo responsable"],
    openGraph: {
      title: cu.seoTitle,
      description: cu.seoDesc,
      type: "website",
      locale: locale === "es" ? "es_MX" : "en_US",
    },
    alternates: {
      canonical: `/${locale}/huatulco-sostenible/codigo-de-usos-y-costumbres`,
      languages: {
        es: "/es/huatulco-sostenible/codigo-de-usos-y-costumbres",
        en: "/en/huatulco-sostenible/codigo-de-usos-y-costumbres",
      },
    },
  };
}


export default async function CodigoUsosCostumbresPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const locale: Locale = isValidLocale(lang) ? lang : defaultLocale;
  const dict = getDictionary(locale);
  const cu = dict.codigoUsos;

  return (
    <>
      <Header />
      <main>
        <section className="bg-[#F2F7EE] min-h-[80vh] pt-16 md:pt-20 overflow-hidden relative">
          {/* Watermark mascota — contorno circular left */}
          <div
            className="pointer-events-none absolute -left-10 top-24 select-none opacity-[0.045]"
            aria-hidden="true"
          >
            <svg viewBox="0 0 300 400" width="260" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="150" cy="140" r="110" stroke="#1C2B1A" strokeWidth="2.5" />
              <ellipse cx="150" cy="140" rx="60" ry="80" stroke="#1C2B1A" strokeWidth="2" />
              <circle cx="110" cy="100" r="20" stroke="#1C2B1A" strokeWidth="1.5" fill="none" />
              <circle cx="190" cy="100" r="20" stroke="#1C2B1A" strokeWidth="1.5" fill="none" />
              <path d="M120 180 Q150 200 180 180" stroke="#1C2B1A" strokeWidth="2" fill="none" />
              <line x1="150" y1="220" x2="150" y2="340" stroke="#1C2B1A" strokeWidth="2" />
              <path d="M150 260 L110 310 M150 260 L190 310" stroke="#1C2B1A" strokeWidth="2" />
              <path d="M150 300 L120 350 M150 300 L180 350" stroke="#1C2B1A" strokeWidth="2" />
            </svg>
          </div>

          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

            {/* Breadcrumb */}
            <nav className="flex items-center gap-1.5 text-xs text-gray-400 mb-10">
              <Link href={`/${locale}`} className="hover:text-[#6BBF00] transition-colors">
                {locale === "es" ? "Inicio" : "Home"}
              </Link>
              <ChevronRight className="w-3 h-3" />
              <Link
                href={`/${locale}/huatulco-sostenible/earth-check`}
                className="hover:text-[#6BBF00] transition-colors"
              >
                {cu.breadcrumb}
              </Link>
              <ChevronRight className="w-3 h-3" />
              <span className="text-gray-600 font-medium">{cu.title}</span>
            </nav>

            {/* Logo centrado */}
            <AnimateOnScroll variant="fadeUp" className="text-center mb-12">
              <div className="relative w-48 h-48 mx-auto">
                <Image
                  src="/assets/codigo-usos.svg"
                  alt={cu.title}
                  fill
                  className="object-contain"
                  sizes="192px"
                  priority
                />
              </div>
              <p className="text-[#2986B8] font-semibold text-sm mt-3 whitespace-pre-line leading-snug">
                {cu.logoCaption}
              </p>
            </AnimateOnScroll>

            {/* Badge + título + subtítulo */}
            <AnimateOnScroll variant="fadeUp" className="mb-8">
              <p className="text-[#6BBF00] text-xs font-bold uppercase tracking-widest mb-2">
                {cu.breadcrumb}
              </p>
              <h1
                className="font-heading font-extrabold text-[#1C2B1A] leading-tight mb-2"
                style={{ fontSize: "clamp(1.8rem, 3.5vw, 2.6rem)" }}
              >
                {cu.title}
              </h1>
              <p
                className="font-heading font-bold text-[#6BBF00]"
                style={{ fontSize: "clamp(1rem, 2vw, 1.25rem)" }}
              >
                {cu.subtitle}
              </p>
            </AnimateOnScroll>

            {/* Lead (bold) */}
            <AnimateOnScroll variant="fadeUp" className="mb-8">
              <p
                className="font-heading font-bold text-[#1C2B1A] leading-snug"
                style={{ fontSize: "clamp(1rem, 2vw, 1.15rem)" }}
              >
                {cu.lead}
              </p>
            </AnimateOnScroll>

            {/* Párrafos */}
            <AnimateOnScroll variant="fadeUp" className="space-y-5 text-gray-600 text-base leading-relaxed">
              <p>{cu.para1}</p>
              <p>{cu.para2}</p>
            </AnimateOnScroll>

          </div>
        </section>

        {/* ── Iconos Código de Usos ── */}
        <section className="bg-[#F2F7EE] py-16 border-t border-green-100">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 sm:grid-cols-3 md:grid-cols-4 gap-y-16 gap-x-10">
              {(dict.ticker.items as string[]).map((label, i) => {
                const num = String(i + 1).padStart(2, "0");
                return (
                  <div key={i} className="flex flex-col items-center text-center gap-1 group">
                    <div className="relative w-64 h-64 sm:w-32 sm:h-32 shrink-0 transition-transform duration-300 group-hover:scale-110">
                      <Image
                        src={`/assets/webp/usos-${num}.webp`}
                        alt={label}
                        fill
                        className="object-contain"
                        sizes="(max-width: 640px) 256px, 128px"
                      />
                    </div>
                    <p className="font-heading font-extrabold text-[#1C2B1A] leading-tight text-3xl sm:text-sm">
                      {label}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <SocialCTASection dict={dict} locale={locale} />
      </main>
      <Footer />
    </>
  );
}
