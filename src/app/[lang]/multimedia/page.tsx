import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, Play } from "lucide-react";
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

  return {
    title: locale === "es"
      ? "Multimedia | Equipo Verde Huatulco"
      : "Multimedia | Equipo Verde Huatulco",
    description: locale === "es"
      ? "Videos, fotos y recursos multimedia de Equipo Verde Huatulco sobre conservación ambiental y desarrollo sostenible en Bahías de Huatulco."
      : "Videos, photos and multimedia resources from Equipo Verde Huatulco about environmental conservation and sustainable development in Bahías de Huatulco.",
    alternates: {
      canonical: `/${locale}/multimedia`,
      languages: { es: "/es/multimedia", en: "/en/multimedia" },
    },
  };
}

const VIDEOS = [
  {
    src: "/assets/multimedia1.mp4",
    titleEs: "Huatulco Sostenible",
    titleEn: "Sustainable Huatulco",
    descEs: "Conoce las iniciativas de Equipo Verde Huatulco para un desarrollo turístico sostenible en Bahías de Huatulco.",
    descEn: "Discover Equipo Verde Huatulco's initiatives for sustainable tourism development in Bahías de Huatulco.",
  },
];

export default async function MultimediaPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const locale: Locale = isValidLocale(lang) ? lang : defaultLocale;
  const dict = getDictionary(locale);
  const es = locale === "es";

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
            <div className="absolute -left-16 -top-16 w-64 h-64 rounded-full bg-[#6BBF00]/10" />
            <div className="absolute -right-10 -bottom-10 w-48 h-48 rounded-full bg-[#6BBF00]/10" />

            <div className="relative z-10 py-12 px-4">
              <h1
                className="font-heading font-extrabold text-white mb-3"
                style={{ fontSize: "clamp(2rem, 4vw, 3rem)" }}
              >
                Multimedia
              </h1>
              <nav className="flex items-center justify-center gap-1.5 text-xs text-white/50">
                <Link href={`/${locale}`} className="hover:text-[#6BBF00] transition-colors">
                  {es ? "Inicio" : "Home"}
                </Link>
                <ChevronRight className="w-3 h-3" />
                <span className="text-white/80">Multimedia</span>
              </nav>
            </div>
          </div>
        </div>

        {/* ── Videos ── */}
        <section className="bg-[#F2F7EE] py-16 lg:py-24">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">

            {/* Section header */}
            <AnimateOnScroll variant="fadeUp" className="mb-12 text-center">
              <div className="inline-flex items-center gap-2 text-[#6BBF00] text-xs font-bold uppercase tracking-widest mb-3">
                <Play className="w-3.5 h-3.5" />
                {es ? "Videos" : "Videos"}
              </div>
              <h2
                className="font-heading font-extrabold text-[#1C2B1A]"
                style={{ fontSize: "clamp(1.6rem, 3vw, 2.2rem)" }}
              >
                {es ? "Nuestros " : "Our "}
                <span className="text-[#6BBF00]">{es ? "videos" : "videos"}</span>
              </h2>
            </AnimateOnScroll>

            {/* Video grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {VIDEOS.map((video, i) => (
                <AnimateOnScroll key={i} variant="fadeUp">
                  <div className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow duration-300">
                    {/* Video player */}
                    <div className="relative w-full bg-[#1C2B1A]" style={{ aspectRatio: "16/9" }}>
                      <video
                        className="w-full h-full object-cover"
                        controls
                        preload="metadata"
                        poster=""
                      >
                        <source src={video.src} type="video/mp4" />
                      </video>
                    </div>

                    {/* Info */}
                    <div className="p-5">
                      <div className="w-8 h-0.5 bg-[#6BBF00] mb-3 rounded-full" />
                      <h3 className="font-heading font-bold text-[#1C2B1A] text-lg leading-snug mb-2">
                        {es ? video.titleEs : video.titleEn}
                      </h3>
                      <p className="text-gray-500 text-sm leading-relaxed">
                        {es ? video.descEs : video.descEn}
                      </p>
                    </div>
                  </div>
                </AnimateOnScroll>
              ))}
            </div>

          </div>
        </section>

        <SocialCTASection dict={dict} locale={locale} />
      </main>
      <Footer />
    </>
  );
}
