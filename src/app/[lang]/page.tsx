import { isValidLocale, defaultLocale, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/server";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { HeroSection } from "@/components/sections/HeroSection";
import { TickerSection } from "@/components/sections/TickerSection";
import { AboutSection } from "@/components/sections/AboutSection";
import { ServicesSection } from "@/components/sections/ServicesSection";
import { GreenFutureSection } from "@/components/sections/GreenFutureSection";
import { StatsSection } from "@/components/sections/StatsSection";
import { PortfolioSection } from "@/components/sections/PortfolioSection";
import { ProcessSection } from "@/components/sections/ProcessSection";
import { PartnersSection } from "@/components/sections/PartnersSection";
import { BlogSection } from "@/components/sections/BlogSection";
import { SocialCTASection } from "@/components/sections/SocialCTASection";

export default async function HomePage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const locale: Locale = isValidLocale(lang) ? lang : defaultLocale;
  const dict = getDictionary(locale);

  return (
    <>
      <Header />
      <main>
        <HeroSection />
        <TickerSection />
        <ServicesSection />
        <AboutSection dict={dict} locale={locale} />
        <GreenFutureSection dict={dict} locale={locale} />
        <StatsSection />
        <PortfolioSection dict={dict} locale={locale} />
        <ProcessSection dict={dict} />
        <PartnersSection dict={dict} />
        <BlogSection dict={dict} locale={locale} />
        <SocialCTASection dict={dict} locale={locale} />
      </main>
      <Footer />
    </>
  );
}
