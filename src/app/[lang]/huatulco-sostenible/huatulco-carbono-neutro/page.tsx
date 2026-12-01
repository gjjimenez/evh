import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { isValidLocale, defaultLocale, locales, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/server";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { SocialCTASection } from "@/components/sections/SocialCTASection";
import { AnimateOnScroll, StaggerChildren } from "@/components/common/AnimateOnScroll";
import { StaggerItem } from "@/components/motion/StaggerItem";
import { CarbonCounter } from "@/components/carboneutro/CarbonCounter";
import { AportacionSearch } from "@/components/carboneutro/AportacionSearch";
import { AportacionesChart } from "@/components/carboneutro/AportacionesChart";
import { ToneladasChart } from "@/components/carboneutro/ToneladasChart";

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
  const cn = dict.carbonoNeutro;

  return {
    title: cn.seoTitle,
    description: cn.seoDesc,
    keywords: ["carbono neutro", "huatulco", "no dejemos huella", "compensación carbono", "turismo sostenible"],
    openGraph: {
      title: cn.seoTitle,
      description: cn.seoDesc,
      type: "website",
      locale: locale === "es" ? "es_MX" : "en_US",
    },
    alternates: {
      canonical: `/${locale}/huatulco-sostenible/huatulco-carbono-neutro`,
      languages: {
        es: "/es/huatulco-sostenible/huatulco-carbono-neutro",
        en: "/en/huatulco-sostenible/huatulco-carbono-neutro",
      },
    },
  };
}

const stepImages = [
  "/carbono-neutro-webp/cn1-01.webp",
  "/carbono-neutro-webp/cn1-02.webp",
  "/carbono-neutro-webp/cn1-03.webp",
  "/carbono-neutro-webp/cn1-04.webp",
];

export default async function CarbonNeutroPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const locale: Locale = isValidLocale(lang) ? lang : defaultLocale;
  const dict = getDictionary(locale);
  const cn = dict.carbonoNeutro;
  const steps = cn.steps as { icon: string; text: string }[];

  return (
    <>
      <Header />
      <main>
        {/* ── Hero image ── */}
        <section className="bg-[#F2F7EE] pt-16 md:pt-20 overflow-hidden relative">
          {/* Watermark */}
          <div
            className="pointer-events-none absolute -left-4 bottom-8 select-none font-heading font-extrabold text-[#1C2B1A]/[0.035] leading-none whitespace-nowrap"
            style={{ fontSize: "clamp(3rem, 8vw, 7rem)" }}
            aria-hidden="true"
          >
            huatulco<br />carbono neutro
          </div>

          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            {/* Breadcrumb */}
            <nav className="flex items-center gap-1.5 text-xs text-gray-400 mb-6">
              <Link href={`/${locale}`} className="hover:text-[#6BBF00] transition-colors">
                {locale === "es" ? "Inicio" : "Home"}
              </Link>
              <ChevronRight className="w-3 h-3" />
              <Link href={`/${locale}/huatulco-sostenible/earth-check`} className="hover:text-[#6BBF00] transition-colors">
                {cn.breadcrumb}
              </Link>
              <ChevronRight className="w-3 h-3" />
              <span className="text-gray-600 font-medium">{cn.title}</span>
            </nav>

            {/* Hero image */}
            <AnimateOnScroll variant="fadeUp">
              <div className="relative rounded-2xl overflow-hidden shadow-2xl" style={{ aspectRatio: "16/8" }}>
                <Image
                  src="/carbono-neutro-webp/carbono-top.webp"
                  alt="Bosques y selvas — Carbono Neutro Huatulco"
                  fill
                  priority
                  className="object-cover"
                  sizes="(max-width: 768px) 100vw, 768px"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#1C2B1A]/20 to-transparent" />
              </div>
            </AnimateOnScroll>
          </div>
        </section>

        {/* ── Title + Counter + Body ── */}
        <section className="bg-[#F2F7EE] pb-16">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">

            {/* Title row */}
            <AnimateOnScroll variant="fadeUp">
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-6 mb-8">
                <div>
                  <p className="text-[#6BBF00] text-xs font-bold uppercase tracking-widest mb-2">
                    {cn.breadcrumb}
                  </p>
                  <h1
                    className="font-heading font-extrabold text-[#1C2B1A] leading-tight"
                    style={{ fontSize: "clamp(1.8rem, 4vw, 2.6rem)" }}
                  >
                    {cn.title}
                  </h1>
                  <p
                    className="font-heading font-bold text-[#6BBF00] mt-1"
                    style={{ fontSize: "clamp(1rem, 2vw, 1.3rem)" }}
                  >
                    {cn.subtitle}
                  </p>
                </div>

                {/* Counter */}
                <CarbonCounter
                  label={cn.counterLabel}
                  meta={cn.counterMeta}
                />
              </div>
            </AnimateOnScroll>

            {/* Buscador de aportación — descarga de certificado PDF */}
            <AnimateOnScroll variant="fadeUp">
              <div className="mb-10">
                <AportacionSearch locale={locale} />
              </div>
            </AnimateOnScroll>

            {/* Lead paragraph */}
            <AnimateOnScroll variant="fadeUp">
              <p className="text-gray-600 text-base leading-relaxed mb-10">
                {cn.lead}
              </p>
            </AnimateOnScroll>

            {/* Quote highlight */}
            <AnimateOnScroll variant="fadeUp">
              <blockquote className="border-l-4 border-[#6BBF00] pl-5 mb-14">
                <p
                  className="font-heading font-bold text-[#1C2B1A] leading-snug"
                  style={{ fontSize: "clamp(1.1rem, 2.2vw, 1.4rem)" }}
                >
                  {cn.quote}
                </p>
              </blockquote>
            </AnimateOnScroll>

            {/* 4 steps */}
            <StaggerChildren className="flex flex-col gap-4">
              {steps.map((step, i) => (
                <StaggerItem key={i}>
                  <div className="flex flex-col sm:flex-row items-center gap-5 bg-white rounded-2xl px-6 py-5 shadow-sm border border-green-100/60">
                    <div className="relative w-36 h-36 shrink-0">
                      <Image
                        src={stepImages[i]}
                        alt={`paso ${i + 1}`}
                        fill
                        className="object-contain"
                        sizes="144px"
                      />
                    </div>
                    <p className="text-gray-700 text-sm leading-relaxed font-medium">
                      {step.text}
                    </p>
                  </div>
                </StaggerItem>
              ))}
            </StaggerChildren>

            {/* Gráfica dinámica: aportaciones por aportante (Chart.js) */}
            <AnimateOnScroll variant="fadeUp">
              <div className="mt-14">
                <AportacionesChart
                  prog="EVH"
                  labels={dict.aportacionesChart}
                  currentYear={new Date().getFullYear()}
                />
              </div>
            </AnimateOnScroll>

            {/* Gráfica: compensación anual en toneladas CO2-e por aportante */}
            <AnimateOnScroll variant="fadeUp">
              <div className="mt-6">
                <ToneladasChart prog="EVH" labels={dict.toneladasChart} />
              </div>
            </AnimateOnScroll>

            {/* Gráficas acumuladas */}
            {/* <div className="mt-14 flex flex-col gap-6">
              <Image
                src="/earth-check-webp/cn acum-01.webp"
                alt="Gráfica acumulada carbono neutro 1"
                width={0}
                height={0}
                sizes="100vw"
                className="w-full h-auto rounded-2xl shadow-md"
              />
              <Image
                src="/earth-check-webp/cn acum-02.webp"
                alt="Gráfica acumulada carbono neutro 2"
                width={0}
                height={0}
                sizes="100vw"
                className="w-full h-auto rounded-2xl shadow-md"
              />
            </div> */}

          </div>
        </section>

        {/* ── CTA ── */}
        <SocialCTASection dict={dict} locale={locale} />
      </main>
      <Footer />
    </>
  );
}
