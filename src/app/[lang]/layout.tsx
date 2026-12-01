import type { Metadata } from "next";
import { Providers } from "@/components/providers/Providers";
import NextTopLoader from "nextjs-toploader";
import { isValidLocale, defaultLocale, locales, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/server";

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

  return {
    title: `Equipo Verde Huatulco — ${dict.hero.title}`,
    description: dict.hero.subtitle,
    keywords: ["huatulco", "sostenible", "medio ambiente", "turismo", "oaxaca"],
    openGraph: {
      title: `Equipo Verde Huatulco — ${dict.hero.title}`,
      description: dict.hero.subtitle,
      type: "website",
      locale: locale === "es" ? "es_MX" : "en_US",
    },
    alternates: {
      languages: {
        es: "/es",
        en: "/en",
      },
    },
  };
}

export default async function LangLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const locale: Locale = isValidLocale(lang) ? lang : defaultLocale;

  return (
    <>
      <NextTopLoader
        color="#6BBF00"
        initialPosition={0.08}
        crawlSpeed={200}
        height={3}
        crawl
        showSpinner={false}
        easing="ease"
        speed={200}
        shadow="0 0 10px #6BBF00, 0 0 5px #6BBF00"
      />
      <Providers initialLocale={locale}>{children}</Providers>
    </>
  );
}
