import type { Metadata } from "next";
import Image from "next/image";
import path from "path";
import sharp from "sharp";
import { isValidLocale, defaultLocale, locales, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/server";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { SocialCTASection } from "@/components/sections/SocialCTASection";
import { AnimateOnScroll, StaggerChildren } from "@/components/common/AnimateOnScroll";
import { StaggerItem } from "@/components/motion/StaggerItem";
import { Leaf } from "lucide-react";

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
  const p = dict.aboutPage;

  return {
    title: p.seoTitle,
    description: p.seoDesc,
    keywords: ["quiénes somos", "equipo verde huatulco", "asociación civil", "sostenibilidad", "huatulco"],
    openGraph: {
      title: p.seoTitle,
      description: p.seoDesc,
      type: "website",
      locale: locale === "es" ? "es_MX" : "en_US",
    },
    alternates: {
      canonical: `/${locale}/quienes-somos`,
      languages: {
        es: "/es/quienes-somos",
        en: "/en/quienes-somos",
      },
    },
  };
}

type SomosItem = {
  src: string;
  blurDataURL: string;
  width: number;
  height: number;
  title: string;
  description: string;
};

async function buildImageMeta(): Promise<{ src: string; blurDataURL: string; width: number; height: number }[]> {
  return Promise.all(
    Array.from({ length: 9 }, (_, i) => i + 1).map(async (n) => {
      const filename = `${n}.webp`;
      const fullPath = path.join(process.cwd(), "public/assets/somos-webp", filename);
      const meta = await sharp(fullPath).metadata();
      const blurBuf = await sharp(fullPath)
        .resize(10, 10, { fit: "inside" })
        .webp({ quality: 20 })
        .toBuffer();
      return {
        src: `/assets/somos-webp/${filename}`,
        blurDataURL: `data:image/webp;base64,${blurBuf.toString("base64")}`,
        width: meta.width ?? 800,
        height: meta.height ?? 600,
      };
    })
  );
}

export default async function QuienesSomosPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const locale: Locale = isValidLocale(lang) ? lang : defaultLocale;
  const dict = getDictionary(locale);
  const p = dict.aboutPage;
  const somosItems = p.somosItems as { title: string; description: string }[];
  const imageMeta = await buildImageMeta();
  const items: SomosItem[] = imageMeta.map((img, i) => ({
    ...img,
    title: somosItems[i]?.title ?? "",
    description: somosItems[i]?.description ?? "",
  }));

  return (
    <>
      <Header />
      <main>
        {/* ── Hero section ── */}
        <section className="relative bg-[#F2F7EE] pt-16 md:pt-20 overflow-hidden">
          {/* Watermark left */}
          <div className="pointer-events-none absolute left-0 top-1/4 w-64 h-64 opacity-[0.04] select-none" aria-hidden="true">
            <svg viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="100" cy="100" r="90" stroke="#1C2B1A" strokeWidth="3" />
              <path d="M100 40 C60 60 40 100 60 140 C80 170 120 170 140 140 C160 100 140 60 100 40Z" stroke="#1C2B1A" strokeWidth="2" fill="none" />
              <path d="M100 40 L100 160" stroke="#1C2B1A" strokeWidth="1.5" />
              <path d="M60 70 C80 85 100 80 120 70" stroke="#1C2B1A" strokeWidth="1.5" fill="none" />
              <path d="M50 110 C70 120 100 115 140 105" stroke="#1C2B1A" strokeWidth="1.5" fill="none" />
            </svg>
          </div>
          {/* Watermark right */}
          <div className="pointer-events-none absolute right-0 bottom-1/4 w-56 h-56 opacity-[0.04] select-none" aria-hidden="true">
            <svg viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="100" cy="100" r="90" stroke="#1C2B1A" strokeWidth="3" />
              <path d="M80 60 Q100 40 120 60 Q140 80 120 100 Q100 120 80 100 Q60 80 80 60Z" stroke="#1C2B1A" strokeWidth="2" fill="none" />
              <path d="M100 60 L100 140" stroke="#1C2B1A" strokeWidth="1.5" />
              <circle cx="100" cy="100" r="15" stroke="#1C2B1A" strokeWidth="1.5" fill="none" />
            </svg>
          </div>

          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
            {/* Imagen superior centrada */}
            <AnimateOnScroll variant="fadeUp" className="mb-10">
              <div className="relative w-full rounded-2xl overflow-hidden shadow-lg aspect-[4/3]">
                <Image
                  src="/assets/somos-webp/somo-top.webp"
                  alt={p.title}
                  fill
                  priority
                  className="object-cover"
                  sizes="(max-width: 768px) 100vw, 768px"
                />
              </div>
            </AnimateOnScroll>

            <AnimateOnScroll variant="fadeUp">
              <div className="inline-flex items-center gap-2 text-[#6BBF00] text-xs font-bold uppercase tracking-widest mb-4">
                <Leaf className="w-3.5 h-3.5" />
                {p.badge}
              </div>
              <h1
                className="font-heading font-extrabold text-[#1C2B1A] leading-tight mb-6"
                style={{ fontSize: "clamp(2rem, 4vw, 3rem)" }}
              >
                {p.title}
              </h1>
              <p className="text-[#1C2B1A] text-xl md:text-2xl leading-snug font-bold">
                {p.lead}
              </p>
            </AnimateOnScroll>

            {/* Bloques imagen + texto */}
            <StaggerChildren className="space-y-10 mt-10">
              {/* Bloque 1 */}
              <StaggerItem>
                <div className="grid md:grid-cols-[2fr_3fr] gap-8 items-center">
                  <div className="relative rounded-xl overflow-hidden shadow-lg aspect-[4/3]">
                    <Image
                      src="/assets/somos-webp/somos-1.webp"
                      alt={p.img1Alt}
                      fill
                      className="object-cover"
                      sizes="(max-width: 768px) 100vw, 300px"
                    />
                  </div>
                  <p className="text-gray-600 text-base leading-relaxed">{p.block1}</p>
                </div>
              </StaggerItem>

              {/* Bloque 2 */}
              <StaggerItem>
                <div className="grid md:grid-cols-[2fr_3fr] gap-8 items-center">
                  <div className="relative rounded-xl overflow-hidden shadow-lg aspect-[4/3]">
                    <Image
                      src="/assets/somos-webp/somos-2.webp"
                      alt={p.img2Alt}
                      fill
                      className="object-cover"
                      sizes="(max-width: 768px) 100vw, 300px"
                    />
                  </div>
                  <p className="text-gray-600 text-base leading-relaxed">{p.block2}</p>
                </div>
              </StaggerItem>
            </StaggerChildren>
          </div>
        </section>

        {/* ── Image + text blocks ── */}
        <section className="bg-[#F2F7EE] pb-20 lg:pb-28">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 mt-[40px] md:mt-[80px]">
            <AnimateOnScroll variant="fadeUp" className="mb-10">
              <h2
                className="font-heading font-extrabold text-[#1C2B1A] leading-tight"
                style={{ fontSize: "clamp(2rem, 4vw, 3rem)" }}
              >
                {p.somosTitle}
              </h2>
            </AnimateOnScroll>

            <StaggerChildren className="space-y-10">
              {items.map((item, i) => (
                <StaggerItem key={item.src}>
                  <div className={`grid md:grid-cols-[2fr_3fr] gap-8 items-center ${i % 2 !== 0 ? "md:[direction:rtl] [&>*]:[direction:ltr]" : ""}`}>
                    <div className="relative rounded-xl overflow-hidden shadow-lg aspect-[4/3]">
                      <Image
                        src={item.src}
                        alt={item.title}
                        fill
                        placeholder="blur"
                        blurDataURL={item.blurDataURL}
                        className="object-cover transition-transform duration-500 hover:scale-105"
                        sizes="(max-width: 768px) 100vw, 300px"
                      />
                      <div className="absolute inset-0 bg-[#1C2B1A]/10" />
                    </div>
                    <div>
                      <h2 className="font-heading font-bold text-[#1C2B1A] text-lg leading-snug mb-2">
                        {item.title}
                      </h2>
                      <div className="w-8 h-0.5 bg-[#6BBF00] mb-3 rounded-full" />
                      <p className="text-gray-600 text-base leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                  </div>
                </StaggerItem>
              ))}
            </StaggerChildren>
          </div>
        </section>

        <SocialCTASection dict={dict} locale={locale} />
      </main>
      <Footer />
    </>
  );
}
