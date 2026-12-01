import type { Metadata } from "next";
import { Outfit, DM_Sans } from "next/font/google";
import "./globals.css";
import { headers } from "next/headers";
import { isValidLocale, defaultLocale } from "@/i18n/config";

const outfit = Outfit({
  variable: "--font-heading",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
  display: "swap",
});

const dmSans = DM_Sans({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Equipo Verde Huatulco",
  description: "Iniciativa ciudadana comprometida con la conservación ambiental y el desarrollo turístico sostenible de Bahías de Huatulco.",
  keywords: ["huatulco", "sostenible", "medio ambiente", "turismo", "oaxaca"],
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Middleware sets x-lang header so root layout can use correct lang attribute
  const headersList = await headers();
  const lang = headersList.get("x-lang") ?? defaultLocale;
  const locale = isValidLocale(lang) ? lang : defaultLocale;

  return (
    <html
      lang={locale}
      className={`${outfit.variable} ${dmSans.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
