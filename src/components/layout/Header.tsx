"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, useScroll, useTransform, AnimatePresence } from "framer-motion";
import { Menu, X, ChevronDown } from "lucide-react";
import { useI18n } from "@/components/providers/I18nProvider";
import { LanguageSwitcher } from "@/components/common/LanguageSwitcher";
import { usePathname } from "next/navigation";

type NavItem = {
  label: string;
  href: string;
  dropdown?: { label: string; href: string }[];
};

// navItems se construye dinámicamente según locale en el componente Header

function DropdownMenu({ items }: { items: { label: string; href: string }[] }) {
  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 8, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 8, scale: 0.97 }}
        transition={{ duration: 0.18, ease: "easeOut" }}
        className="absolute top-full left-0 mt-1 min-w-[220px] bg-[#1a2e1a] border border-white/10 rounded-xl shadow-2xl overflow-hidden z-50"
      >
        {items.map((item) => (
          <Link
            key={item.label}
            href={item.href}
            className="block px-4 py-3 text-sm text-white/80 hover:text-[#6BBF00] hover:bg-white/5 transition-colors duration-150 border-b border-white/5 last:border-0"
          >
            {item.label}
          </Link>
        ))}
      </motion.div>
    </AnimatePresence>
  );
}

function NavLink({ item, index }: { item: NavItem; index: number }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  // Activo si el href es una ruta real (no anchor) y coincide con el pathname actual
  const isActive =
    item.href.startsWith("/") &&
    !item.href.includes("#") &&
    pathname.startsWith(item.href);

  useEffect(() => {
    if (!open) return;
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [open]);

  if (item.dropdown) {
    return (
      <motion.div
        ref={ref}
        className="relative"
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: index * 0.06, duration: 0.4 }}
      >
        <button
          onClick={() => setOpen((v) => !v)}
          className="relative flex items-center gap-1 px-3 py-2 text-sm! font-medium text-white/80! hover:text-[#6BBF00]! transition-colors duration-200 group"
        >
          {item.label}
          <motion.div animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.2 }}>
            <ChevronDown className="w-3.5 h-3.5" />
          </motion.div>
          <span className="absolute bottom-1 left-3 right-3 h-px bg-[#6BBF00] scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left" />
        </button>
        {open && <DropdownMenu items={item.dropdown} />}
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06, duration: 0.4 }}
    >
      <Link
        href={item.href}
        className={`relative px-3 py-2 text-sm font-medium transition-colors duration-200 group ${
          isActive ? "text-[#6BBF00]" : "text-white/80 hover:text-[#6BBF00]"
        }`}
      >
        {item.label}
        <span
          className={`absolute bottom-1 left-3 right-3 h-px bg-[#6BBF00] transition-transform duration-300 origin-left ${
            isActive ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
          }`}
        />
      </Link>
    </motion.div>
  );
}

export function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileDropdownOpen, setMobileDropdownOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { scrollY } = useScroll();
  const { locale } = useI18n();
  const pathname = usePathname();
  const isHome = pathname === `/${locale}` || pathname === `/${locale}/`;

  const navItems: NavItem[] = [
    { label: locale === "es" ? "¿Quiénes Somos?" : "Who We Are", href: `/${locale}/quienes-somos` },
    {
      label: locale === "es" ? "Huatulco Sostenible" : "Huatulco Sustainable",
      href: isHome ? "#huatulco" : `/${locale}#huatulco`,
      dropdown: [
        { label: "Earth Check", href: `/${locale}/huatulco-sostenible/earth-check` },
        { label: locale === "es" ? "Huatulco Carbono Neutro" : "Huatulco Carbon Neutral", href: `/${locale}/huatulco-sostenible/huatulco-carbono-neutro` },
        { label: locale === "es" ? "Código de Usos y Costumbres" : "Code of Customs", href: `/${locale}/huatulco-sostenible/codigo-de-usos-y-costumbres` },
      ],
    },
    { label: locale === "es" ? "Educación Ambiental" : "Environmental Education", href: `/${locale}/educacion-ambiental` },
    { label: "Blog", href: `/${locale}/blog` },
    { label: "Multimedia", href: `/${locale}/multimedia` },
    { label: locale === "es" ? "Contacto" : "Contact", href: `/${locale}/contacto` },
  ];

  // En home: transparente → sólido al scrollear. En otras páginas: siempre sólido.
  const headerBg = useTransform(
    scrollY,
    [0, 80],
    isHome
      ? ["rgba(18,35,18,0)", "rgba(18,35,18,0.97)"]
      : ["rgba(18,35,18,0.97)", "rgba(18,35,18,0.97)"]
  );

  useEffect(() => {
    // Páginas sin hero: sólido desde el inicio
    setScrolled(!isHome);

    const unsub = scrollY.on("change", (v) => {
      setScrolled(isHome ? v > 20 : true);
    });
    return unsub;
  }, [scrollY, isHome]);

  return (
    <motion.header
      style={{ backgroundColor: headerBg }}
      className="fixed top-0 left-0 right-0 z-50 transition-shadow duration-300"
    >
      <div
        className={`max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-16 md:h-20 ${scrolled ? "shadow-lg" : ""}`}
      >
        {/* Logo */}
        <Link href={`/${locale}`} className="flex items-center gap-2 group">
          <Image src="/logo.png" alt="Logo" width={130} height={52} loading="eager" style={{ width: "auto", height: "auto" }} />
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-1">
          {navItems.map((item, i) => (
            <NavLink key={item.label} item={item} index={i} />
          ))}
        </nav>

        {/* Right side */}
        <div className="hidden md:flex items-center gap-4">
          <LanguageSwitcher />
        </div>

        {/* Mobile hamburger */}
        <button
          className="md:hidden text-white! p-2"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Toggle menu"
        >
          <motion.div animate={{ rotate: mobileOpen ? 90 : 0 }}>
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </motion.div>
        </button>
      </div>

      {/* Mobile menu */}
      <motion.div
        initial={false}
        animate={{ height: mobileOpen ? "auto" : 0, opacity: mobileOpen ? 1 : 0 }}
        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
        className="md:hidden overflow-hidden bg-[#122316] border-t border-white/10"
      >
        <nav className="px-4 py-4 flex flex-col gap-1">
          {navItems.map((item) =>
            item.dropdown ? (
              <div key={item.label}>
                <button
                  onClick={() => setMobileDropdownOpen((v) => !v)}
                  className="w-full flex items-center justify-between py-3 px-4 text-white/80! hover:text-[#6BBF00]! hover:bg-white/5 rounded-lg transition-colors duration-200 font-medium"
                >
                  {item.label}
                  <motion.div animate={{ rotate: mobileDropdownOpen ? 180 : 0 }} transition={{ duration: 0.2 }}>
                    <ChevronDown className="w-4 h-4" />
                  </motion.div>
                </button>
                <AnimatePresence>
                  {mobileDropdownOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden pl-4"
                    >
                      {item.dropdown.map((sub) => (
                        <Link
                          key={sub.label}
                          href={sub.href}
                          onClick={() => setMobileOpen(false)}
                          className="block py-2.5 px-4 text-sm text-white/60 hover:text-[#6BBF00] hover:bg-white/5 rounded-lg transition-colors duration-200"
                        >
                          {sub.label}
                        </Link>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <Link
                key={item.label}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="py-3 px-4 text-white/80 hover:text-[#6BBF00] hover:bg-white/5 rounded-lg transition-colors duration-200 font-medium"
              >
                {item.label}
              </Link>
            )
          )}
          <div className="pt-3 pb-1">
            <LanguageSwitcher />
          </div>
        </nav>
      </motion.div>
    </motion.header>
  );
}
