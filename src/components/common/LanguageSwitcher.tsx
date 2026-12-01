"use client";

import { useI18n } from "@/components/providers/I18nProvider";
import { useRouter, usePathname } from "next/navigation";
import { motion } from "framer-motion";
import type { Locale } from "@/i18n/config";

export function LanguageSwitcher({ className }: { className?: string }) {
  const { locale, setLocale } = useI18n();
  const router = useRouter();
  const pathname = usePathname();

  function handleChange(lang: Locale) {
    setLocale(lang);
    // Replace locale segment in pathname: /es/quienes-somos → /en/quienes-somos
    const newPath = pathname.replace(/^\/(es|en)/, `/${lang}`);
    router.push(newPath || `/${lang}`);
  }

  const langs = ["es", "en"] as const;
  const activeIndex = langs.indexOf(locale as "es" | "en");

  return (
    <div
      className={`relative inline-flex items-center bg-black/30 border border-white/15 rounded-full p-0.5 ${className ?? ""}`}
    >
      {/* Pill deslizante — siempre montado, nunca se destruye */}
      <motion.div
        className="absolute top-0.5 bottom-0.5 bg-[#6BBF00] rounded-full"
        style={{ width: 40, left: 2 }}
        initial={false}
        animate={{ x: activeIndex * 40 }}
        transition={{ type: "spring", stiffness: 400, damping: 30 }}
      />
      {langs.map((lang) => (
        <button
          key={lang}
          onClick={() => handleChange(lang)}
          className="relative z-10 px-3 py-1.5 text-xs font-semibold uppercase tracking-wider transition-colors duration-200 rounded-full focus:outline-none w-10 text-center"
        >
          <span className={locale === lang ? "text-white font-bold" : "text-white/50 hover:text-white/80"}>
            {lang.toUpperCase()}
          </span>
        </button>
      ))}
    </div>
  );
}
