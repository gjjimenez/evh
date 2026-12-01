"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useI18n } from "@/components/providers/I18nProvider";
import { FacebookIcon } from "@/components/common/SocialIcons";

export function Footer() {
  const { locale } = useI18n();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const huatulcoItems = [
    { label: "Earth Check", href: `/${locale}/huatulco-sostenible/earth-check` },
    {
      label: locale === "es" ? "Huatulco Carbono Neutro" : "Huatulco Carbon Neutral",
      href: `/${locale}/huatulco-sostenible/huatulco-carbono-neutro`,
    },
    {
      label: locale === "es" ? "Código de Usos y Costumbres" : "Code of Customs",
      href: `/${locale}/huatulco-sostenible/codigo-de-usos-y-costumbres`,
    },
  ];

  const navLinks = [
    { label: locale === "es" ? "¿Quiénes Somos?" : "Who We Are", href: `/${locale}/quienes-somos` },
    { label: locale === "es" ? "Educación Ambiental" : "Environmental Education", href: `/${locale}/educacion-ambiental` },
    { label: "Multimedia", href: `/${locale}/multimedia` },
    { label: locale === "es" ? "Contacto" : "Contact", href: `/${locale}/contacto` },
  ];

  useEffect(() => {
    if (!dropdownOpen) return;
    function handleClick(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [dropdownOpen]);

  return (
    <footer className="bg-[#1a3a1a]" id="contact">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-center gap-1 flex-wrap">

        {/* ¿Quiénes Somos? */}
        <span className="flex items-center">
          <Link
            href={navLinks[0].href}
            className="text-white/80 hover:text-white text-xs font-medium transition-colors duration-200 px-2 py-1 whitespace-nowrap"
          >
            {navLinks[0].label}
          </Link>
          <span className="text-white/20 text-xs select-none">·</span>
        </span>

        {/* Huatulco Sostenible con dropdown */}
        <span className="flex items-center">
          <div ref={dropdownRef} className="relative">
            <button
              onClick={() => setDropdownOpen((v) => !v)}
              className="flex items-center gap-0.5 text-white/80! hover:text-white! text-xs! font-medium transition-colors duration-200 px-2 py-1 whitespace-nowrap"
            >
              {locale === "es" ? "Huatulco Sostenible" : "Huatulco Sustainable"}
              <motion.div animate={{ rotate: dropdownOpen ? 180 : 0 }} transition={{ duration: 0.2 }}>
                <ChevronDown className="w-3 h-3" />
              </motion.div>
            </button>

            <AnimatePresence>
              {dropdownOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 6, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 6, scale: 0.97 }}
                  transition={{ duration: 0.15, ease: "easeOut" }}
                  className="absolute bottom-full left-0 mb-1 min-w-[220px] bg-[#1a2e1a] border border-white/10 rounded-xl shadow-2xl overflow-hidden z-50"
                >
                  {huatulcoItems.map((item) => (
                    <Link
                      key={item.label}
                      href={item.href}
                      onClick={() => setDropdownOpen(false)}
                      className="block px-4 py-3 text-xs text-white/80 hover:text-[#6BBF00] hover:bg-white/5 transition-colors duration-150 border-b border-white/5 last:border-0"
                    >
                      {item.label}
                    </Link>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          <span className="text-white/20 text-xs select-none">·</span>
        </span>

        {/* Resto de links */}
        {navLinks.slice(1).map((link, i) => (
          <span key={link.href} className="flex items-center">
            <Link
              href={link.href}
              className="text-white/80 hover:text-white text-xs font-medium transition-colors duration-200 px-2 py-1 whitespace-nowrap"
            >
              {link.label}
            </Link>
            {i < navLinks.slice(1).length - 1 && (
              <span className="text-white/20 text-xs select-none">·</span>
            )}
          </span>
        ))}

        {/* Facebook */}
        <Link
          href="#"
          aria-label="Facebook"
          className="ml-2 w-7 h-7 rounded-full bg-white flex items-center justify-center hover:bg-[#6BBF00] transition-colors duration-200 shrink-0"
        >
          <FacebookIcon className="w-3.5 h-3.5 text-[#1a3a1a]" />
        </Link>
      </div>

      {/* Copyright bar */}
      <div className="border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-10 flex items-center justify-between gap-4">
          <p className="text-white/40 text-xs">
            © 2026 Equipo Verde Huatulco. All rights reserved.
          </p>
          <div className="flex items-center gap-5">
            <Link href="#" className="text-white/40 hover:text-white/70 text-xs transition-colors duration-200">
              Privacy Policy
            </Link>
            <Link href="#" className="text-white/40 hover:text-white/70 text-xs transition-colors duration-200">
              Terms of Service
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
