import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import path from "path";
import sharp from "sharp";
import { ChevronRight } from "lucide-react";
import { isValidLocale, defaultLocale, locales, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/server";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { SocialCTASection } from "@/components/sections/SocialCTASection";
import { AnimateOnScroll } from "@/components/common/AnimateOnScroll";
import { EducationGallery, type GalleryImage } from "@/components/sections/EducationGallery";

async function buildGallery(items: { n: number; title: string; description: string }[]): Promise<GalleryImage[]> {
  return Promise.all(
    items.map(async ({ n, title, description }) => {
      const filename = `${n}.webp`;
      const fullPath = path.join(process.cwd(), "public/assets/education", filename);
      const meta = await sharp(fullPath).metadata();
      const blurBuf = await sharp(fullPath)
        .resize(10, 10, { fit: "inside" })
        .webp({ quality: 20 })
        .toBuffer();
      return {
        src: `/assets/education/${filename}`,
        blurDataURL: `data:image/webp;base64,${blurBuf.toString("base64")}`,
        width: meta.width ?? 800,
        height: meta.height ?? 600,
        title,
        description,
      };
    })
  );
}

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
  const ea = dict.educacionAmbiental;

  return {
    title: ea.seoTitle,
    description: ea.seoDesc,
    keywords: ["educación ambiental", "conservación", "huatulco", "sensibilización", "sostenibilidad"],
    openGraph: {
      title: ea.seoTitle,
      description: ea.seoDesc,
      type: "website",
      locale: locale === "es" ? "es_MX" : "en_US",
    },
    alternates: {
      canonical: `/${locale}/educacion-ambiental`,
      languages: {
        es: "/es/educacion-ambiental",
        en: "/en/educacion-ambiental",
      },
    },
  };
}

export default async function EducacionAmbientalPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const locale: Locale = isValidLocale(lang) ? lang : defaultLocale;
  const dict = getDictionary(locale);
  const ea = dict.educacionAmbiental;
  const galleryItems = ea.galleryItems as { n: number; title: string; description: string }[];
  const galleryImages = await buildGallery(galleryItems);

  return (
    <>
      <Header />
      <main>
        {/* ── Hero image ── */}
        <div className="pt-16 md:pt-20 bg-[#F2F7EE]">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
            <div className="relative w-full rounded-2xl overflow-hidden shadow-xl" style={{ height: "clamp(220px, 35vw, 420px)" }}>
              <Image
                src="/educacionamb.webp"
                alt={ea.img1Alt}
                fill
                priority
                className="object-cover object-center"
                sizes="(max-width: 768px) 100vw, 768px"
              />
            </div>
          </div>
        </div>

        {/* ── Content ── */}
        <section className="bg-[#F2F7EE] pt-6 pb-14 lg:pb-20 overflow-hidden relative">
          {/* Watermark */}
          <div
            className="pointer-events-none absolute -right-8 top-12 select-none opacity-[0.04]"
            aria-hidden="true"
          >
            <svg viewBox="0 0 260 320" width="220" fill="none">
              <circle cx="130" cy="120" r="100" stroke="#1C2B1A" strokeWidth="2.5" />
              <path d="M80 110 Q100 70 130 80 Q160 70 180 110 Q170 150 130 160 Q90 150 80 110Z"
                stroke="#1C2B1A" strokeWidth="2" fill="none" />
              <path d="M130 160 L130 280" stroke="#1C2B1A" strokeWidth="2" />
              <path d="M130 200 L90 240 M130 200 L170 240" stroke="#1C2B1A" strokeWidth="2" />
              <path d="M130 240 L100 280 M130 240 L160 280" stroke="#1C2B1A" strokeWidth="2" />
            </svg>
          </div>

          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">

            {/* Breadcrumb */}
            <nav className="flex items-center gap-1.5 text-xs text-gray-400 mb-4">
              <Link href={`/${locale}`} className="hover:text-[#6BBF00] transition-colors">
                {locale === "es" ? "Inicio" : "Home"}
              </Link>
              <ChevronRight className="w-3 h-3" />
              <span className="text-gray-600 font-medium">{ea.title}</span>
            </nav>

            {/* Title + subtitle */}
            <AnimateOnScroll variant="fadeUp" className="mb-7">
              <h1
                className="font-heading font-extrabold text-[#1C2B1A] leading-tight mb-1"
                style={{ fontSize: "clamp(1.8rem, 3.5vw, 2.5rem)" }}
              >
                {ea.title}
              </h1>
              <p
                className="font-heading font-bold text-[#6BBF00]"
                style={{ fontSize: "clamp(1rem, 2vw, 1.2rem)" }}
              >
                {ea.subtitle}
              </p>
            </AnimateOnScroll>

            {/* Intro small */}
            <AnimateOnScroll variant="fadeUp" className="mb-6">
              <p className="text-gray-500 text-base leading-relaxed">
                {ea.intro}
              </p>
            </AnimateOnScroll>

            {/* Lead bold */}
            <AnimateOnScroll variant="fadeUp" className="mb-8">
              <p
                className="font-heading font-bold text-[#1C2B1A] leading-snug"
                style={{ fontSize: "clamp(1rem, 2vw, 1.2rem)" }}
              >
                {ea.lead}
              </p>
            </AnimateOnScroll>

            {/* Body */}
            <AnimateOnScroll variant="fadeUp" className="mb-14">
              <p className="text-gray-600 text-base leading-relaxed">
                {ea.para1}
              </p>
            </AnimateOnScroll>


          </div>
        </section>

        {/* ── Gallery ── */}
        <section className="bg-[#F2F7EE] pb-16 lg:pb-24">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <AnimateOnScroll variant="fadeUp" className="mb-8 text-center">
              <span className="inline-block text-xs font-bold tracking-widest text-[#6BBF00] uppercase mb-2">
                {ea.galleryLabel as string}
              </span>
              <h2
                className="font-heading font-extrabold text-[#1C2B1A]"
                style={{ fontSize: "clamp(1.4rem, 3vw, 2rem)" }}
              >
                {ea.galleryTitle as string}
              </h2>
            </AnimateOnScroll>
            <AnimateOnScroll variant="fadeUp">
              <EducationGallery images={galleryImages} />
            </AnimateOnScroll>
          </div>
        </section>

        <SocialCTASection dict={dict} locale={locale} />
      </main>
      <Footer />
    </>
  );
}
