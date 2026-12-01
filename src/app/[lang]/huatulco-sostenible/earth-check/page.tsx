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
import { EarthCheckCharts, ChartLegend } from "@/components/earthcheck/EarthCheckCharts";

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
  const ec = dict.earthCheck;

  return {
    title: ec.seoTitle,
    description: ec.seoDesc,
    keywords: ["earthcheck", "certificación ambiental", "huatulco sostenible", "turismo sostenible"],
    openGraph: {
      title: ec.seoTitle,
      description: ec.seoDesc,
      type: "website",
      locale: locale === "es" ? "es_MX" : "en_US",
    },
    alternates: {
      canonical: `/${locale}/huatulco-sostenible/earth-check`,
      languages: {
        es: "/es/huatulco-sostenible/earth-check",
        en: "/en/huatulco-sostenible/earth-check",
      },
    },
  };
}

export default async function EarthCheckPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const locale: Locale = isValidLocale(lang) ? lang : defaultLocale;
  const dict = getDictionary(locale);
  const ec = dict.earthCheck;

  return (
    <>
      <Header />
      <main>
        {/* ── Hero / intro ── */}
        <section className="bg-[#F2F7EE] pt-24 md:pt-28 pb-16 overflow-hidden relative">
          {/* Watermark decorativa */}
          <div
            className="pointer-events-none absolute -left-8 bottom-0 select-none font-heading font-extrabold text-[#1C2B1A]/[0.04] leading-none"
            style={{ fontSize: "clamp(5rem, 14vw, 11rem)" }}
            aria-hidden="true"
          >
            thCheck
          </div>

          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            {/* Breadcrumb */}
            <AnimateOnScroll variant="fadeUp">
              <nav className="flex items-center gap-1.5 text-xs text-gray-400 mb-8">
                <Link href={`/${locale}`} className="hover:text-[#6BBF00] transition-colors">
                  {locale === "es" ? "Inicio" : "Home"}
                </Link>
                <ChevronRight className="w-3 h-3" />
                <span className="text-[#6BBF00] font-semibold">{ec.breadcrumb}</span>
                <ChevronRight className="w-3 h-3" />
                <span className="text-gray-600 font-medium">EarthCheck</span>
              </nav>
            </AnimateOnScroll>

            {/* Top block: badge image + title + lead */}
            <div className="grid md:grid-cols-[220px_1fr] gap-8 md:gap-12 items-start mb-12">
              {/* EarthCheck badge */}
              <AnimateOnScroll variant="fadeUp">
                <div className="flex justify-center md:block">
                  <Image
                    src="/certified-earth-check.webp"
                    alt="EarthCheck Master Certified 2023"
                    width={224}
                    height={318}
                    priority
                    className="rounded-2xl shadow-xl w-32 md:w-full h-auto"
                  />
                </div>
              </AnimateOnScroll>

              {/* Title + lead */}
              <AnimateOnScroll variant="fadeUp" delay={0.1}>
                <p className="text-[#6BBF00] text-xs font-bold uppercase tracking-widest mb-2">
                  {ec.breadcrumb}
                </p>
                <h1
                  className="font-heading font-extrabold text-[#1C2B1A] leading-tight mb-5"
                  style={{ fontSize: "clamp(2.2rem, 4vw, 3rem)" }}
                >
                  {ec.title}
                </h1>
                <p className="text-[#1C2B1A] text-lg leading-relaxed font-medium">
                  {ec.lead}
                </p>
              </AnimateOnScroll>
            </div>

            {/* Body paragraphs */}
            <AnimateOnScroll variant="fadeUp" className="space-y-5 text-gray-600 text-base leading-relaxed max-w-3xl">
              <p>{ec.para1}</p>
              <p>{ec.para2}</p>
              <p>{ec.para3}</p>
            </AnimateOnScroll>
          </div>
        </section>

        {/* ── Charts ── */}
        <section className="bg-[#F2F7EE] pb-20 lg:pb-28">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <AnimateOnScroll variant="fadeUp">
              <EarthCheckCharts labels={ec.charts} />
              <ChartLegend labels={ec.charts} />
            </AnimateOnScroll>
          </div>
        </section>

        {/* ── CTA ── */}
        <SocialCTASection dict={dict} locale={locale} />
      </main>
      <Footer />
    </>
  );
}
